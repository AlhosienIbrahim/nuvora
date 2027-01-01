import { api } from "@/lib/api";
import Order from "@/models/Order";
export const GET = api("admin", () =>
  Order.find().populate("user", "name email").sort({ _id: -1 }),
);
