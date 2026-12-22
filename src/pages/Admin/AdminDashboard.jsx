import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Clock,
  Wallet,
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { useState, useEffect } from "react";
import { getDashboardStats, getAdminOrders, getSalesOverview } from "../../services/orderService";

function AdminDashboard() {
  const [dashboardStats, setDashboardStats] = useState({
    totalSales: 0,
    totalProfit: 0,
    totalOrders: 0,
    totalProducts: 0,
    pendingOrders: 0,
  });

  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesData, setSalesData] = useState([]);
  useEffect(() => {
    async function fetchStats() {
      try {
        const [stats, orders, sales] = await Promise.all([
          getDashboardStats(),
          getAdminOrders(),
          getSalesOverview(),
        ]);

        setDashboardStats(stats);
        setRecentOrders(orders);
        setSalesData(sales);
      } catch (error) {
        console.error("Dashboard data error:", error);
        setDashboardError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      confirmed: "bg-blue-100 text-blue-700",
      processing: "bg-purple-100 text-purple-700",
      shipped: "bg-indigo-100 text-indigo-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return styles[status?.toLowerCase()] || "bg-gray-100 text-gray-600";
  };

  const formatDate = (date) =>
    new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  const stats = [
    {
      title: "Total Sales",
      value: formatCurrency(dashboardStats.totalSales),
      change: "Delivered orders only",
      icon: DollarSign,
    },
    {
      title: "Total Profit",
      value: formatCurrency(dashboardStats.totalProfit),
      change: "Product profit from delivered orders",
      icon: Wallet,
    },
    {
      title: "Total Orders",
      value: dashboardStats.totalOrders,
      change: "All orders",
      icon: ShoppingCart,
    },
    {
      title: "Total Products",
      value: dashboardStats.totalProducts,
      change: "Active products",
      icon: Package,
    },
    {
      title: "Pending Orders",
      value: dashboardStats.pendingOrders,
      change: "Awaiting confirmation",
      icon: Clock,
    },
  ];

  return (
    <section className="p-5 md:p-10">

      <div className="mb-8">
        <h3 className="text-2xl font-medium text-[#766C51]">
          Overview
        </h3>

        <p className="mt-2 text-sm text-[#A5A77D]">
          Here's what's happening with your store.
        </p>
      </div>

      {dashboardError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {dashboardError}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-[#EDEFE3] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#999486]">
                  {stat.title}
                </p>

                <div className="rounded-xl bg-[#EDEFE3] p-3">
                  <Icon size={19} className="text-[#766C51]" />
                </div>
              </div>

              <h4 className="mt-5 text-3xl font-medium text-[#766C51]">
                {loading ? "..." : stat.value}
              </h4>

              <p className="mt-2 text-xs text-[#A5A77D]">
                {stat.change}
              </p>
            </div>
          );
        })}
      </div>

      {/* Overview Sections */}
      <div className="mt-8 grid gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Sales Overview</h4>

              <p className="mt-1 text-xs text-[#A5A77D]">
                Your store performance
              </p>
            </div>

            <TrendingUp size={21} />
          </div>

          <div className="mt-6 h-64 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-sm text-[#AAA69B]">
                  Loading sales...
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={salesData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="salesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#A5A77D"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="100%"
                        stopColor="#A5A77D"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EDEFE3"
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#999486", fontSize: 12 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#999486", fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                    width={55}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Sales",
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #EDEFE3",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#A5A77D"
                    strokeWidth={3}
                    fill="url(#salesGradient)"
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-6">
          <div className="mb-5">
            <h4 className="font-medium text-[#766C51]">
              Recent Orders
            </h4>

            <p className="mt-1 text-xs text-[#A5A77D]">
              Your latest customer orders
            </p>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-[#AAA69B]">
                Loading orders...
              </p>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-center">
              <p className="text-sm text-[#AAA69B]">
                No orders yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="border-b border-[#EDEFE3] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#766C51]">
                        {order.customer_name}
                      </p>

                      <p className="mt-1 text-xs text-[#A5A77D]">
                        {order.order_number}
                      </p>

                      <p className="mt-1 text-xs text-[#AAA69B]">
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-medium text-[#766C51]">
                        {formatCurrency(Number(order.total || 0))}
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(order.order_status)}`}
                      >
                        {order.order_status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

export default AdminDashboard;