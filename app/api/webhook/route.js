import { api, fail } from "@/lib/api";
import { stripe, settle } from "@/lib/payment";
export const POST = api("public", async ({ request }) => {
  const client = stripe();
  let event;
  try {
    event = client.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature"),
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    fail(400, "Invalid signature");
  }
  if (
    event.data.object.metadata?.store === "nuvora" &&
    ["checkout.session.completed", "checkout.session.expired"].includes(
      event.type,
    )
  )
    await settle(event.data.object);
  return { received: true };
});
