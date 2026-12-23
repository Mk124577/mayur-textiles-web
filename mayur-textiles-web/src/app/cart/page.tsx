"use client";

import { useEffect, useState } from "react";

type CartItem = {
id: string;
product_code: string;
product_name: string;
image: string;
quantity: number;
};

export default function CartPage() {
const [items, setItems] = useState<CartItem[]>([]);
const [loaded, setLoaded] = useState(false);

useEffect(() => {
try {
const saved = localStorage.getItem("mayur-cart");
if (saved) {
const parsed = JSON.parse(saved);
if (Array.isArray(parsed)) setItems(parsed);
}
} catch {
localStorage.removeItem("mayur-cart");
}
setLoaded(true);
}, []);

function saveCart(updated: CartItem[]) {
setItems(updated);
localStorage.setItem("mayur-cart", JSON.stringify(updated));
}

function changeQuantity(id: string, amount: number) {
const updated = items.map((item) =>
item.id === id
? { ...item, quantity: Math.max(6, item.quantity + amount) }
: item
);
saveCart(updated);
}

function removeProduct(id: string) {
saveCart(items.filter((item) => item.id !== id));
}

const totalPieces = items.reduce(
(total, item) => total + item.quantity,
0
);

if (!loaded) {
return <main style={{ padding: 40 }}>Loading your cart...</main>;
}

return (
<main style={{
minHeight: "100vh",
background: "#faf7f2",
color: "#30201f",
fontFamily: "Arial, sans-serif"
}}>
<header style={{
background: "#641f32",
color: "white",
padding: "25px 15px",
textAlign: "center"
}}>
<h1 style={{ margin: 0, letterSpacing: 2 }}>
MAYUR TEXTILES
</h1>
<p>Premium Girls Wear Wholesale</p>
</header>

<section style={{
maxWidth: 1000,
margin: "auto",
padding: "30px 18px"
}}>
<a href="/" style={{
color: "#641f32",
textDecoration: "none",
fontWeight: "bold"
}}>
← Continue Shopping
</a>

<h1 style={{ marginTop: 25 }}>My Shopping Cart</h1>
<p style={{ color: "#766b66" }}>
Review your selected wholesale designs.
</p>

{items.length === 0 ? (
<div style={{
background: "white",
padding: 35,
borderRadius: 12,
textAlign: "center",
marginTop: 25
}}>
<h2>Your cart is empty</h2>
<p>Add some beautiful designs to get started.</p>
<a href="/" style={{
display: "inline-block",
background: "#641f32",
color: "white",
padding: "13px 25px",
borderRadius: 7,
textDecoration: "none",
marginTop: 15
}}>
Explore Collection
</a>
</div>
) : (
<>
{items.map((item) => (
<article key={item.id} style={{
display: "flex",
alignItems: "center",
gap: 18,
flexWrap: "wrap",
background: "white",
padding: 18,
borderRadius: 12,
marginTop: 18,
border: "1px solid #eee2dc"
}}>
{item.image ? (
<img
src={item.image}
alt={item.product_name}
style={{
width: 115,
height: 130,
objectFit: "cover",
borderRadius: 9
}}
/>
) : (
<div style={{
width: 115,
height: 130,
background: "#eee5df",
display: "grid",
placeItems: "center"
}}>
No Image
</div>
)}

<div style={{ flex: 1, minWidth: 170 }}>
<p style={{
color: "#9b6a52",
fontWeight: "bold",
fontSize: 13
}}>
{item.product_code}
</p>

<h3 style={{ margin: "5px 0" }}>
{item.product_name}
</h3>

<p>Quantity: {item.quantity} pieces</p>

<div style={{
display: "flex",
alignItems: "center",
gap: 10,
flexWrap: "wrap"
}}>
<button
onClick={() => changeQuantity(item.id, -6)}
disabled={item.quantity <= 6}
style={{ padding: "8px 15px", cursor: "pointer" }}
>
−
</button>

<strong>{item.quantity}</strong>

<button
onClick={() => changeQuantity(item.id, 6)}
style={{ padding: "8px 15px", cursor: "pointer" }}
>
+
</button>

<button
onClick={() => removeProduct(item.id)}
style={{
border: 0,
background: "transparent",
color: "#a00000",
cursor: "pointer",
marginLeft: 8
}}
>
Remove
</button>
</div>
</div>
</article>
))}

<div style={{
background: "white",
padding: 22,
borderRadius: 12,
marginTop: 25
}}>
<h2>Order Summary</h2>
<p>Total designs: {items.length}</p>
<h3 style={{ color: "#641f32" }}>
Total pieces: {totalPieces}
</h3>
<p style={{ color: "#766b66", fontSize: 13 }}>
Wholesale orders are accepted in multiples of 6 pieces.
<button
onClick={() => window.location.href = "/checkout"}
style={{
background: "#641f32",
color: "white",
padding: "15px 30px",
border: 0,
borderRadius: 8,
fontWeight: "bold",
cursor: "pointer",
marginTop: 20
}}
>
PROCEED TO CHECKOUT →
</button>
</p>
</div>
</>
)}
</section>
</main>
);
}

