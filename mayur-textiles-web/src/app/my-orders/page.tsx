"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Order = {
id: string;
order_number: number;
customer_id: string;
customer_name: string;
shop_name: string;
total_pieces: number;
total_amount: number;
status: string;
payment_method: string | null;
payment_status: string | null;
created_at: string;
};

type OrderItem = {
id: string;
order_id: string;
product_code: string;
product_name: string;
quantity: number;
unit_price: number;
line_total: number;
};

export default function CustomerMyOrders() {
const router = useRouter();

const [orders, setOrders] = useState<Order[]>([]);
const [items, setItems] = useState<OrderItem[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const loadOrders = useCallback(async () => {
setLoading(true);
setError("");

try {
const {
data: { user },
error: authError,
} = await supabase.auth.getUser();

if (authError || !user) {
router.replace("/login");
return;
}

const { data: profile, error: profileError } = await supabase
.from("customer_profiles")
.select("approval_status")
.eq("id", user.id)
.single();

if (profileError) throw profileError;

if (profile?.approval_status !== "approved") {
setError("Your account is awaiting admin approval.");
return;
}

const { data: orderData, error: orderError } = await supabase
.from("orders")
.select("*")
.eq("customer_id", user.id)
.order("created_at", { ascending: false });

if (orderError) throw orderError;

const loadedOrders = (orderData || []) as Order[];
setOrders(loadedOrders);

if (loadedOrders.length === 0) {
setItems([]);
return;
}

const orderIds = loadedOrders.map((order) => order.id);

const { data: itemData, error: itemError } = await supabase
.from("order_items")
.select("*")
.in("order_id", orderIds);

if (itemError) throw itemError;

setItems((itemData || []) as OrderItem[]);
} catch (err: unknown) {
setError(
err instanceof Error ? err.message : "Unable to load your orders."
);
} finally {
setLoading(false);
}
}, [router]);

useEffect(() => {
loadOrders();
}, [loadOrders]);

const statusColor = (status: string) => {
if (status === "approved" || status === "delivered") return "#176b32";
if (status === "rejected") return "#a00000";
if (status === "dispatched") return "#175a9c";
return "#9a6800";
};

if (loading) {
return <main style={{ padding: 25 }}>Loading your orders...</main>;
}

return (
<main style={styles.main}>
<h1 style={styles.heading}>My Orders</h1>
<p style={styles.subtitle}>Track your wholesale orders.</p>

<button onClick={loadOrders} style={styles.button}>
Refresh Orders
</button>

{error && <p style={styles.error}>{error}</p>}

{!error && orders.length === 0 && (
<section style={styles.card}>
<h2>No orders yet</h2>
<p>Your placed orders will appear here.</p>
<button
onClick={() => router.push("/")}
style={styles.button}
>
Browse Products
</button>
</section>
)}

{orders.map((order) => {
const orderItems = items.filter(
(item) => item.order_id === order.id
);

return (
<section key={order.id} style={styles.card}>
<h2 style={styles.orderHeading}>
Order #{order.order_number}
</h2>

<p>
<b>Order Date:</b>{" "}
{new Date(order.created_at).toLocaleDateString("en-IN")}
</p>

<p><b>Customer:</b> {order.customer_name}</p>
<p><b>Shop:</b> {order.shop_name}</p>
<p><b>Total Pieces:</b> {order.total_pieces}</p>

<p>
<b>Total Amount:</b> ₹
{Number(order.total_amount || 0).toLocaleString("en-IN")}
</p>

<p>
<b>Order Status:</b>{" "}
<strong style={{ color: statusColor(order.status) }}>
{order.status.toUpperCase()}
</strong>
</p>

<p>
<b>Payment Method:</b>{" "}
{order.payment_method || "Not recorded"}
</p>

<p>
<b>Payment Status:</b>{" "}
{order.payment_status || "Not recorded"}
</p>

<h3>Products</h3>

{orderItems.map((item) => (
<div key={item.id} style={styles.item}>
<b>{item.product_name}</b>
<p>Product Code: {item.product_code}</p>
<p>Quantity: {item.quantity}</p>
<p>
Unit Price: ₹
{Number(item.unit_price || 0).toFixed(2)}
</p>
<p>
Line Total: ₹
{Number(item.line_total || 0).toFixed(2)}
</p>
</div>
))}
</section>
);
})}
</main>
);
}

const styles: Record<string, React.CSSProperties> = {
main: {
maxWidth: 950,
margin: "0 auto",
padding: 20,
color: "#25272B",
},
heading: {
color: "#651C35",
fontSize: 30,
fontWeight: 700,
},
subtitle: {
color: "#666",
},
card: {
background: "#fff",
border: "1px solid #ddd",
borderRadius: 12,
padding: 18,
marginTop: 20,
},
orderHeading: {
color: "#651C35",
},
item: {
borderTop: "1px solid #eee",
padding: "10px 0",
},
button: {
background: "#651C35",
color: "#fff",
padding: "11px 18px",
border: "none",
borderRadius: 7,
cursor: "pointer",
marginTop: 10,
},
error: {
background: "#fde8e8",
color: "#a00000",
padding: 12,
borderRadius: 7,
},
};

