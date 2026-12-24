import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Users, X, ShoppingBag, MapPin, Phone, CalendarDays } from "lucide-react";
import toast from "react-hot-toast";
import { getAdminCustomers } from "../../services/adminService";

const currency = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(amount || 0));

const dateTime = (value) =>
  new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const statusClass = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  async function loadCustomers() {
    try {
      setLoading(true);
      const data = await getAdminCustomers();
      setCustomers(data);
    } catch (error) {
      console.error("Customers load error:", error);
      toast.error(error.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return customers;

    return customers.filter((customer) =>
      [customer.customer_name, customer.phone, customer.city, customer.area]
        .some((value) => String(value || "").toLowerCase().includes(term))
    );
  }, [customers, search]);

  const totalDeliveredSales = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
  const repeatCustomers = customers.filter((customer) => customer.totalOrders > 1).length;

  return (
    <section className="p-5 md:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium text-[#766C51]">Customers</h2>
          <p className="mt-2 text-sm text-[#A5A77D]">Customer profiles are collected automatically from submitted orders.</p>
        </div>
        <button onClick={loadCustomers} disabled={loading} className="flex items-center gap-2 rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm text-[#766C51] hover:bg-[#EDEFE3] disabled:opacity-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <p className="text-sm text-[#999486]">Total Customers</p>
          <p className="mt-3 text-3xl font-medium text-[#766C51]">{loading ? "..." : customers.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <p className="text-sm text-[#999486]">Repeat Customers</p>
          <p className="mt-3 text-3xl font-medium text-[#766C51]">{loading ? "..." : repeatCustomers}</p>
        </div>
        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <p className="text-sm text-[#999486]">Delivered Sales</p>
          <p className="mt-3 text-3xl font-medium text-[#766C51]">{loading ? "..." : currency(totalDeliveredSales)}</p>
          <p className="mt-1 text-xs text-[#A5A77D]">Delivered orders only</p>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-[#EDEFE3] bg-white p-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A77D]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, phone or location..." className="w-full rounded-xl border border-[#EDEFE3] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A5A77D]" />
        </div>
        <p className="mt-3 text-xs text-[#999486]">Showing {filteredCustomers.length} of {customers.length} customers</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#EDEFE3] bg-white">
        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#AAA69B]">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <Users size={34} className="mb-3 text-[#A5A77D]" />
            <p className="font-medium text-[#766C51]">{customers.length ? "No matching customers" : "No customers yet"}</p>
            <p className="mt-2 text-sm text-[#AAA69B]">Customers will appear here after they place an order.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#F5F6F0] text-xs uppercase tracking-wide text-[#766C51]">
                <tr>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Location</th>
                  <th className="px-5 py-4 font-medium">Orders</th>
                  <th className="px-5 py-4 font-medium">Delivered Spend</th>
                  <th className="px-5 py-4 font-medium">Last Order</th>
                  <th className="px-5 py-4"></th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-t border-[#EDEFE3] text-[#766C51]">
                    <td className="px-5 py-4">
                      <p className="font-medium">{customer.customer_name}</p>
                      <p className="mt-1 text-xs text-[#999486]">{customer.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p>{customer.city || "—"}</p>
                      <p className="mt-1 text-xs text-[#999486]">{customer.area || ""}</p>
                    </td>
                    <td className="px-5 py-4">{customer.totalOrders}</td>
                    <td className="px-5 py-4 font-medium">{currency(customer.totalSpent)}</td>
                    <td className="px-5 py-4 text-xs">{dateTime(customer.lastOrderAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => setSelectedCustomer(customer)} className="rounded-lg border border-[#EDEFE3] px-3 py-2 text-xs hover:bg-[#EDEFE3]">View details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedCustomer(null)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl md:p-7" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-medium text-[#766C51]">{selectedCustomer.customer_name}</h3>
                <p className="mt-1 text-sm text-[#999486]">Customer order history</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)} aria-label="Close customer details" className="rounded-full p-2 hover:bg-[#F5F6F0]"><X size={20} /></button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#F8F9F5] p-4">
                <p className="text-xs text-[#999486]">Phone</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium"><Phone size={15} />{selectedCustomer.phone}</p>
              </div>
              <div className="rounded-xl bg-[#F8F9F5] p-4">
                <p className="text-xs text-[#999486]">Location</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium"><MapPin size={15} />{[selectedCustomer.area, selectedCustomer.city].filter(Boolean).join(", ") || "—"}</p>
              </div>
              <div className="rounded-xl bg-[#F8F9F5] p-4">
                <p className="text-xs text-[#999486]">Delivered Spend</p>
                <p className="mt-2 text-sm font-medium">{currency(selectedCustomer.totalSpent)}</p>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-2 font-medium text-[#766C51]"><ShoppingBag size={18} /> Orders ({selectedCustomer.orders.length})</div>
            <div className="mt-3 space-y-3">
              {selectedCustomer.orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EDEFE3] p-4">
                  <div>
                    <p className="text-sm font-medium text-[#766C51]">{order.order_number}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#999486]"><CalendarDays size={13} />{dateTime(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={"rounded-full px-3 py-1 text-xs font-medium capitalize " + (statusClass[order.order_status] || "bg-gray-100 text-gray-600")}>{order.order_status}</span>
                    <span className="text-sm font-medium text-[#766C51]">{currency(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Customers;
