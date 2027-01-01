import {
  Clock,
  Package,
  Truck,
  ShoppingBag,
  CheckCircle,
  XCircle,
} from "lucide-react";
export function adminStatusLabel(status) {
  return status === "simulated" ? "Completed" : status;
}

const next = {
  paid: "processing",
  processing: "shipped",
  shipped: "delivered",
};
const badges = {
  pending: [Clock, "bg-yellow-100 text-yellow-800"],
  processing: [Package, "bg-blue-100 text-blue-800"],
  shipped: [Truck, "bg-indigo-100 text-indigo-800"],
  delivered: [CheckCircle, "bg-green-100 text-green-800"],
  simulated: [CheckCircle, "bg-green-100 text-green-800"],
  paid: [CheckCircle, "bg-green-100 text-green-800"],
  cancelled: [XCircle, "bg-red-100 text-red-800"],
};
export default function OrdersTable({ orders, mutate, busy }) {
  const full = Boolean(mutate);
  if (!orders.length)
    return full ? (
      <div className="panel py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 text-gray-300" size={64} />
        <h2 className="font-semibold text-xl mb-2">No orders found</h2>
        <p className="text-gray-500">
          Orders will appear here when customers make purchases or match your
          filter.
        </p>
      </div>
    ) : (
      <p className="text-center py-8 text-gray-500">No recent orders</p>
    );
  const headings = full
    ? ["Order ID", "Customer", "Items", "Total", "Status", "Date", "Actions"]
    : ["Order ID", "Customer", "Total", "Status", "Date"];
  return (
    <div className={"overflow-x-auto " + (full ? "panel p-0" : "")}>
      <table className="admin-table">
        <thead>
          <tr>
            {headings.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const [Icon, color] = badges[o.status] || badges.pending;
            return (
              <tr key={o._id}>
                <td className="font-mono" title={o._id}>
                  {o._id.slice(-8)}
                  {o.paymentResult?.status === "simulated" && " · Demo"}
                </td>
                <td>
                  <p className="font-medium">{o.user?.name || "—"}</p>
                  {full && (
                    <p className="text-gray-500 dark:text-gray-400">
                      {o.user?.email}
                    </p>
                  )}
                </td>
                {full && (
                  <td>
                    {o.orderItems.map((i) => (
                      <div
                        key={i._id}
                        className="flex w-max gap-2 items-center py-1"
                      >
                        {i.image ? (
                          <img
                            alt=""
                            className="size-8 object-cover rounded"
                            src={i.image}
                          />
                        ) : (
                          <Package size={20} />
                        )}
                        {i.name} × {i.qty}
                      </div>
                    ))}
                  </td>
                )}
                <td className={full ? "font-bold text-base" : ""}>
                  ${o.totalPrice.toFixed(2)}
                </td>
                <td>
                  <span
                    className={
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium " +
                      (full ? "capitalize " : "") +
                      color
                    }
                  >
                    {full && <Icon size={14} />}
                    {adminStatusLabel(o.status)}
                  </span>
                </td>
                <td className="text-gray-600 dark:text-gray-300">
                  {new Date(o.createdAt).toLocaleDateString(
                    "en-US",
                    full
                      ? { month: "short", day: "numeric", year: "numeric" }
                      : undefined,
                  )}
                </td>
                {full && (
                  <td>
                    <select
                      aria-label={"Update status for " + o._id}
                      className="rounded-md border border-gray-200 dark:border-gray-600 dark:bg-gray-800 px-2 py-1 shadow-sm disabled:opacity-50"
                      value=""
                      disabled={busy || !next[o.status]}
                      onChange={(e) =>
                        mutate("/api/orders/" + o._id, "PATCH", {
                          status: e.target.value,
                        })
                      }
                    >
                      <option disabled value="">
                        Update Status
                      </option>
                      {next[o.status] && (
                        <option value={next[o.status]}>
                          Mark {next[o.status]}
                        </option>
                      )}
                    </select>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
