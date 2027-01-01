"use client";
import StoreView from "@/components/ui/StoreView";
import MarkAllReadButton from "@/components/ui/MarkAllReadButton";
import {
  Bell,
  ShoppingBag,
  CheckCheck,
  AlertCircle,
  Trash2,
} from "lucide-react";
const url = "/api/notifications";
function unread(items) {
  return items.filter((n) => !n.isRead).length;
}
export default function Notifications() {
  return (
    <StoreView
      title="Notifications"
      subtitle="Stay updated with your activity"
      icon={Bell}
      narrow
      url={url}
      badge={(items) =>
        unread(items) > 0 && (
          <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
            {unread(items)} unread
          </span>
        )
      }
      actions={(items, mutate, busy) =>
        unread(items) > 0 && (
          <MarkAllReadButton
            disabled={busy}
            onClick={() => mutate(url, "PATCH", { all: true })}
          />
        )
      }
    >
      {(items, mutate, busy) =>
        items.length === 0 ? (
          <div className="panel py-16 text-center">
            <Bell size={64} className="mx-auto mb-4 text-gray-300" />
            <h2 className="text-xl font-semibold mb-2">No notifications</h2>
            <p className="text-gray-500">You’re all caught up!</p>
          </div>
        ) : (
          items.map((n) => {
            const Icon = ["warning", "error"].includes(n.type)
              ? AlertCircle
              : ShoppingBag;
            return (
              <article
                key={n._id}
                className={
                  "flex gap-2 rounded-xl border p-4 " +
                  (n.isRead
                    ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    : "bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50")
                }
              >
                <button
                  type="button"
                  className="flex gap-4 flex-1 min-w-0 text-left items-start"
                  disabled={busy || n.isRead}
                  onClick={() => mutate(url, "PATCH", { id: n._id })}
                >
                  <span className="rounded-lg p-2 bg-gray-100 text-indigo-600">
                    <Icon size={20} />
                  </span>
                  <span className="flex-1 min-w-0 wrap-anywhere">
                    <span className="block text-sm mb-1">{n.message}</span>
                    <time className="font-medium" dateTime={n.createdAt}>
                      {new Date(n.createdAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </span>
                  {n.isRead ? (
                    <CheckCheck
                      aria-label="Read"
                      size={16}
                      className="text-green-500"
                    />
                  ) : (
                    <span
                      aria-label="Mark as read"
                      title="Mark as read"
                      className="size-2 mt-1 rounded-full bg-indigo-600"
                    />
                  )}
                </button>
                <button
                  disabled={busy}
                  className="self-start text-gray-400 hover:text-red-600"
                  aria-label="Delete notification"
                  onClick={() =>
                    confirm("Delete this notification?") &&
                    mutate(url, "DELETE", { id: n._id })
                  }
                >
                  <Trash2 size={16} />
                </button>
              </article>
            );
          })
        )
      }
    </StoreView>
  );
}
