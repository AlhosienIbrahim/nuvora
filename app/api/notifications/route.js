import { api, fail } from "@/lib/api";
import Notification from "@/models/Notifications";
export const GET = api("user", ({ user }) =>
  Notification.find({ user: user._id }).sort({ _id: -1 }),
);
export const PATCH = api("user", async ({ request, user }) => {
  const { id, all } = await request.json();
  if (all!==true && typeof id !== "string") fail(400, "Choose a notification");
  return Notification.updateMany(
    { user: user._id, ...(all === true ? {} : { _id: id }) },
    { isRead: true },
  );
});
export const DELETE = api("user", async ({ user, request }) => {
  const { id } = await request.json();
  if (typeof id !== "string") fail(400, "Choose a notification");
  return Notification.deleteOne({ _id: id, user: user._id });
});
