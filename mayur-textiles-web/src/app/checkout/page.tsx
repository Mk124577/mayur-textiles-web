
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type CartItem = {
id: string;
product_code: string;
product_name: string;
image: string;
quantity: number;
};

type PaymentMethod = "credit" | "cod" | "bank_transfer";

export default function CheckoutPage() {
const router = useRouter();

const [items, setItems] = useState<CartItem[]>([]);
const [loading, setLoading] = useState(true);
const [submitting, setSubmitting] = useState(false);
const [message, setMessage] = useState("");

const [customerName, setCustomerName] = useState("");
const [shopName, setShopName] = useState("");
const [mobile, setMobile] = useState("");
const [address, setAddress] = useState("");
const [city, setCity] = useState("");
const [state, setState] = useState("");
const [pincode, setPincode] = useState("");

const [paymentMethod, setPaymentMethod] =
useState<PaymentMethod>("cod");

useEffect(() => {
async function loadCheckout() {
try {
const { data } = await supabase.auth.getUser();

if (!data.user) {
router.replace("/login");
return;
}

const saved = localStorage.getItem("mayur-cart");

if (saved) {
const parsed = JSON.parse(saved);
if (Array.isArray(parsed)) setItems(parsed);
}
} catch {
setMessage("Could not load your checkout.");
} finally {
setLoading(false);
}
}

loadCheckout();
}, [router]);

const totalPieces = items.reduce(
(total, item) => total + item.quantity,
0
);

async function submitOrder(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();
setMessage("");

if (items.length === 0) {
setMessage("Your cart is empty.");
return;
}

if (!/^[6-9]\d{9}$/.test(mobile)) {
setMessage("Enter a valid 10-digit Indian mobile number.");
return;
}

if (!/^\d{6}$/.test(pincode)) {
setMessage("Enter a valid 6-digit PIN code.");
return;
}

setSubmitting(true);

try {
const { data: sessionData, error: sessionError } =
await supabase.auth.getSession();

const token = sessionData.session?.access_token;

if (sessionError || !token) {
setMessage("Your session has expired. Please log in again.");
setSubmitting(false);
return;
}

const response = await fetch("/api/orders", {
method: "POST",
headers: {
"Content-Type": "application/json",
Authorization: `Bearer ${token}`,
},
body: JSON.stringify({
customerName,
shopName,
mobile,
address,
city,
state,
pincode,
paymentMethod,
items: items.map((item) => ({
id: item.id,
quantity: item.quantity,
})),
}),
});

const result = await response.json();

if (!response.ok || !result.success) {
setMessage(result.message || "Unable to place your order.");
setSubmitting(false);
return;
}

const confirmation = {
customerName,
shopName,
mobile,
address,
city,
state,
pincode,
items,
totalPieces,
totalAmount: result.order.totalAmount,
orderNumber: result.order.orderNumber,
orderId: result.order.id,
orderDate: result.order.createdAt,
paymentMethod: result.order.paymentMethod,
paymentStatus: result.order.paymentStatus,
};

localStorage.setItem(
"mayur-pending-order",
JSON.stringify(confirmation)
);

localStorage.removeItem("mayur-cart");

router.push("/order-confirmation");
} catch {
setMessage("Network error. Please try again.");
setSubmitting(false);
}
}

if (loading) {
return <main style={{ padding: 30 }}>Loading checkout...</main>;
}

return (
<main style={styles.page}>
<div style={styles.container}>
<h1 style={styles.brand}>MAYUR TEXTILES</h1>
<p style={styles.tagline}>Premium Wholesale Fashion</p>

<h2 style={styles.heading}>Wholesale Checkout</h2>

{items.length === 0 ? (
<div style={styles.card}>
<h3>Your cart is empty.</h3>
<button
onClick={() => router.push("/")}
style={styles.primaryButton}
>
Continue Shopping
</button>
</div>
) : (
<form onSubmit={submitOrder} style={styles.card}>
<div style={styles.summary}>
<div>
<span>Total Designs</span>
<strong>{items.length}</strong>
</div>
<div>
<span>Total Pieces</span>
<strong>{totalPieces}</strong>
</div>
</div>

<h3 style={styles.sectionHeading}>Customer Details</h3>

<label style={styles.label}>
Customer Name *
<input
required
value={customerName}
onChange={(e) => setCustomerName(e.target.value)}
style={styles.input}
placeholder="Enter customer name"
/>
</label>

<label style={styles.label}>
Shop / Business Name *
<input
required
value={shopName}
onChange={(e) => setShopName(e.target.value)}
style={styles.input}
placeholder="Enter shop name"
/>
</label>

<label style={styles.label}>
Mobile Number *
<input
required
maxLength={10}
inputMode="numeric"
value={mobile}
onChange={(e) => setMobile(e.target.value)}
style={styles.input}
placeholder="10-digit mobile number"
/>
</label>

<h3 style={styles.sectionHeading}>Delivery Address</h3>

<label style={styles.label}>
Full Address *
<textarea
required
value={address}
onChange={(e) => setAddress(e.target.value)}
style={{ ...styles.input, minHeight: 85 }}
placeholder="House number, street, area"
/>
</label>

<label style={styles.label}>
City *
<input
required
value={city}
onChange={(e) => setCity(e.target.value)}
style={styles.input}
placeholder="City"
/>
</label>

<label style={styles.label}>
State *
<input
required
value={state}
onChange={(e) => setState(e.target.value)}
style={styles.input}
placeholder="State"
/>
</label>

<label style={styles.label}>
PIN Code *
<input
required
maxLength={6}
inputMode="numeric"
value={pincode}
onChange={(e) => setPincode(e.target.value)}
style={styles.input}
placeholder="6-digit PIN code"
/>
</label>

<h3 style={styles.sectionHeading}>Select Payment Method</h3>

<div style={styles.paymentList}>
<label
style={{
...styles.paymentOption,
borderColor:
paymentMethod === "credit" ? "#651C35" : "#E5DDD4",
background:
paymentMethod === "credit" ? "#F9F1F3" : "white",
}}
>
<input
type="radio"
name="payment"
value="credit"
checked={paymentMethod === "credit"}
onChange={() => setPaymentMethod("credit")}
/>
<span>
<strong>Admin-approved Credit</strong>
<small>
Only customers with an active approved credit facility.
</small>
</span>
</label>

<label
style={{
...styles.paymentOption,
borderColor:
paymentMethod === "cod" ? "#651C35" : "#E5DDD4",
background:
paymentMethod === "cod" ? "#F9F1F3" : "white",
}}
>
<input
type="radio"
name="payment"
value="cod"
checked={paymentMethod === "cod"}
onChange={() => setPaymentMethod("cod")}
/>
<span>
<strong>Cash on Delivery (COD)</strong>
<small>Pay when your wholesale order is delivered.</small>
</span>
</label>

<label
style={{
...styles.paymentOption,
borderColor:
paymentMethod === "bank_transfer"
? "#651C35"
: "#E5DDD4",
background:
paymentMethod === "bank_transfer"
? "#F9F1F3"
: "white",
}}
>
<input
type="radio"
name="payment"
value="bank_transfer"
checked={paymentMethod === "bank_transfer"}
onChange={() => setPaymentMethod("bank_transfer")}
/>
<span>
<strong>Online Bank Transfer</strong>
<small>
Transfer to the Mayur Textiles bank account. Payment
verification will be required.
</small>
</span>
</label>
</div>

{paymentMethod === "credit" && (
<p style={styles.info}>
Credit orders are accepted only if your credit is approved,
active and sufficient for this order.
</p>
)}

{paymentMethod === "bank_transfer" && (
<p style={styles.info}>
Bank account details and payment confirmation will be
provided separately. Your order will await payment
verification.
</p>
)}

<div style={styles.orderSummary}>
<h3>Order Summary</h3>
<p>Designs: {items.length}</p>
<p>Total Pieces: {totalPieces}</p>
<p>
Final amount will be calculated using your approved
wholesale prices.
</p>
</div>

{message && <p style={styles.error}>{message}</p>}

<button
type="submit"
disabled={submitting}
style={{
...styles.primaryButton,
opacity: submitting ? 0.6 : 1,
}}
>
{submitting ? "Processing Order..." : "PLACE WHOLESALE ORDER"}
</button>

<p style={styles.footer}>
Secure wholesale ordering | Mayur Textiles
</p>
</form>
)}
</div>
</main>
);
}

