import { supabase } from "../lib/supabase";

const defaultStoreSettings = {
  store_name: "AURA Handbags",
  owner_name: "",
  contact_email: "",
  phone: "",
  whatsapp: "",
  instagram_url: "https://www.instagram.com/aura.handbags/",
  facebook_url: "",
  city: "Beirut",
  country: "Lebanon",
  store_description: "",
};

export async function getAdminCustomers() {
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, city, area, total, order_status, payment_status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const customersByPhone = new Map();

  (data || []).forEach((order) => {
    const phoneKey = (order.phone || "").replace(/\s+/g, "").toLowerCase();
    const key = phoneKey || ("order-" + order.id);

    if (!customersByPhone.has(key)) {
      customersByPhone.set(key, {
        id: key,
        customer_name: order.customer_name,
        phone: order.phone,
        city: order.city,
        area: order.area,
        totalOrders: 0,
        deliveredOrders: 0,
        totalSpent: 0,
        lastOrderAt: order.created_at,
        orders: [],
      });
    }

    const customer = customersByPhone.get(key);
    customer.totalOrders += 1;
    customer.orders.push(order);

    if (order.order_status === "delivered") {
      customer.deliveredOrders += 1;
      customer.totalSpent += Number(order.total || 0);
    }

    if (!customer.city && order.city) customer.city = order.city;
    if (!customer.area && order.area) customer.area = order.area;
  });

  return Array.from(customersByPhone.values()).sort(
    (a, b) => new Date(b.lastOrderAt) - new Date(a.lastOrderAt)
  );
}

export async function getStoreSettings() {
  const { data, error } = await supabase
    .from("store_settings")
    .select("settings, updated_at")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return {
    ...defaultStoreSettings,
    ...(data?.settings || {}),
    updated_at: data?.updated_at,
  };
}

export async function updateStoreSettings(settings) {
  const { data, error } = await supabase
    .from("store_settings")
    .update({
      settings,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("settings, updated_at")
    .single();

  if (error) throw error;

  return {
    ...defaultStoreSettings,
    ...(data?.settings || {}),
    updated_at: data?.updated_at,
  };
}
