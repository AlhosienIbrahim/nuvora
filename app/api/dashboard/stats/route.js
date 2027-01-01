import { api } from "@/lib/api";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
export const GET = api("admin", async () => {
  const [products, users, orders, totals, recent] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { "paymentResult.status": "paid" } },
      { $group: { _id: null, sum: { $sum: "$totalPrice" } } },
    ]),
    Order.find().sort({ _id: -1 }).limit(5).populate("user", "name email"),
  ]);
  return { products, users, orders, revenue: totals[0]?.sum || 0, recent };
});
