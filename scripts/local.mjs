import {homedir} from "node:os";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import User from "../models/User.js";

const dir = resolve(homedir(), ".local", "share", "nuvora-local");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const replica = await MongoMemoryReplSet.create({
  instanceOpts: [{ dbPath: dir, port: 27189 }],
  replSet: { name: "nuvora", count: 1, storageEngine: "wiredTiger" },
});
const uri = replica.getUri("nuvora");
await mongoose.connect(uri);
if (!(await Product.exists({}))) {
  await Product.create(
    [
      [
        "MacBook Air",
        "Laptops",
        999,
        "laptop",
        "A slim silver laptop for everyday work, study and travel.",
      ],
      [
        "Wireless Earbuds",
        "Audio",
        79,
        "wireless-earbuds",
        "Compact Bluetooth headphones with a pocket charging case.",
      ],
      [
        "iPad",
        "Tablets",
        449,
        "tablet",
        "A vivid touchscreen tablet for sketching, reading and streaming.",
      ],
      [
        "iPhone",
        "Smartphones",
        599,
        "smartphone",
        "A pocket-sized smartphone for photography and everyday calls.",
      ],
    ].map(([title, category, price, image, description]) => ({
      title,
      category,
      price,
      imageUrl: "/products/" + image + ".jpg",
      description,
      stock: 12,
    })),
  );
}
const email = "admin@nuvora.test";
if (!(await User.exists({ email }))) {
  const password = randomBytes(18).toString("hex");
  await User.create({ email, password, name: "Nuvora Admin", role: "admin" });
  writeFileSync(dir + "/admin.txt", email + "\n" + password + "\n", {
    mode: 0o600,
  });
}
await mongoose.disconnect();
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      MONGO_URI: uri,
      LOCAL_DEMO: "true",
      ...(!existsSync(".env.local") && {
        JWT_SECRET: randomBytes(48).toString("hex"),
      }),
    },
  },
);
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
child.on("exit", async (code) => {
  await replica.stop({ doCleanup: false });
  process.exitCode = code || 0;
});