const styles: Record<string, React.CSSProperties> = {
page: {
minHeight: "100vh",
background: "#F7F1E7",
color: "#25272B",
padding: "25px 15px",
fontFamily: "Arial, sans-serif",
},
container: {
maxWidth: 750,
margin: "auto",
},
brand: {
color: "#651C35",
letterSpacing: 2,
marginBottom: 4,
},
tagline: {
color: "#8B756B",
marginTop: 0,
},
heading: {
color: "#651C35",
marginTop: 25,
},
card: {
background: "white",
padding: 24,
borderRadius: 14,
display: "grid",
gap: 17,
boxShadow: "0 5px 25px rgba(0,0,0,0.05)",
},
summary: {
display: "flex",
justifyContent: "space-between",
background: "#F7F1E7",
padding: 16,
borderRadius: 10,
gap: 10,
},
sectionHeading: {
color: "#651C35",
borderBottom: "1px solid #EDE5DC",
paddingBottom: 9,
marginBottom: 0,
},
label: {
display: "block",
fontWeight: 600,
fontSize: 14,
},
input: {
display: "block",
width: "100%",
padding: 12,
marginTop: 7,
border: "1px solid #DDD5CC",
borderRadius: 8,
fontSize: 15,
boxSizing: "border-box",
background: "white",
color: "#25272B",
},
paymentList: {
display: "grid",
gap: 12,
},
paymentOption: {
display: "flex",
alignItems: "flex-start",
gap: 12,
padding: 16,
border: "1.5px solid #E5DDD4",
borderRadius: 10,
cursor: "pointer",
},
info: {
background: "#F7F1E7",
padding: 13,
borderRadius: 8,
fontSize: 13,
lineHeight: 1.6,
margin: 0,
},
orderSummary: {
background: "#F7F1E7",
padding: 16,
borderRadius: 10,
lineHeight: 1.6,
},
error: {
color: "#B91C1C",
fontWeight: 600,
},
primaryButton: {
background: "#651C35",
color: "white",
padding: 16,
border: 0,
borderRadius: 9,
fontWeight: "bold",
cursor: "pointer",
fontSize: 15,
},
footer: {
textAlign: "center",
fontSize: 12,
color: "#8B756B",
},
};
