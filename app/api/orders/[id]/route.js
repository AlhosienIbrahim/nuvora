import { api, fail } from "@/lib/api";
import { transition } from "@/lib/payment";
export const PATCH = api("admin", async ({ id, request }) => {
  const { status } = await request.json();
  const previous = {
    processing: "paid",
    shipped: "processing",
    delivered: "shipped",
  };
  if (typeof status !== "string" || !Object.hasOwn(previous, status))
    fail(400, "Invalid status");
  return (
    (await transition({ _id: id, status: previous[status] }, status)) ||
    fail(409, "Refresh the order status")
  );
});
