import { NextResponse } from "next/server";
import { getAuthFromCookies, getCookieOptions } from "@/lib/auth";
import RevokedSession from "@/models/RevokedSession";
export async function POST() {
  let result;
  try {
    const auth = await getAuthFromCookies();
    if (auth)
      await RevokedSession.updateOne(
        { _id: auth.sessionKey },
        { $set: { expiresAt: new Date(auth.exp * 1000) } },
        { upsert: true },
      );
    result = NextResponse.json({ message: "Logged out successfully" });
  } catch {
    result = NextResponse.json(
      { message: "Session revocation unavailable" },
      { status: 503 },
    );
  }
  result.cookies.set("jwt", "", { ...getCookieOptions(), maxAge: 0 });
  return result;
}
