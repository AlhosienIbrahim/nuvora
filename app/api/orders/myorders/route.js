import { api } from "@/lib/api";
import Order from "@/models/Order";
export const GET = api("user", ({ user }) =>
  Order.find({ user: user._id }).sort({ _id: -1 }),
);
