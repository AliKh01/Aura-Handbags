import { supabase } from "../lib/supabase";

// Get dashboard statistics
export async function getDashboardStats() {
    const [
        deliveredResult,
        ordersResult,
        pendingResult,
        productsResult,
    ] = await Promise.all([
        // Delivered orders with their items
        supabase
            .from("orders")
            .select(`
                total,
                order_items (
                    quantity,
                    unit_price,
                    unit_cost
                )
            `)
            .eq("order_status", "delivered"),

        // Total orders count
        supabase
            .from("orders")
            .select("id", { count: "exact", head: true }),

        // Pending orders count
        supabase
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("order_status", "pending"),

        // Active products count
        supabase
            .from("products")
            .select("id", { count: "exact", head: true })
            .eq("is_active", true),
    ]);

    if (deliveredResult.error) throw deliveredResult.error;
    if (ordersResult.error) throw ordersResult.error;
    if (pendingResult.error) throw pendingResult.error;
    if (productsResult.error) throw productsResult.error;

    const deliveredOrders = deliveredResult.data || [];

    const totalSales = deliveredOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
    );

    const totalProfit = deliveredOrders.reduce((sum, order) => {
        const orderProfit = (order.order_items || []).reduce(
            (itemSum, item) =>
                itemSum +
                (Number(item.unit_price) - Number(item.unit_cost)) *
                Number(item.quantity),
            0
        );

        return sum + orderProfit;
    }, 0);

    return {
        totalSales,
        totalProfit,
        totalOrders: ordersResult.count || 0,
        totalProducts: productsResult.count || 0,
        pendingOrders: pendingResult.count || 0,
    };
}
// Get the latest 5 orders for admin dashboard
export async function getAdminOrders() {
    const { data, error } = await supabase
        .from("orders")
        .select(`
            id,
            order_number,
            customer_name,
            total,
            order_status,
            created_at
        `)
        .order("created_at", { ascending: false })
        .limit(5);

    if (error) throw error;

    return data || [];
}
export async function getSalesOverview() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
        .from("orders")
        .select("total, created_at")
        .eq("order_status", "delivered")
        .gte("created_at", startDate.toISOString())
        .order("created_at", { ascending: true });

    if (error) throw error;

    const dailySales = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const dayName = new Intl.DateTimeFormat("en-US", {
            weekday: "short",
        }).format(date);

        dailySales.push({
            date: dateKey,
            day: dayName,
            sales: 0,
        });
    }

    (data || []).forEach((order) => {
        const orderDate = new Date(order.created_at);

        const dateKey = [
            orderDate.getFullYear(),
            String(orderDate.getMonth() + 1).padStart(2, "0"),
            String(orderDate.getDate()).padStart(2, "0"),
        ].join("-");

        const day = dailySales.find(
            (item) => item.date === dateKey
        );

        if (day) {
            day.sales += Number(order.total || 0);
        }
    });

    return dailySales;
}
// Get all orders for orders management page
export async function getAllAdminOrders() {
    const { data, error } = await supabase
        .from("orders")
        .select(`
            id,
            order_number,
            customer_name,
            phone,
            city,
            total,
            payment_method,
            payment_status,
            order_status,
            created_at
        `)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}
// Get order details and its items
export async function getOrderDetails(orderId) {
    const [orderResult, itemsResult] = await Promise.all([
        supabase
            .from("orders")
            .select("*")
            .eq("id", orderId)
            .single(),

        supabase
            .from("order_items")
            .select(`
                id,
                product_id,
                variant_id,
                product_name,
                color_name,
                quantity,
                unit_price,
                unit_cost,
                line_total
            `)
            .eq("order_id", orderId)
            .order("id", { ascending: true }),
    ]);

    if (orderResult.error) throw orderResult.error;
    if (itemsResult.error) throw itemsResult.error;

    return {
        order: orderResult.data,
        items: itemsResult.data || [],
    };
}

// Update order status
export async function updateOrderStatus(orderId, status) {
    const { data, error } = await supabase
        .from("orders")
        .update({
            order_status: status,
            updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .select()
        .single();

    if (error) throw error;

    return data;
}