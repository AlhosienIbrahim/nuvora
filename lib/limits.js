import mongoose from "mongoose";
import { createHash } from "node:crypto";

const schema = new mongoose.Schema(
  {
    _id: String,
    count: { type: Number, required: true },
    expiresAt: { type: Date, expires: 0 },
  },
  { versionKey: false },
);
const Window =
  mongoose.models.RequestWindow || mongoose.model("RequestWindow", schema);

// The window is part of the key. TTL deletion can run late without extending a limit.
export async function limit(scope, identity, maximum, seconds = 900) {
  const start = Math.floor(Date.now() / (seconds * 1000)) * seconds;
  const expiresAt = new Date((start + seconds) * 1000);
  const key = createHash("sha256")
    .update(JSON.stringify([scope, identity, start]))
    .digest("hex");
  const row = await Window.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: "after" },
  );
  if (row.count <= maximum) return null;
  return Response.json(
    { message: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(
          Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
        ),
      },
    },
  );
}
