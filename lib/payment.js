import Stripe from "stripe";
import mongoose from "mongoose";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Notification from "@/models/Notifications";
import { fail } from "./api";

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) fail(503, "Stripe is not configured");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
export const demo =
  (process.env.PORTFOLIO_DEMO === "true" ||
    (process.env.NODE_ENV === "development" &&
      process.env.LOCAL_DEMO === "true")) &&
  !process.env.STRIPE_SECRET_KEY &&
  !process.env.STRIPE_WEBHOOK_SECRET;

// Reserve one unit before redirecting. Only a pending order can release it or settle.
export async function transition(filter, status, paymentResult) {
  return mongoose.connection.transaction(async (session) => {
    const order = await Order.findOneAndUpdate(
      filter,
      { $set: { status, ...(paymentResult ? { paymentResult } : {}) } },
      { returnDocument: "after", session },
    );
    if (!order) return null;
    if (status === "cancelled") {
      for (const item of order.orderItems)
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.qty } },
          { session },
        );
    }
    await Notification.create(
      [
        {
          user: order.user,
          message: "Order #" + order.id.slice(-8) + " · " + status,
          type: status === "cancelled" ? "warning" : "success",
        },
      ],
      { session },
    );
    return order;
  });
}
export async function settle(checkout) {
  const order = await Order.findOne({ stripeSessionId: checkout.id });
  if (!order) fail(404, "Order not found");
  if (checkout.status === "expired")
    return transition({ _id: order._id, status: "pending" }, "cancelled");
  if (
    checkout.payment_status !== "paid" ||
    checkout.amount_total !== Math.round(order.totalPrice * 100) ||
    checkout.currency !== "usd" ||
    checkout.metadata.orderId !== order.id
  )
    fail(409, "Payment not confirmed");
  return transition({ _id: order._id, status: "pending" }, "paid", {
    id: checkout.payment_intent,
    status: "paid",
    email_address: checkout.customer_details?.email,
  });
}
