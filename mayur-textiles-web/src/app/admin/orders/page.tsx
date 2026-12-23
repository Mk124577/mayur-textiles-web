
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Order = {
id: string;
order_number: string;
customer_id: string;
customer_name: string | null;
shop_name: string | null;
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
product_id: string;
product_code: string;
product_name: string;
quantity: number;
unit_price: number;
line_total: number;
};

const BRAND = "#651C35";
const GOLD = "#B99A63";

const statusColors: Record<string, string> = {
pending: "bg-amber-100 text-amber-800",
approved: "bg-blue-100 text-blue-800",
rejected: "bg-red-100 text-red-800",
dispatched: "bg-purple-100 text-purple-800",
delivered: "bg-green-100 text-green-800",
};

const formatMoney = (value: number | null | undefined) =>
"₹" + Number(value || 0).toLocaleString("en-IN");

const formatStatus = (status: string) =>
status.charAt(0).toUpperCase() + status.slice(1);

export default function AdminOrdersPage() {
const [orders, setOrders] = useState<Order[]>([]);
const [items, setItems] = useState<OrderItem[]>([]);
const [loading, setLoading] = useState(true);
const [updatingId, setUpdatingId] = useState<string | null>(null);
const [error, setError] = useState("");
const [message, setMessage] = useState("");
const [search, setSearch] = useState("");
const [filter, setFilter] = useState("all");

const loadOrders = useCallback(async () => {
setLoading(true);
setError("");
setMessage("");

const { data: orderData, error: orderError } = await supabase
.from("orders")
.select("*")
.order("created_at", { ascending: false });

if (orderError) {
setError("Unable to load orders: " + orderError.message);
setLoading(false);
return;
}

const loadedOrders = (orderData || []) as Order[];
setOrders(loadedOrders);

if (loadedOrders.length === 0) {
setItems([]);
setLoading(false);
return;
}

const orderIds = loadedOrders.map((order) => order.id);

const { data: itemData, error: itemError } = await supabase
.from("order_items")
.select("*")
.in("order_id", orderIds);

if (itemError) {
setError("Unable to load order items: " + itemError.message);
setItems([]);
} else {
setItems((itemData || []) as OrderItem[]);
}

setLoading(false);
}, []);

useEffect(() => {
loadOrders();
}, [loadOrders]);

const updateStatus = async (
orderId: string,
newStatus: string
) => {
const order = orders.find((item) => item.id === orderId);

if (!order) {
setError("Order not found.");
return;
}

if (updatingId) return;

const confirmation =
newStatus === "approved"
? "Approve this order and deduct stock from inventory?"
: newStatus === "rejected"
? "Are you sure you want to reject this order?"
: newStatus === "dispatched"
? "Confirm that this order has been dispatched?"
: newStatus === "delivered"
? "Confirm that this order has been delivered?"
: "Update order status?";

if (!window.confirm(confirmation)) return;

setUpdatingId(orderId);
setError("");
setMessage("");

try {
if (newStatus === "approved") {
// Secure Supabase function deducts stock and approves
// the order together in a database transaction.
const { data, error: rpcError } = await supabase.rpc(
"approve_order_with_stock",
{
p_order_id: orderId,
}
);

if (rpcError) {
throw new Error(rpcError.message);
}

if (
data &&
typeof data === "object" &&
"success" in data &&
data.success === false
) {
throw new Error(
"message" in data
? String(data.message)
: "Approval failed."
);
}
} else {
// Other status changes
const { error: updateError } = await supabase
.from("orders")
.update({ status: newStatus })
.eq("id", orderId);

if (updateError) {
throw new Error(updateError.message);
}
}

setMessage(
`Order ${order.order_number || order.id} updated to ${formatStatus(
newStatus
)} successfully.`
);

// Reload from database to show confirmed status
await loadOrders();
} catch (err) {
setError(
err instanceof Error
? err.message
: "Unable to update order status."
);
} finally {
setUpdatingId(null);
}
};

const filteredOrders = useMemo(() => {
const term = search.toLowerCase().trim();

return orders.filter((order) => {
const matchesStatus =
filter === "all" || order.status === filter;

const matchesSearch =
!term ||
(order.order_number || "").toLowerCase().includes(term) ||
(order.customer_name || "").toLowerCase().includes(term) ||
(order.shop_name || "").toLowerCase().includes(term) ||
order.id.toLowerCase().includes(term);

return matchesStatus && matchesSearch;
});
}, [orders, search, filter]);

const counts = useMemo(() => {
return {
total: orders.length,
pending: orders.filter((o) => o.status === "pending").length,
approved: orders.filter((o) => o.status === "approved").length,
dispatched: orders.filter((o) => o.status === "dispatched").length,
delivered: orders.filter((o) => o.status === "delivered").length,
rejected: orders.filter((o) => o.status === "rejected").length,
};
}, [orders]);

return (
<main className="min-h-screen bg-[#F7F1E7] text-slate-800">
<div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">

{/* Header */}
<header className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#651C35] via-[#491427] to-[#260C17] p-6 text-white shadow-xl sm:p-10">
<div className="flex flex-wrap items-center justify-between gap-5">
<div>
<p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B99A63]">
MAYUR TEXTILES
</p>

<h1 className="mt-3 text-3xl font-bold sm:text-5xl">
Order Management
</h1>

<p className="mt-3 text-sm text-white/70 sm:text-base">
Manage customer orders, inventory approval and delivery.
</p>
</div>

<button
onClick={loadOrders}
disabled={loading}
className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 font-semibold transition hover:bg-white/20 disabled:opacity-50"
>
{loading ? "Refreshing..." : "Refresh Orders"}
</button>
</div>
</header>

{/* Statistics */}
<section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
{[
["Total Orders", counts.total, "text-slate-800"],
["Pending", counts.pending, "text-amber-700"],
["Approved", counts.approved, "text-blue-700"],
["Dispatched", counts.dispatched, "text-purple-700"],
["Delivered", counts.delivered, "text-green-700"],
["Rejected", counts.rejected, "text-red-700"],
].map(([label, value, color]) => (
<div
key={String(label)}
className="rounded-2xl border border-white bg-white p-4 shadow-sm"
>
<p className="text-xs text-slate-500">{label}</p>
<p className={`mt-2 text-2xl font-bold ${color}`}>
{value}
</p>
</div>
))}
</section>

{/* Messages */}
{message && (
<div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 font-medium text-green-800">
{message}
</div>
)}

{error && (
<div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
<p className="font-bold text-red-800">
Order Update Error
</p>
<p className="mt-2 break-words text-sm text-red-700">
{error}
</p>
</div>
)}

{/* Search and filters */}
<section className="mt-6 rounded-3xl border border-white bg-white p-5 shadow-sm sm:p-7">
<h2 className="text-xl font-bold text-[#651C35]">
Find Orders
</h2>

<input
type="search"
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder="Search order number, customer or shop..."
className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#651C35] focus:bg-white"
/>

<div className="mt-4 flex flex-wrap gap-2">
{[
"all",
"pending",
"approved",
"rejected",
"dispatched",
"delivered",
].map((status) => (
<button
key={status}
onClick={() => setFilter(status)}
className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
filter === status
? "bg-[#651C35] text-white"
: "bg-slate-100 text-slate-600 hover:bg-slate-200"
}`}
>
{status === "all" ? "All Orders" : formatStatus(status)}
</button>
))}
</div>

<p className="mt-4 text-sm text-slate-500">
Showing {filteredOrders.length} of {orders.length} orders
</p>
</section>

{/* Orders */}
<section className="mt-8">
{loading ? (
<div className="rounded-3xl bg-white py-20 text-center shadow-sm">
<p className="text-lg font-semibold text-[#651C35]">
Loading orders...
</p>
</div>
) : filteredOrders.length === 0 ? (
<div className="rounded-3xl bg-white px-5 py-16 text-center shadow-sm">
<div className="text-5xl">📦</div>
<h2 className="mt-4 text-xl font-bold text-[#651C35]">
No Orders Found
</h2>
<p className="mt-2 text-sm text-slate-500">
Try another search or status filter.
</p>
</div>
) : (
<div className="space-y-6">
{filteredOrders.map((order) => {
const orderItems = items.filter(
(item) => item.order_id === order.id
);

return (
<article
key={order.id}
className="overflow-hidden rounded-3xl border border-white bg-white shadow-sm"
>
{/* Order heading */}
<div className="border-b border-slate-100 p-5 sm:p-7">
<div className="flex flex-wrap items-start justify-between gap-4">
<div>
<p className="text-xs font-bold uppercase tracking-widest text-[#B99A63]">
ORDER
</p>

<h2 className="mt-2 break-all text-xl font-bold text-[#651C35] sm:text-2xl">
#{order.order_number || order.id}
</h2>

<p className="mt-2 text-sm text-slate-500">
{new Date(order.created_at).toLocaleString("en-IN")}
</p>
</div>

<span
className={`rounded-full px-4 py-2 text-sm font-bold ${
statusColors[order.status] ||
"bg-slate-100 text-slate-700"
}`}
>
{formatStatus(order.status)}
</span>
</div>

<div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
<div>
<p className="text-xs text-slate-500">Customer</p>
<p className="mt-1 font-semibold">
{order.customer_name || "Customer"}
</p>
</div>

<div>
<p className="text-xs text-slate-500">Shop</p>
<p className="mt-1 font-semibold">
{order.shop_name || "N/A"}
</p>
</div>

<div>
<p className="text-xs text-slate-500">Total Pieces</p>
<p className="mt-1 font-semibold">
{order.total_pieces}
</p>
</div>

<div>
<p className="text-xs text-slate-500">Order Amount</p>
<p className="mt-1 text-lg font-bold text-[#651C35]">
{formatMoney(order.total_amount)}
</p>
</div>
</div>
</div>

{/* Product details */}
<div className="p-5 sm:p-7">
<h3 className="font-bold text-slate-800">
Ordered Products
</h3>

<div className="mt-4 overflow-x-auto rounded-xl border border-slate-100">
<table className="w-full min-w-[600px] text-left text-sm">
<thead className="bg-[#F7F1E7]">
<tr>
<th className="p-3">Product</th>
<th className="p-3">Code</th>
<th className="p-3">Quantity</th>
<th className="p-3">Unit Price</th>
<th className="p-3">Total</th>
</tr>
</thead>

<tbody>
{orderItems.map((item) => (
<tr key={item.id} className="border-t">
<td className="p-3 font-medium">
{item.product_name}
</td>
<td className="p-3 text-slate-500">
{item.product_code}
</td>
<td className="p-3 font-semibold">
{item.quantity}
</td>
<td className="p-3">
{formatMoney(item.unit_price)}
</td>
<td className="p-3 font-semibold">
{formatMoney(item.line_total)}
</td>
</tr>
))}
</tbody>
</table>
</div>

{/* Payment */}
<div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
<div>
<p className="text-xs text-slate-500">
Payment Method
</p>
<p className="mt-1 font-semibold">
{order.payment_method || "N/A"}
</p>
</div>

<div>
<p className="text-xs text-slate-500">
Payment Status
</p>
<p className="mt-1 font-semibold">
{order.payment_status || "N/A"}
</p>
</div>
</div>

{/* Status actions */}
<div className="mt-6 border-t border-slate-100 pt-5">
<p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">
Order Actions
</p>

<div className="flex flex-wrap gap-3">
{order.status === "pending" && (
<>
<button
disabled={updatingId === order.id}
onClick={() =>
updateStatus(order.id, "approved")
}
className="rounded-xl bg-green-600 px-5 py-3 font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
>
{updatingId === order.id
? "Updating..."
: "Approve & Deduct Stock"}
</button>

<button
disabled={updatingId === order.id}
onClick={() =>
updateStatus(order.id, "rejected")
}
className="rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
>
Reject Order
</button>
</>
)}

{order.status === "approved" && (
<button
disabled={updatingId === order.id}
onClick={() =>
updateStatus(order.id, "dispatched")
}
className="rounded-xl bg-purple-600 px-5 py-3 font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
>
Mark Dispatched
</button>
)}

{order.status === "dispatched" && (
<button
disabled={updatingId === order.id}
onClick={() =>
updateStatus(order.id, "delivered")
}
className="rounded-xl bg-green-600 px-5 py-3 font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
>
Mark Delivered
</button>
)}

{order.status === "delivered" && (
<p className="rounded-xl bg-green-100 px-5 py-3 font-bold text-green-800">
✓ Order Delivered
</p>
)}

{order.status === "rejected" && (
<p className="rounded-xl bg-red-100 px-5 py-3 font-bold text-red-800">
Order Rejected
</p>
)}
</div>

{updatingId === order.id && (
<p className="mt-3 text-sm text-slate-500">
Please wait while the order is updated...
</p>
)}
</div>
</div>
</article>
);
})}
</div>
)}
</section>

<footer className="mt-10 text-center text-xs text-slate-400">
MAYUR TEXTILES · Wholesale Order Management
</footer>
</div>
</main>
);
}

