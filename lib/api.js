import { limit } from "./limits";
import connectDB from "./db";
import { getAuthFromCookies } from "./auth";
import User from "@/models/User";

export function fail(status, message) {
  throw Object.assign(new Error(message), { httpStatus: status });
}

export function api(access, handler) {
  return async (request, context) => {
    try {
      const auth = access === "public" ? null : await getAuthFromCookies();
      if (access !== "public" && !auth?.userId) fail(401, "Please sign in");
      await connectDB();
      const user = auth
        ? await User.findById(auth.userId).select("name role email")
        : null;
      if (access !== "public" && !user) fail(401, "Please sign in");
      if (access === "admin" && user.role !== "admin")
        fail(403, "Admin access required");
      if (user && request.method === "POST") {
        const path = new URL(request.url).pathname.replace(/\/$/, "");
        const quotas = {
          "/api/chat": 30,
          "/api/orders/checkout": 5,
          "/api/orders/verify": 30,
        };
        if (quotas[path]) {
          const limited = await limit(path, user.id, quotas[path], 60);
          if (limited) return limited;
        }
      }
      const { id } = (await context.params) ?? {};
      if (id && !/^[0-9a-f]{24}$/i.test(id)) fail(404, "Invalid ID");
      return Response.json(await handler({ request, user, id }));
    } catch (e) {
      if (e.httpStatus)
        return Response.json({ message: e.message }, { status: e.httpStatus });
      if (["ValidationError", "SyntaxError", "CastError"].includes(e.name))
        return Response.json({ message: "Invalid input" }, { status: 400 });
      console.error("Store API:", e.name, e.code);
      return Response.json(
        { message: "Service unavailable. Please try again." },
        { status: 503 },
      );
    }
  };
}
