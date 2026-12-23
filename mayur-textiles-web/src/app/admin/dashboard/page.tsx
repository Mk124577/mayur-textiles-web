"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
const router = useRouter();
const [loading, setLoading] = useState(true);
const [email, setEmail] = useState("");
const [products, setProducts] = useState(0);

useEffect(() => {
async function checkAdmin() {
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
router.replace("/admin/login");
return;
}

const { data: isAdmin, error } = await supabase.rpc("is_admin");

if (error || !isAdmin) {
await supabase.auth.signOut();
router.replace("/admin/login");
return;
}

setEmail(user.email ?? "");

const { count } = await supabase
.from("products")
.select("*", { count: "exact", head: true });

setProducts(count ?? 0);
setLoading(false);
}

checkAdmin();
}, [router]);

async function logout() {
await supabase.auth.signOut();
router.replace("/admin/login");
}

if (loading) {
return <main style={{ padding: 40 }}>Checking administrator access...</main>;
}

return (
<main style={{
minHeight: "100vh",
background: "#f7f3ed",
padding: 24,
color: "#34201f"
}}>
<header style={{
display: "flex",
justifyContent: "space-between",
alignItems: "center",
flexWrap: "wrap",
gap: 16
}}>
<div>
<h1 style={{ fontSize: 30, fontWeight: 800 }}>
MAYUR TEXTILES
</h1>
<p>Private Owner Dashboard</p>
</div>

<button onClick={logout} style={{
padding: "12px 22px",
background: "#6b1f32",
color: "white",
border: 0,
borderRadius: 8,
cursor: "pointer"
}}>
Logout
</button>
</header>

<hr style={{ margin: "25px 0" }} />

<h2 style={{ fontSize: 24, fontWeight: 700 }}>
Welcome, Owner
</h2>
<p>Logged in as: {email}</p>

<section style={{
display: "grid",
gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
gap: 18,
marginTop: 28
}}>
<article style={{
background: "white",
padding: 24,
borderRadius: 12
}}>
<p>Total Products</p>
<h2 style={{ fontSize: 36 }}>{products}</h2>
</article>

<article style={{
background: "white",
padding: 24,
borderRadius: 12
}}>
<p>Store</p>
<h2>Girls Wear</h2>
<p>Age 1–18 years</p>
</article>

<article style={{
background: "white",
padding: 24,
borderRadius: 12
}}>
<p>Wholesale Rule</p>
<h2>Minimum 6</h2>
<p>Multiples of 6</p>
</article>
</section>

<section style={{
marginTop: 28,
background: "white",
padding: 24,
borderRadius: 12
}}>
<h2 style={{ fontSize: 22, fontWeight: 700 }}>
Store Management
</h2>
<button
onClick={() => router.push("/admin/products")}
style={{
marginTop: 20,
padding: "14px 24px",
background: "#6b1f32",
color: "white",
border: 0,
borderRadius: 8,
cursor: "pointer",
fontWeight: 700
}}
>
+ ADD NEW PRODUCT
</button>
<p style={{ marginTop: 10 }}>
Product management, product photos, wholesale prices,
stock, customer approvals and orders will be added next.
</p>
</section>
</main>
);
}