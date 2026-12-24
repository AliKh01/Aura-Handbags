import { useEffect, useMemo, useState } from "react";
import {
    Search,
    ShoppingBag,
    RefreshCw,
    Eye,
    X,
    Package,
} from "lucide-react";

import toast from "react-hot-toast";

import {
    getAllAdminOrders,
    getOrderDetails,
    updateOrderStatus,
} from "../../services/orderService";

const statusOptions = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
];

function getAvailableStatusOptions(currentStatus) {
    const transitions = {
        pending: ["pending", "confirmed", "cancelled"],
        confirmed: ["confirmed", "shipped", "cancelled"],
        shipped: ["shipped", "delivered", "cancelled"],
        delivered: ["delivered"],
        cancelled: ["cancelled"],
    };

    return transitions[currentStatus] || [currentStatus];
}

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedOrderItems, setSelectedOrderItems] = useState([]);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [updatingOrderId, setUpdatingOrderId] = useState(null);

    async function fetchOrders() {
        try {
            setLoading(true);
            const data = await getAllAdminOrders();
            setOrders(data);
        } catch (error) {
            console.error("Fetch orders error:", error);
            toast.error("Unable to load orders.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchOrders();
    }, []);

    // Search and filter
    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchValue = search.toLowerCase().trim();

            const matchesSearch =
                !searchValue ||
                order.order_number?.toLowerCase().includes(searchValue) ||
                order.customer_name?.toLowerCase().includes(searchValue) ||
                order.phone?.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                order.order_status?.toLowerCase() === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    // Format currency
    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(Number(amount || 0));

    // Format date
    const formatDate = (date) =>
        new Intl.DateTimeFormat("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(new Date(date));

    // Status colors
    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-100 text-yellow-700",
            confirmed: "bg-blue-100 text-blue-700",
            shipped: "bg-indigo-100 text-indigo-700",
            delivered: "bg-green-100 text-green-700",
            cancelled: "bg-red-100 text-red-700",
        };

        return styles[status?.toLowerCase()] ||
            "bg-gray-100 text-gray-600";
    };

    // Open order details
    async function handleViewDetails(orderId) {
        setDetailsOpen(true);
        setDetailsLoading(true);
        setSelectedOrder(null);
        setSelectedOrderItems([]);

        try {
            const result = await getOrderDetails(orderId);

            setSelectedOrder(result.order);
            setSelectedOrderItems(result.items);
        } catch (error) {
            console.error("Order details error:", error);
            toast.error("Unable to load order details.");
            setDetailsOpen(false);
        } finally {
            setDetailsLoading(false);
        }
    }

    // Close details
    function handleCloseDetails() {
        setDetailsOpen(false);
        setSelectedOrder(null);
        setSelectedOrderItems([]);
    }

    // Change order status
    async function handleStatusChange(orderId, newStatus) {
        if (updatingOrderId !== null) return;

        try {
            setUpdatingOrderId(orderId);

            const updatedOrder = await updateOrderStatus(
                orderId,
                newStatus
            );

            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order.id === orderId
                        ? {
                            ...order,
                            order_status: updatedOrder.order_status,
                        }
                        : order
                )
            );

            if (selectedOrder?.id === orderId) {
                setSelectedOrder((current) => ({
                    ...current,
                    order_status: updatedOrder.order_status,
                }));
            }

            toast.success("Order status updated.");
        } catch (error) {
            console.error("Update order status error:", error);
            toast.error(error.message || "Unable to update order status.");
        } finally {
            setUpdatingOrderId(null);
        }
    }

    return (
        <section className="p-5 md:p-10">

            {/* Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-medium text-[#766C51]">
                        Orders
                    </h2>

                    <p className="mt-2 text-sm text-[#A5A77D]">
                        Manage and track your customer orders.
                    </p>
                </div>

                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-[#EDEFE3] px-4 py-3 text-sm text-[#766C51] transition hover:bg-[#EDEFE3] disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#EDEFE3] bg-white p-5 md:flex-row">

                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A77D]"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by order number or customer..."
                        className="w-full rounded-xl border border-[#EDEFE3] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A5A77D]"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm text-[#766C51] outline-none focus:border-[#A5A77D]"
                >
                    <option value="all">All Statuses</option>

                    {statusOptions.map((status) => (
                        <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mb-4 text-sm text-[#999486]">
                Showing {filteredOrders.length} of {orders.length} orders
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-2xl border border-[#EDEFE3] bg-white">

                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <p className="text-sm text-[#AAA69B]">
                            Loading orders...
                        </p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="flex h-64 flex-col items-center justify-center text-center">
                        <ShoppingBag
                            size={35}
                            className="mb-3 text-[#A5A77D]"
                        />

                        <p className="font-medium text-[#766C51]">
                            {orders.length === 0
                                ? "No orders yet"
                                : "No matching orders"}
                        </p>

                        <p className="mt-2 text-sm text-[#AAA69B]">
                            {orders.length === 0
                                ? "Customer orders will appear here."
                                : "Try changing your search or filters."}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left">

                            <thead className="bg-[#F5F6F0]">
                                <tr className="text-xs text-[#766C51]">
                                    <th className="px-5 py-4 font-medium">Order</th>
                                    <th className="px-5 py-4 font-medium">Customer</th>
                                    <th className="px-5 py-4 font-medium">Date</th>
                                    <th className="px-5 py-4 font-medium">Payment</th>
                                    <th className="px-5 py-4 font-medium">Total</th>
                                    <th className="px-5 py-4 font-medium">Status</th>
                                    <th className="px-5 py-4 font-medium">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="border-t border-[#EDEFE3] text-sm"
                                    >
                                        <td className="px-5 py-4 font-medium text-[#766C51]">
                                            {order.order_number}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-[#766C51]">
                                                {order.customer_name}
                                            </p>

                                            <p className="mt-1 text-xs text-[#AAA69B]">
                                                {order.phone}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#999486]">
                                            {formatDate(order.created_at)}
                                        </td>

                                        <td className="px-5 py-4 text-[#766C51]">
                                            {order.payment_method}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-[#766C51]">
                                            {formatCurrency(order.total)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <select
                                                value={order.order_status}
                                                disabled={
                                                    updatingOrderId === order.id ||
                                                    ["delivered", "cancelled"].includes(order.order_status)
                                                }
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        order.id,
                                                        e.target.value
                                                    )
                                                }
                                                className={`rounded-full border-0 px-3 py-2 text-xs font-medium capitalize outline-none ${getStatusStyle(order.order_status)} disabled:opacity-50`}
                                            >
                                                {getAvailableStatusOptions(order.order_status).map((status) => (
                                                    <option
                                                        key={status}
                                                        value={status}
                                                    >
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() =>
                                                    handleViewDetails(order.id)
                                                }
                                                className="flex items-center gap-2 rounded-lg bg-[#EDEFE3] px-3 py-2 text-xs font-medium text-[#766C51] transition hover:bg-[#DDE2D0]"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {detailsOpen && (
                <div
                    onClick={handleCloseDetails}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
                    >

                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-medium text-[#766C51]">
                                    Order Details
                                </h3>

                                {selectedOrder && (
                                    <p className="mt-1 text-sm text-[#A5A77D]">
                                        {selectedOrder.order_number}
                                    </p>
                                )}
                            </div>

                            <button
                                onClick={handleCloseDetails}
                                className="rounded-lg p-2 text-[#766C51] transition hover:bg-[#EDEFE3]"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {detailsLoading ? (
                            <div className="flex h-64 items-center justify-center">
                                <p className="text-sm text-[#AAA69B]">
                                    Loading order details...
                                </p>
                            </div>
                        ) : selectedOrder && (
                            <div className="space-y-6">

                                {/* Customer Information */}
                                <div>
                                    <h4 className="mb-3 font-medium text-[#766C51]">
                                        Customer Information
                                    </h4>

                                    <div className="grid gap-4 rounded-xl bg-[#F8F9F5] p-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-[#AAA69B]">Name</p>
                                            <p className="mt-1 text-sm text-[#766C51]">
                                                {selectedOrder.customer_name}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#AAA69B]">Phone</p>
                                            <p className="mt-1 text-sm text-[#766C51]">
                                                {selectedOrder.phone}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#AAA69B]">City</p>
                                            <p className="mt-1 text-sm text-[#766C51]">
                                                {selectedOrder.city}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#AAA69B]">Area</p>
                                            <p className="mt-1 text-sm text-[#766C51]">
                                                {selectedOrder.area}
                                            </p>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-[#AAA69B]">Full Address</p>
                                            <p className="mt-1 text-sm text-[#766C51]">
                                                {selectedOrder.full_address}
                                            </p>
                                        </div>

                                        {selectedOrder.notes && (
                                            <div className="sm:col-span-2">
                                                <p className="text-xs text-[#AAA69B]">Customer Notes</p>
                                                <p className="mt-1 text-sm text-[#766C51]">
                                                    {selectedOrder.notes}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div>
                                    <h4 className="mb-3 font-medium text-[#766C51]">
                                        <span className="inline-flex items-center gap-2">
                                            <Package size={18} />
                                            Order Items
                                        </span>
                                    </h4>

                                    {selectedOrderItems.length === 0 ? (
                                        <p className="rounded-xl bg-[#F8F9F5] p-4 text-sm text-[#AAA69B]">
                                            No items found.
                                        </p>
                                    ) : (
                                        <div className="overflow-x-auto rounded-xl border border-[#EDEFE3]">
                                            <table className="w-full min-w-[550px] text-left text-sm">
                                                <thead className="bg-[#F5F6F0] text-xs text-[#766C51]">
                                                    <tr>
                                                        <th className="px-4 py-3">Product</th>
                                                        <th className="px-4 py-3">Color</th>
                                                        <th className="px-4 py-3">Qty</th>
                                                        <th className="px-4 py-3">Price</th>
                                                        <th className="px-4 py-3">Total</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {selectedOrderItems.map((item) => (
                                                        <tr
                                                            key={item.id}
                                                            className="border-t border-[#EDEFE3] text-[#766C51]"
                                                        >
                                                            <td className="px-4 py-3 font-medium">
                                                                {item.product_name}
                                                            </td>

                                                            <td className="px-4 py-3">
                                                                {item.color_name}
                                                            </td>

                                                            <td className="px-4 py-3">
                                                                {item.quantity}
                                                            </td>

                                                            <td className="px-4 py-3">
                                                                {formatCurrency(item.unit_price)}
                                                            </td>

                                                            <td className="px-4 py-3 font-medium">
                                                                {formatCurrency(item.line_total)}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* Payment and Summary */}
                                <div className="grid gap-5 sm:grid-cols-2">

                                    <div className="rounded-xl bg-[#F8F9F5] p-4">
                                        <h4 className="mb-3 font-medium text-[#766C51]">
                                            Payment Information
                                        </h4>

                                        <p className="text-xs text-[#AAA69B]">
                                            Payment Method
                                        </p>
                                        <p className="mt-1 text-sm capitalize text-[#766C51]">
                                            {selectedOrder.payment_method}
                                        </p>

                                        <p className="mt-3 text-xs text-[#AAA69B]">
                                            Payment Status
                                        </p>
                                        <p className="mt-1 text-sm capitalize text-[#766C51]">
                                            {selectedOrder.payment_status}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[#F8F9F5] p-4">
                                        <h4 className="mb-3 font-medium text-[#766C51]">
                                            Order Summary
                                        </h4>

                                        <div className="flex justify-between text-sm text-[#766C51]">
                                            <span>Subtotal</span>
                                            <span>{formatCurrency(selectedOrder.subtotal)}</span>
                                        </div>

                                        <div className="mt-2 flex justify-between text-sm text-[#766C51]">
                                            <span>Shipping</span>
                                            <span>{formatCurrency(selectedOrder.shipping_cost)}</span>
                                        </div>

                                        <div className="mt-3 flex justify-between border-t border-[#EDEFE3] pt-3 font-medium text-[#766C51]">
                                            <span>Total</span>
                                            <span>{formatCurrency(selectedOrder.total)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Status */}
                                <div className="rounded-xl border border-[#EDEFE3] p-4">
                                    <p className="text-xs text-[#AAA69B]">
                                        Order Status
                                    </p>

                                    <div className="mt-2 flex flex-wrap items-center gap-3">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(selectedOrder.order_status)}`}
                                        >
                                            {selectedOrder.order_status}
                                        </span>

                                        <span className="text-xs text-[#AAA69B]">
                                            {formatDate(selectedOrder.created_at)}
                                        </span>
                                    </div>
                                </div>

                            </div>
                        )}
                    </div>
                </div>
            )}

        </section>
    );
}

export default Orders;