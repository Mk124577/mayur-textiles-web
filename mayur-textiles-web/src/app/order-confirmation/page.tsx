"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function OrderConfirmationPage() {
const router = useRouter();
const [order, setOrder] = useState<any>(null);

useEffect(() => {
try {
const saved = localStorage.getItem("mayur-pending-order");

if (saved) {
setOrder(JSON.parse(saved));
}
} catch {
setOrder(null);
}
}, []);

if (!order) {
return (
<main style={{
padding: 40,
textAlign: "center",
background: "#faf7f2",
minHeight: "100vh"
}}>
<h1>No order found</h1>
<button onClick={() => router.push("/")}>
Continue Shopping
</button>
</main>
);
}

return (
<main style={{
minHeight: "100vh",
background: "#faf7f2",
padding: 25,
fontFamily: "Arial, sans-serif",
color: "#30201f"
}}>
<div style={{
maxWidth: 650,
margin: "50px auto",
background: "white",
padding: 30,
borderRadius: 15,
textAlign: "center"
}}>
<div style={{
fontSize: 55,
color: "green"
}}>
✓
</div>

<h1 style={{ color: "#641f32" }}>
Thank You!
</h1>

<h2>Order Request Received</h2>

<p>
Thank you for choosing Mayur Textiles.
</p>

<p>
Your wholesale order request has been saved
in this browser and is awaiting confirmation.
</p>

<hr />

<h3>Order Summary</h3>

<p>Customer: {order.customerName}</p>

<p>Business: {order.shopName}</p>

<p>Mobile: {order.mobile}</p>

<p>Total Designs: {order.items.length}</p>

<p>Total Pieces: {order.totalPieces}</p>

<h3>Delivery Address</h3>

<p>
{order.address}, {order.city}, {order.state}
{" "}- {order.pincode}
</p>

<p style={{
color: "#766b66",
fontSize: 13
}}>
We will confirm availability and wholesale pricing
before processing your order.
</p>

<button
onClick={() => router.push("/")}
style={{
background: "#641f32",
color: "white",
padding: "15px 25px",
border: 0,
borderRadius: 8,
marginTop: 20,
cursor: "pointer",
fontWeight: "bold"
}}
>
CONTINUE SHOPPING
</button>
</div>
</main>
);
}