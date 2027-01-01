import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const protectedPaths = ["/orders", "/profile", "/notifications", "/chat"];
const adminPaths = ["/dashboard", "/admin"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    const write = !["GET", "HEAD", "OPTIONS"].includes(request.method);
    if (write && pathname !== "/api/webhook") {
      const origin = request.headers.get("origin");
      const expected =
        process.env.NODE_ENV === "production"
          ? process.env.NEXT_PUBLIC_URL
          : request.nextUrl.protocol + "//" + request.headers.get("host");
      if (
        !origin ||
        origin !== expected ||
        request.headers.get("sec-fetch-site") === "cross-site"
      )
        return NextResponse.json(
          { message: "Invalid request origin" },
          { status: 403 },
        );
      if (Number(request.headers.get("content-length")) > 32768)
        return NextResponse.json(
          { message: "Request too large" },
          { status: 413 },
        );
    }
    return NextResponse.next();
  }
  const token = request.cookies.get("jwt")?.value;

  let user = null;

  if (token && process.env.JWT_SECRET?.length >= 32) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret, {
        algorithms: ["HS256"],
      });
      user = payload;
    } catch (error) {
      console.log("Token verification failed:", error.message);
    }
  }

  if (protectedPaths.some((p) => pathname.startsWith(p)) && !user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (adminPaths.some((p) => pathname.startsWith(p))) {
    if (!user || user.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/api/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/notifications/:path*",
    "/chat/:path*",
  ],
};
