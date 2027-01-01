"use client";
import StoreView from "@/components/ui/StoreView";
import OrdersTable from "@/components/ui/OrdersTable";
import Link from "next/link";
import {
  Package,
  Users,
  ShoppingBag,
  DollarSign,
  LayoutDashboard,
  ArrowRight,
  Clock,
} from "lucide-react";
export default function Dashboard() {
  return (
    <StoreView
      icon={LayoutDashboard}
      title="Admin Dashboard"
      subtitle="Manage your store and view analytics"
      url="/api/dashboard/stats"
    >
      {(data) => (
        <>
          <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              [
                "Total Users",
                data.users,
                Users,
                "bg-blue-50 text-blue-600 dark:bg-blue-900/40",
              ],
              [
                "Total Products",
                data.products,
                Package,
                "bg-green-50 text-green-600 dark:bg-green-900/40",
              ],
              [
                "Total Orders",
                data.orders,
                ShoppingBag,
                "bg-purple-50 text-purple-600 dark:bg-purple-900/40",
              ],
              [
                "Total Revenue",
                "$" + data.revenue.toFixed(2),
                DollarSign,
                "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/40",
              ],
            ].map(([label, value, Icon, color]) => (
              <div className="panel flex items-center gap-4 p-6" key={label}>
                <div className={"admin-icon " + color}>
                  <Icon />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {label}
                  </p>
                  <p className="text-2xl font-bold break-all">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              [
                "Products",
                Package,
                "Add, edit, or remove products",
                "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40",
              ],
              [
                "Orders",
                ShoppingBag,
                "View and manage all orders",
                "bg-purple-50 text-purple-600 dark:bg-purple-900/40",
              ],
            ].map(([name, Icon, description, color]) => (
              <Link
                key={name}
                href={"/dashboard/" + name.toLowerCase()}
                className="panel p-6 flex gap-4 items-center hover:shadow-md transition-shadow"
              >
                <div className={"admin-icon " + color}>
                  <Icon />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Manage {name}</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {description}
                  </p>
                </div>
                <ArrowRight className="ml-auto text-gray-400" size={20} />
              </Link>
            ))}
          </div>
          <section className="panel p-0 overflow-hidden">
            <h2 className="p-6 text-lg font-bold flex gap-3 items-center">
              <Clock size={20} className="text-gray-400" />
              Recent Orders
            </h2>
            <OrdersTable orders={data.recent} />
          </section>
        </>
      )}
    </StoreView>
  );
}
