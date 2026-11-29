import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Clock,
} from "lucide-react";

const stats = [
  {
    title: "Total Sales",
    value: "$0.00",
    change: "All time sales",
    icon: DollarSign,
  },
  {
    title: "Total Orders",
    value: "0",
    change: "All orders",
    icon: ShoppingCart,
  },
  {
    title: "Total Products",
    value: "0",
    change: "Handbags & Accessories",
    icon: Package,
  },
  {
    title: "Pending Orders",
    value: "0",
    change: "Awaiting confirmation",
    icon: Clock,
  },
];

function AdminDashboard() {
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

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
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
                  <Icon size={19} />
                </div>
              </div>

              <h4 className="mt-5 text-3xl font-medium text-[#766C51]">
                {stat.value}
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

          <div className="flex h-64 items-center justify-center">
            <p className="text-sm text-[#AAA69B]">
              Sales chart will appear here
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-6">
          <h4 className="font-medium">Recent Orders</h4>

          <div className="flex h-64 items-center justify-center text-center">
            <p className="text-sm text-[#AAA69B]">
              No orders yet
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

export default AdminDashboard;