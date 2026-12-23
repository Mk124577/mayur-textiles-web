
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Notification = {
id: string;
customer_id: string;
order_id: string;
title: string;
message: string;
is_read: boolean;
created_at: string;
};

export default function NotificationsPage() {
const router = useRouter();

const [user, setUser] = useState<any>(null);
const [notifications, setNotifications] = useState<Notification[]>([]);
const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);
const [message, setMessage] = useState("");

useEffect(() => {
initialize();
}, []);

async function initialize() {
setLoading(true);

const { data } = await supabase.auth.getUser();

setUser(data.user);

if (data.user) {
await loadNotifications();
}

setLoading(false);
}

async function loadNotifications() {
setRefreshing(true);
setMessage("");

const { data: userData } = await supabase.auth.getUser();

if (!userData.user) {
setUser(null);
setNotifications([]);
setRefreshing(false);
return;
}

setUser(userData.user);

const { data, error } = await supabase
.from("notifications")
.select("*")
.order("created_at", { ascending: false });

if (error) {
setMessage("Could not load notifications: " + error.message);
setRefreshing(false);
return;
}

setNotifications((data || []) as Notification[]);
setRefreshing(false);
}

async function markAsRead(notificationId: string) {
const { error } = await supabase
.from("notifications")
.update({ is_read: true })
.eq("id", notificationId);

if (error) {
setMessage("Could not mark as read: " + error.message);
return;
}

setNotifications((previous) =>
previous.map((notification) =>
notification.id === notificationId
? { ...notification, is_read: true }
: notification
)
);
}

async function markAllAsRead() {
const unreadIds = notifications
.filter((notification) => !notification.is_read)
.map((notification) => notification.id);

if (unreadIds.length === 0) return;

const { error } = await supabase
.from("notifications")
.update({ is_read: true })
.in("id", unreadIds);

if (error) {
setMessage("Could not mark notifications as read: " + error.message);
return;
}

setNotifications((previous) =>
previous.map((notification) => ({
...notification,
is_read: true,
}))
);
}

async function signOut() {
await supabase.auth.signOut();
setUser(null);
setNotifications([]);
router.refresh();
}

function formatDate(date: string) {
return new Date(date).toLocaleString("en-IN", {
day: "2-digit",
month: "short",
year: "numeric",
hour: "2-digit",
minute: "2-digit",
});
}

const unreadCount = notifications.filter(
(notification) => !notification.is_read
).length;

if (loading) {
return (
<main className="min-h-screen flex items-center justify-center bg-[#F7F1E7] text-[#651C35]">
<div className="text-center">
<h1 className="text-3xl font-bold">MAYUR TEXTILES</h1>
<p className="mt-3">Loading notifications...</p>
</div>
</main>
);
}

return (
<main className="min-h-screen bg-[#F7F1E7] text-[#25272B]">
<header className="bg-[#651C35] text-white p-6">
<div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-4">
<div>
<p className="text-[#B99A63] text-xs font-bold tracking-widest">
MAYUR TEXTILES
</p>

<h1 className="text-3xl font-bold mt-2">
Notifications
</h1>

<p className="text-sm text-[#F7F1E7] mt-2">
Stay updated about your wholesale orders.
</p>
</div>

<button
onClick={() => router.push("/")}
className="border border-white px-5 py-3 rounded-lg hover:bg-white/10"
>
Back to Shop
</button>
</div>
</header>

<div className="max-w-5xl mx-auto p-4 md:p-8">

{!user ? (
<div className="bg-white rounded-2xl shadow-sm border border-[#E8DCCB] p-8 md:p-12 text-center">
<div className="text-5xl mb-5">🔔</div>

<h2 className="text-2xl md:text-3xl font-bold text-[#651C35]">
Login to View Notifications
</h2>

<p className="text-gray-600 mt-4 max-w-xl mx-auto">
Sign in to your Mayur Textiles customer account
to view order updates, dispatch information,
and delivery status.
</p>

<div className="flex flex-wrap justify-center gap-3 mt-8">
<button
onClick={() => router.push("/login")}
className="bg-[#651C35] text-white px-8 py-3 rounded-lg font-bold hover:opacity-90"
>
Customer Login / Register
</button>

<button
onClick={() => router.push("/")}
className="border border-[#651C35] text-[#651C35] px-8 py-3 rounded-lg font-bold"
>
Browse Products
</button>
</div>
</div>
) : (
<>
<div className="bg-white rounded-xl p-5 shadow-sm mb-6 flex flex-wrap justify-between items-center gap-4">
<div>
<h2 className="text-xl font-bold text-[#651C35]">
Your Notifications
</h2>

<p className="text-gray-500 mt-1">
{unreadCount} unread notification(s)
</p>

<p className="text-sm text-gray-500 mt-1">
Signed in as {user.email}
</p>
</div>

<div className="flex flex-wrap gap-2">
<button
onClick={loadNotifications}
disabled={refreshing}
className="border border-[#651C35] text-[#651C35] px-4 py-2 rounded-lg disabled:opacity-50"
>
{refreshing ? "Refreshing..." : "Refresh"}
</button>

<button
onClick={markAllAsRead}
disabled={unreadCount === 0}
className="bg-[#651C35] text-white px-4 py-2 rounded-lg disabled:opacity-50"
>
Mark All Read
</button>

<button
onClick={signOut}
className="border border-red-300 text-red-600 px-4 py-2 rounded-lg"
>
Sign Out
</button>
</div>
</div>

{message && (
<div className="bg-white border border-red-200 text-red-700 p-4 rounded-lg mb-5">
{message}
</div>
)}

{notifications.length === 0 ? (
<div className="bg-white rounded-xl p-10 text-center shadow-sm">
<div className="text-5xl mb-4">🔔</div>

<h2 className="text-2xl font-bold text-[#651C35]">
No Notifications Yet
</h2>

<p className="text-gray-500 mt-3">
Your order updates will appear here.
</p>

<button
onClick={() => router.push("/my-orders")}
className="mt-6 bg-[#651C35] text-white px-6 py-3 rounded-lg font-semibold"
>
View My Orders
</button>
</div>
) : (
<div className="space-y-4">
{notifications.map((notification) => (
<div
key={notification.id}
className={`bg-white rounded-xl p-5 shadow-sm border ${
notification.is_read
? "border-gray-200"
: "border-[#B99A63]"
}`}
>
<div className="flex justify-between items-start gap-4">
<div className="flex-1">
<div className="flex items-center gap-2 flex-wrap">
<h3 className="font-bold text-lg text-[#651C35]">
{notification.title}
</h3>

{!notification.is_read && (
<span className="bg-[#651C35] text-white text-xs px-2 py-1 rounded-full">
NEW
</span>
)}
</div>

<p className="text-gray-700 mt-2">
{notification.message}
</p>

<p className="text-xs text-gray-500 mt-3">
{formatDate(notification.created_at)}
</p>

<div className="flex gap-3 flex-wrap mt-4">
<button
onClick={() => router.push("/my-orders")}
className="bg-[#651C35] text-white px-4 py-2 rounded-lg text-sm font-semibold"
>
View My Orders
</button>

{!notification.is_read && (
<button
onClick={() => markAsRead(notification.id)}
className="border border-[#B99A63] text-[#651C35] px-4 py-2 rounded-lg text-sm font-semibold"
>
Mark as Read
</button>
)}
</div>
</div>
</div>
</div>
))}
</div>
)}
</>
)}

<div className="text-center mt-8">
<button
onClick={() => router.push("/")}
className="text-[#651C35] underline font-semibold"
>
Back to Shop
</button>
</div>
</div>
</main>
);
}

