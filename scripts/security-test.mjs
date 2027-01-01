// Run only against a fresh local database and an in-process production server.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import next from "next";
import Stripe from "stripe";

const db = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
const origin = "http://localhost:3015";
const uri = db.getUri("security_test");
Object.assign(process.env, {
  NODE_ENV: "production",
  JWT_SECRET: randomBytes(48).toString("hex"),
  MONGO_URI: uri,
  NEXT_PUBLIC_URL: origin,
  LOCAL_DEMO: "false",
  PORTFOLIO_DEMO: "false",
  STRIPE_SECRET_KEY: "",
  STRIPE_WEBHOOK_SECRET: "",
});
const app = next({ dev: false });
const server = createServer(app.getRequestHandler());
try {
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  async function check(
    path,
    status,
    { body, cookie = "", source = origin } = {},
  ) {
    const res = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { origin: source, cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "manual",
    });
    assert.equal(res.status, status, path + " returned " + res.status);
    return res;
  }
  const account = {
    email: "test@example.test",
    password: randomBytes(20).toString("hex"),
    name: "Demo",
  };
  const anonymous = await check("dashboard/stats", 401);
  assert.equal(anonymous.headers.get("x-frame-options"), "DENY");
  await check("auth/register", 403, {
    body: account,
    source: "https://example.org",
  });
  await check("auth/register", 400, {
    body: { ...account, password: "short" },
  });
  const signUp = await check("auth/register", 201, { body: account });
  const user = await signUp.json();
  assert.equal(user.role, "user");
  assert.ok(!("password" in user));
  const header = signUp.headers.get("set-cookie");
  for (const key of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i])
    assert.match(header, key);
  const cookie = header.split(";")[0];
  const me = await check("auth/me", 200, { cookie });
  assert.match(me.headers.get("cache-control"), /no-store/);
  await check("dashboard/stats", 403, { cookie });
  await check("auth/login", 200, { body: account });
  const mode = await check("orders/checkout", 200, { cookie });
  assert.deepEqual(await mode.json(), {
    available: false,
    demo: false,
    test: false,
  });
  await check("orders/myorders", 200, { cookie });
  await check("notifications", 200, { cookie });
  await check("chat", 200, { cookie, body: { message: "laptop" } });

  const client = await mongoose.createConnection(uri).asPromise();
  try {
    // Signed fixtures only. No calls to Stripe or the deployed database.
    process.env.STRIPE_SECRET_KEY =
      "sk_test_" + randomBytes(24).toString("hex");
    const secret = randomBytes(32).toString("hex");
    process.env.STRIPE_WEBHOOK_SECRET = secret;
    const { ObjectId } = mongoose.Types;
    const product = new ObjectId();
    await client.collection("products").insertOne({ _id: product, stock: 3 });
    for (const expired of [false, true]) {
      const _id = new ObjectId();
      const id = "cs_test_" + _id;
      await client.collection("orders").insertOne({
        _id,
        user: new ObjectId(user._id),
        stripeSessionId: id,
        stripeTest: true,
        totalPrice: 25,
        status: "pending",
        orderItems: [{ product, qty: 1 }],
      });
      const payload = JSON.stringify({
        type: expired
          ? "checkout.session.expired"
          : "checkout.session.completed",
        data: {
          object: {
            id,
            metadata: { orderId: String(_id), store: "nuvora" },
            status: expired ? "expired" : "complete",
            livemode: false,
            payment_status: expired ? "unpaid" : "paid",
            currency: "usd",
            amount_total: 2500,
          },
        },
      });
      const signature = Stripe.webhooks.generateTestHeaderString({
        payload,
        secret,
      });
      for (const sig of ["invalid", signature, signature]) {
        const response = await fetch(base + "webhook", {
          method: "POST",
          headers: { "stripe-signature": sig },
          body: payload,
        });
        assert.equal(response.status, sig === "invalid" ? 400 : 200);
      }
      const order = await client.collection("orders").findOne({ _id });
      assert.equal(order.status, expired ? "cancelled" : "simulated");
    }
    assert.equal(
      (await client.collection("products").findOne({ _id: product })).stock,
      3,
    );
    assert.equal(
      await client
        .collection("notifications")
        .countDocuments({ user: new ObjectId(user._id) }),
      2,
    );
    console.log(
      "PASS: Stripe sandbox completion, expiry, signature, replay and stock",
    );
    const counters = client.collection("requestwindows");
    assert.ok((await counters.countDocuments()) >= 3);
    await counters.updateMany({}, { $set: { count: 100 } });
    const blocked = await check("chat", 429, {
      cookie,
      body: { message: "laptop" },
    });
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  } finally {
    await client.close();
  }
  await check("auth/logout", 200, { cookie, body: {} });
  await check("auth/me", 401, { cookie });
  console.log(
    "PASS: account, cookies, access, origin, limits, checkout and response headers",
  );
} finally {
  server.closeAllConnections();
  server.close();
  await app.close();
  await mongoose.disconnect();
  await db.stop();
}
