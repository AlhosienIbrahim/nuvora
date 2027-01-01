"use client";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import StoreView from "@/components/ui/StoreView";
import OrdersTable, { adminStatusLabel } from "@/components/ui/OrdersTable";
export default function Orders() {
  const [status, setStatus] = useState("");
  return (
    <StoreView
      url="/api/orders"
      title="Manage Orders"
      subtitle="View and manage all customer orders"
      icon={ShoppingBag}
      back
      actions={() => (
        <label>
          <span className="sr-only">Filter by status</span>
          <select
            className="header-action"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All orders</option>
            {[
              "pending",
              "paid",
              "simulated",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ].map((s) => (
              <option key={s} value={s}>
                {adminStatusLabel(s)}
              </option>
            ))}
          </select>
        </label>
      )}
    >
      {(data, mutate, busy) => (
        <>
          <OrdersTable
            orders={data.filter((o) => !status || status === o.status)}
            mutate={mutate}
            busy={busy}
          />
        </>
      )}
    </StoreView>
  );
}
