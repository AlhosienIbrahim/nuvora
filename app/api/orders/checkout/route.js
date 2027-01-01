import { api, fail } from "@/lib/api";
import { demo, stripe, stripeTest, transition } from "@/lib/payment";
import mongoose from "mongoose";
import Notification from "@/models/Notifications";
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
    const filter = {
      _id: productId,
      isActive: true,
      stock: { $gt: 0 },
      currency: "USD",
    };
    const p =
      demo || stripeTest
        ? await Product.findOne(filter).session(session)
        : await Product.findOneAndUpdate(
            filter,
            { $inc: { stock: -1 } },
            { session },
          );
    if (!p) fail(409, "Product unavailable");
    const demoId = demo ? "demo_" + randomUUID() : null;
    const [order] = await Order.create(
      [
        {
          user: user._id,
          ...(demoId && {
            status: "simulated",
            stripeSessionId: demoId,
            paymentResult: { id: demoId, status: "simulated" },
          }),
          stripeTest,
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
    if (demo) {
      await Notification.create(
        [
          {
            user: user._id,
            message:
              "Demo order #" +
              order.id.slice(-8) +
              " confirmed · No charge or shipment",
            type: "success",
          },
        ],
        { session },
      );
    }
    return order;
  });
  if (demo) return { url: "/success?session_id=" + order.stripeSessionId };
  try {
    const base = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";
    const item = order.orderItems[0];
    const checkout = await client.checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      customer_email: user.email,
      metadata: { orderId: order.id, store: "nuvora" },
      ...(stripeTest
        ? {
            custom_text: {
              submit: {
                message:
                  "Test only. Use 4242 4242 4242 4242, a future expiry date and CVC 123. No charge or shipment.",
              },
            },
          }
        : {}),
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
  test: stripeTest,
}));
