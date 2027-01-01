import { api, fail } from "@/lib/api";
import { stripe, settle } from "@/lib/payment";
import Order from "@/models/Order";
export const POST = api("user", async ({ user, request }) => {
  const { sessionId } = await request.json();
  if (typeof sessionId !== "string") fail(400, "Missing session");
  const order = await Order.findOne({
    user: user._id,
    stripeSessionId: sessionId,
  });
  if (!order) fail(404, "Order not found");
  if (order.status === "pending")
    await settle(await stripe().checkout.sessions.retrieve(sessionId));
  const current = await Order.findById(order._id);
  if (!["paid", "simulated"].includes(current.paymentResult?.status))
    fail(409, "Payment not confirmed");
  return { demo: current.paymentResult.status === "simulated" };
});
