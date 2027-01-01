import { api, fail } from "@/lib/api";
import { demo, stripe, transition } from "@/lib/payment";
import mongoose from "mongoose";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { randomUUID } from "node:crypto";

export const POST = api("user", async ({ user, request }) => {
  const { productId, simulate } = await request.json();
  if (typeof productId !== "string") fail(400, "Choose a product");
  if (demo !== Boolean(simulate)) fail(409, "Reload to check payment mode");
  const client = demo ? null : stripe();
  if (!demo && !process.env.STRIPE_WEBHOOK_SECRET)
    fail(503, "Configure Stripe webhooks first");
  const order = await mongoose.connection.transaction(async (session) => {
    const p = await Product.findOneAndUpdate(
      { _id: productId, isActive: true, stock: { $gt: 0 }, currency: "USD" },
      { $inc: { stock: -1 } },
      { session },
    );
    if (!p) fail(409, "Product unavailable");
    const [order] = await Order.create(
      [
        {
          user: user._id,
          totalPrice: p.price,
          orderItems: [
            {
              product: p._id,
              name: p.title,
              image: p.imageUrl,
              price: p.price,
              qty: 1,
            },
          ],
        },
      ],
      { session },
    );
    return order;
  });
  try {
    const base = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";
    const item = order.orderItems[0];
    if (demo) {
      order.stripeSessionId = "demo_" + randomUUID();
      await order.save();
      await transition({ _id: order._id, status: "pending" }, "paid", {
        id: order.stripeSessionId,
        status: "simulated",
      });
      return { url: "/success?session_id=" + order.stripeSessionId };
    }
    const checkout = await client.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: user.email,
      metadata: { orderId: order.id },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(item.price * 100),
            product_data: {
              name: item.name,
              ...(item.image.startsWith("https://")
                ? { images: [item.image] }
                : {}),
            },
          },
        },
      ],
      success_url: base + "/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base + "/cancel",
      expires_at: Math.floor(Date.now() / 1000) + 1860,
    });
    order.stripeSessionId = checkout.id;
    await order.save();
    return { url: checkout.url };
  } catch (error) {
    await transition({ _id: order._id, status: "pending" }, "cancelled");
    throw error;
  }
});
export const GET = api("user", () => ({
  demo,
  available:
    demo ||
    Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
  test: process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") || false,
}));
