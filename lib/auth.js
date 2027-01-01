import { randomUUID, createHash } from "node:crypto";
import connectDB from "./db";
import RevokedSession from "@/models/RevokedSession";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET;

const isProduction = process.env.NODE_ENV === "production";

export function signToken(userId, role) {
  return jwt.sign({ userId, role }, JWT_SECRET, {
    expiresIn: "7d",
    algorithm: "HS256",
    jwtid: randomUUID(),
  });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return null;
  }
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
    path: "/",
  };
}

export async function getAuthFromCookies() {
  const cookiesStore = await cookies();
  const token = cookiesStore.get("jwt")?.value;

  if (!token || !JWT_SECRET || JWT_SECRET.length < 32) {
    return null;
  }
  const payload = verifyToken(token);
  if (!payload?.userId || !payload.exp) return null;
  await connectDB();
  const sessionKey = createHash("sha256").update(token).digest("hex");
  if (await RevokedSession.exists({ _id: sessionKey })) return null;
  return { ...payload, sessionKey };
}

export function createAuthCookie(userId, role) {
  const token = signToken(userId, role);
  return {
    name: "jwt",
    value: token,
    ...getCookieOptions(),
  };
}
