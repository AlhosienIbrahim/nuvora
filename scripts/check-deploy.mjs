// Only check supplied release settings. Never print values or read local development defaults.
const {
  MONGO_URI,
  JWT_SECRET,
  NEXT_PUBLIC_URL,
  LOCAL_DEMO,
  STRIPE_SECRET_KEY: key,
  STRIPE_WEBHOOK_SECRET: hook,
} = process.env;
function valid(name, ok) {
  console.log(ok ? "OK" : "CHECK", name);
  if (!ok) process.exitCode = 1;
}
function url(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}
const db = url(MONGO_URI),
  site = url(NEXT_PUBLIC_URL);
if (process.env.CATALOG_ONLY === "true") {
  valid("Catalog only, database disconnected", !MONGO_URI);
} else
  valid(
    "Atlas connection and named database",
    db?.protocol === "mongodb+srv:" &&
      db.hostname.endsWith(".mongodb.net") &&
      db.username &&
      db.password &&
      db.pathname.length > 1 &&
      !/tls=false|ssl=false|allowinvalid|tlsinsecure|%3c|<|db_password/i.test(
        MONGO_URI,
      ),
  );
valid(
  "JWT_SECRET (random, 32+ characters)",
  JWT_SECRET?.length >= 32 && new Set(JWT_SECRET).size >= 12,
);
valid(
  "NEXT_PUBLIC_URL (HTTPS origin, no trailing slash)",
  site?.protocol === "https:" && site.origin === NEXT_PUBLIC_URL,
);
valid("LOCAL_DEMO disabled", !LOCAL_DEMO || LOCAL_DEMO === "false");
valid(
  "Demo checkout requires Stripe to be disabled",
  process.env.PORTFOLIO_DEMO !== "true" || (!key && !hook),
);
valid(
  "Portfolio checkout disabled or Stripe test pair",
  (!key && !hook) ||
    (key?.startsWith("sk_test_") && hook?.startsWith("whsec_")),
);
