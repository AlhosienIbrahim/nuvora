import { NextResponse } from "next/server";
import connectDB from "./db";
import User from "@/models/User";
import { createAuthCookie } from "./auth";
import { limit } from "./limits";

function error(message, status = 400) {
  return NextResponse.json({ message }, { status });
}

export function credentials(register) {
  return async function POST(request) {
    try {
      if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
        return error("Authentication unavailable", 503);
      const body = await request.json();
      const { email, password, name } = body || {};
      if (
        typeof email !== "string" ||
        email.length > 254 ||
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ||
        typeof password !== "string" ||
        password.length < 6
      )
        return error("Check email and password");
      if (register) {
        if (typeof name !== "string" || !name.trim() || name.length > 80)
          return error("Enter a name up to 80 characters");
        if (password.length < 12 || Buffer.byteLength(password) > 72)
          return error(
            "Use at least 12 characters and at most 72 bytes for your password",
          );
      }
      const address = email.trim();
      await connectDB();
      const action = register ? "register" : "login";
      // Trust the platform-supplied address only on Vercel.
      const ip =
        process.env.VERCEL === "1"
          ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
          : null;
      if (ip) {
        const limited = await limit(action + "-ip", ip, register ? 8 : 40);
        if (limited) return limited;
      }
      const limited = await limit(
        action,
        address.toLowerCase(),
        register ? 5 : 10,
      );
      if (limited) return limited;
      const matches = await User.find({ email: address })
        .collation({ locale: "en", strength: 2 })
        .limit(2);
      let user =
        matches.find((u) => u.email === address) ||
        (matches.length === 1 ? matches[0] : null);
      if (register) {
        if (matches.length) return error("Unable to create this account", 409);
        user = await User.create({
          name: name.trim(),
          email: address.toLowerCase(),
          password,
        });
      } else if (!user || !(await user.matchPassword(password)))
        return error("Invalid email or password", 401);
      const res = NextResponse.json(
        { _id: user._id, name: user.name, email: user.email, role: user.role },
        { status: register ? 201 : 200 },
      );
      res.cookies.set(createAuthCookie(user.id, user.role));
      return res;
    } catch (e) {
      if (e instanceof SyntaxError) return error("Invalid JSON");
      if (e.code === 11000) return error("Unable to create this account", 409);
      console.error("Account request failed", e.name);
      return error("Service unavailable", 503);
    }
  };
}
