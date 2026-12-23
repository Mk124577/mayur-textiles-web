"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Product = {
id: string;
product_code: string;
product_name: string;
category: string;
description: string | null;
size_options: string[] | null;
image_urls: string[] | null;
is_active: boolean;
};

export default function HomePage() {
const [products, setProducts] = useState<Product[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [search, setSearch] = useState("");
const [category, setCategory] = useState("All");
const [menuOpen, setMenuOpen] = useState(false);

useEffect(() => {
async function loadProducts() {
setLoading(true);
setError("");

const { data, error } = await supabase
.from("products")
.select(
"id, product_code, product_name, category, description, size_options, image_urls, is_active"
)
.eq("is_active", true)
.order("product_name");

if (error) {
console.error("Homepage product loading error:", error);
setError("Unable to load products. Please refresh the page.");
setProducts([]);
} else {
setProducts((data || []) as Product[]);
}

setLoading(false);
}

loadProducts();
}, []);

const categories = useMemo(() => {
return [
"All",
...Array.from(
new Set(products.map((p) => p.category).filter(Boolean))
),
];
}, [products]);

const filteredProducts = useMemo(() => {
return products.filter((product) => {
const matchesCategory =
category === "All" || product.category === category;

const matchesSearch =
product.product_name.toLowerCase().includes(search.toLowerCase()) ||
product.product_code.toLowerCase().includes(search.toLowerCase());

return matchesCategory && matchesSearch;
});
}, [products, category, search]);

return (
<main className="min-h-screen bg-[#F5F1E8] text-[#183126]">

{/* HEADER */}
<header className="sticky top-0 z-50 border-b border-[#D6C5A3]/30 bg-[#123D2B] text-white shadow-lg">

<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">

{/* LOGO */}
<Link
href="/"
onClick={() => setMenuOpen(false)}
className="leading-tight"
>
<h1 className="font-serif text-lg font-bold tracking-wide sm:text-xl md:text-3xl">
MAYURTEXTILES
</h1>

<p className="mt-1 text-[9px] tracking-[0.2em] text-[#D6C5A3] sm:text-[10px]">
WHOLESALE FASHION
</p>
</Link>

{/* DESKTOP NAVIGATION */}
<nav className="hidden items-center gap-7 text-sm md:flex">

<Link href="/" className="hover:text-[#D6C5A3]">
Home
</Link>

<Link href="/products" className="hover:text-[#D6C5A3]">
Products
</Link>

<Link href="/about" className="hover:text-[#D6C5A3]">
About Us
</Link>

<Link href="/login" className="hover:text-[#D6C5A3]">
Login
</Link>

<Link
href="/cart"
className="rounded-full border border-[#D6C5A3] px-5 py-2 hover:bg-[#D6C5A3] hover:text-[#123D2B]"
>
My Cart
</Link>

</nav>

{/* MOBILE MENU BUTTON */}
<button
type="button"
onClick={() => setMenuOpen(!menuOpen)}
aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
aria-expanded={menuOpen}
className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D6C5A3] text-2xl text-[#D6C5A3] transition hover:bg-[#1C523B] md:hidden"
>
{menuOpen ? "✕" : "☰"}
</button>

</div>

{/* MOBILE DROPDOWN MENU */}
{menuOpen && (
<div className="border-t border-[#D6C5A3]/30 bg-[#123D2B] px-5 pb-5 pt-3 md:hidden">

<nav className="flex flex-col">

<Link
href="/"
onClick={() => setMenuOpen(false)}
className="border-b border-white/10 py-4 text-sm font-medium hover:text-[#D6C5A3]"
>
Home
</Link>

<Link
href="/products"
onClick={() => setMenuOpen(false)}
className="border-b border-white/10 py-4 text-sm font-medium hover:text-[#D6C5A3]"
>
Products
</Link>

<Link
href="/about"
onClick={() => setMenuOpen(false)}
className="border-b border-white/10 py-4 text-sm font-medium hover:text-[#D6C5A3]"
>
About Us
</Link>

<Link
href="/login"
onClick={() => setMenuOpen(false)}
className="border-b border-white/10 py-4 text-sm font-medium hover:text-[#D6C5A3]"
>
Customer Login
</Link>

<Link
href="/cart"
onClick={() => setMenuOpen(false)}
className="mt-4 rounded-full border border-[#D6C5A3] px-5 py-3 text-center text-sm font-semibold text-[#D6C5A3] hover:bg-[#D6C5A3] hover:text-[#123D2B]"
>
My Cart →
</Link>

</nav>

</div>
)}

</header>

{/* HERO SECTION */}
<section className="relative overflow-hidden bg-[#123D2B] text-white">

<div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-[#D6C5A3]/20" />
<div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-[#D6C5A3]/20" />

<div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-6 md:grid-cols-2 md:px-12 md:py-28">

<div>
<p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#D6C5A3] sm:text-sm">
Premium Wholesale Collection
</p>

<h2 className="font-serif text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
Fashion for
<br />
Every Little Girl
</h2>

<p className="mt-6 max-w-lg text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
Discover beautiful girls ethnic wear and stylish Palazzo
sets crafted for comfort, elegance and celebration.
</p>

<div className="mt-8 flex flex-wrap gap-3 sm:gap-4">

<Link
href="/products"
className="rounded-full bg-[#D6C5A3] px-6 py-3 text-sm font-semibold text-[#123D2B] transition hover:bg-white sm:px-8 sm:py-4"
>
Explore Collection →
</Link>

<Link
href="/login"
className="rounded-full border border-white/40 px-6 py-3 text-sm transition hover:border-[#D6C5A3] hover:text-[#D6C5A3] sm:px-8 sm:py-4"
>
Wholesale Login
</Link>

</div>
</div>

<div className="rounded-[2rem] border border-[#D6C5A3]/40 bg-white/5 p-3 shadow-2xl sm:p-4">
<div className="flex min-h-[240px] items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-[#1C523B] via-[#123D2B] to-[#071F15] p-6 text-center sm:min-h-[350px] md:min-h-[400px]">

<div>
<p className="font-serif text-4xl text-[#D6C5A3] sm:text-6xl">
MAYUR
</p>

<p className="font-serif text-4xl text-white sm:text-6xl">
TEXTILES
</p>

<div className="mx-auto my-6 h-px w-32 bg-[#D6C5A3]" />

<p className="text-xs uppercase tracking-[0.2em] text-white/70 sm:text-sm">
Elegance • Comfort • Tradition
</p>

<p className="mt-5 text-[10px] text-[#D6C5A3] sm:text-xs">
GIRLS ETHNIC WEAR & PALAZZO SETS
</p>
</div>

</div>
</div>

</div>
</section>

{/* BENEFITS */}
<section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-7 sm:gap-4 sm:px-8 md:grid-cols-4 md:py-8">

{[
["✦", "Premium Collections"],
["📦", "Wholesale Only"],
["6+", "Minimum Order 6 Pieces"],
["🇮🇳", "Pan India Shipping"],
].map(([symbol, label]) => (
<div
key={label}
className="rounded-2xl border border-[#D6C5A3]/50 bg-white p-4 text-center shadow-sm sm:p-5"
>
<div className="text-2xl text-[#123D2B]">{symbol}</div>
<p className="mt-2 text-xs font-semibold sm:text-sm">
{label}
</p>
</div>
))}

</section>

{/* PRODUCT COLLECTION */}
<section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-8">

<div className="text-center">
<p className="text-xs uppercase tracking-[0.25em] text-[#56715F] sm:text-sm">
Discover Our Collection
</p>

<h2 className="mt-3 font-serif text-3xl font-bold text-[#123D2B] sm:text-4xl md:text-5xl">
Elegant Styles. Beautiful Moments.
</h2>

<div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#D6C5A3]" />

<p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#526458] sm:text-base">
Explore our wholesale girls fashion collection featuring
ethnic wear and contemporary Palazzo sets.
</p>
</div>

{/* CATEGORY FILTER */}
<div className="mt-8 flex flex-wrap justify-center gap-2 sm:mt-10 sm:gap-3">

{categories.map((item) => (
<button
key={item}
onClick={() => setCategory(item)}
className={`rounded-full border px-4 py-2.5 text-xs font-medium transition sm:px-5 sm:py-3 sm:text-sm ${
category === item
? "border-[#123D2B] bg-[#123D2B] text-white"
: "border-[#D6C5A3] bg-white text-[#123D2B] hover:bg-[#E8E1D3]"
}`}
>
{item}
</button>
))}

</div>

{/* SEARCH */}
<div className="mx-auto mt-6 max-w-xl">
<input
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder="Search product name or product code..."
className="w-full rounded-full border border-[#D6C5A3] bg-white px-5 py-3.5 text-sm outline-none focus:border-[#123D2B] focus:ring-2 focus:ring-[#123D2B]/10 sm:px-6 sm:py-4 sm:text-base"
/>
</div>

{/* PRODUCTS */}
<div className="mt-8 sm:mt-10">

{loading && (
<div className="py-20 text-center text-[#56715F]">
Loading beautiful collections...
</div>
)}

{error && (
<div className="rounded-2xl bg-red-50 p-6 text-center text-red-700">
{error}
</div>
)}

{!loading && !error && filteredProducts.length === 0 && (
<div className="py-20 text-center">
<h3 className="font-serif text-2xl text-[#123D2B]">
No Products Found
</h3>
<p className="mt-3 text-[#526458]">
Try another search or category.
</p>
</div>
)}

<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">

{filteredProducts.map((product) => {
const image = product.image_urls?.[0];

return (
<Link
key={product.id}
href={`/product/${product.id}`}
className="group overflow-hidden rounded-xl border border-[#D6C5A3]/50 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:rounded-2xl"
>

<div className="relative aspect-[3/4] overflow-hidden bg-[#E8E1D3]">

{image ? (
<img
src={image}
alt={product.product_name}
className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
/>
) : (
<div className="flex h-full items-center justify-center bg-gradient-to-br from-[#E8E1D3] to-[#D6C5A3] p-3 text-center">
<span className="font-serif text-lg text-[#123D2B]">
MAYURTEXTILES
</span>
</div>
)}

<div className="absolute left-2 top-2 rounded-full bg-[#123D2B] px-2 py-1 text-[9px] text-white sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
Wholesale
</div>

</div>

<div className="p-3 sm:p-4">

<p className="text-[10px] uppercase tracking-wide text-[#78907E] sm:text-xs">
{product.category}
</p>

<h3 className="mt-2 line-clamp-2 text-sm font-semibold text-[#123D2B] sm:text-base">
{product.product_name}
</h3>

<p className="mt-2 text-[10px] text-[#526458] sm:text-xs">
Code: {product.product_code}
</p>

<p className="mt-3 text-xs font-medium text-[#123D2B] sm:text-sm">
Login to view wholesale prices
</p>

<div className="mt-3 rounded-full border border-[#123D2B] px-2 py-2 text-center text-xs text-[#123D2B] transition group-hover:bg-[#123D2B] group-hover:text-white sm:px-4 sm:text-sm">
View Product →
</div>

</div>

</Link>
);
})}

</div>

</div>

<div className="mt-10 text-center sm:mt-12">
<Link
href="/products"
className="inline-block rounded-full bg-[#123D2B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1C523B] sm:px-9 sm:py-4"
>
View Full Catalogue →
</Link>
</div>

</section>

{/* ABOUT US SECTION */}
<section className="bg-[#E8E1D3] px-5 py-14 sm:py-16">
<div className="mx-auto max-w-5xl text-center">

<p className="text-xs uppercase tracking-[0.25em] text-[#56715F] sm:text-sm">
Get to Know Us
</p>

<h2 className="mt-4 font-serif text-3xl font-bold text-[#123D2B] sm:text-4xl md:text-5xl">
Welcome to MAYURTEXTILES
</h2>

<p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-[#526458] sm:text-base">
Based in Jodhpur, Rajasthan, MAYURTEXTILES specialises
in wholesale girls ethnic wear and Palazzo sets.
We aim to bring attractive collections and a convenient
wholesale shopping experience to retailers across India.
</p>

<Link
href="/about"
className="mt-8 inline-block rounded-full bg-[#123D2B] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1C523B] sm:px-9 sm:py-4"
>
Discover Our Story →
</Link>

</div>
</section>

{/* WHOLESALE SECTION */}
<section className="bg-white px-5 py-14 sm:py-16">
<div className="mx-auto max-w-5xl text-center">

<p className="text-xs uppercase tracking-[0.25em] text-[#56715F] sm:text-sm">
Business With Mayur Textiles
</p>

<h2 className="mt-4 font-serif text-3xl font-bold text-[#123D2B] sm:text-4xl md:text-5xl">
Your Wholesale Fashion Partner
</h2>

<p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#526458] sm:text-base">
Register for a wholesale account to explore our
collections, access approved wholesale pricing
and manage your orders online.
</p>

<div className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">

<Link
href="/login"
className="rounded-full bg-[#123D2B] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C523B] sm:px-8 sm:py-4"
>
Login to Your Account
</Link>

<Link
href="/products"
className="rounded-full border border-[#123D2B] px-7 py-3.5 text-sm font-semibold text-[#123D2B] hover:bg-[#F5F1E8] sm:px-8 sm:py-4"
>
Browse Products
</Link>

</div>
</div>
</section>

{/* FOOTER */}
<footer className="bg-[#123D2B] px-5 py-10 text-white sm:py-12">

<div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 md:grid-cols-3">

<div>
<h2 className="font-serif text-2xl font-bold">
MAYURTEXTILES
</h2>

<p className="mt-3 text-sm text-white/70">
Premium girls ethnic wear and Palazzo sets.
</p>

<p className="mt-2 text-xs tracking-widest text-[#D6C5A3]">
WHOLESALE FASHION
</p>
</div>

<div>
<h3 className="font-semibold text-[#D6C5A3]">
Quick Links
</h3>

<div className="mt-4 flex flex-col gap-3 text-sm text-white/80">

<Link href="/" className="hover:text-[#D6C5A3]">
Home
</Link>

<Link href="/products" className="hover:text-[#D6C5A3]">
Products
</Link>

<Link href="/about" className="hover:text-[#D6C5A3]">
About Us
</Link>

<Link href="/login" className="hover:text-[#D6C5A3]">
Customer Login
</Link>

<Link href="/my-orders" className="hover:text-[#D6C5A3]">
My Orders
</Link>

<Link href="/cart" className="hover:text-[#D6C5A3]">
My Cart
</Link>

</div>
</div>

<div>
<h3 className="font-semibold text-[#D6C5A3]">
Wholesale Information
</h3>

<p className="mt-4 text-sm leading-7 text-white/80">
Minimum order: 6 pieces
<br />
Quantities in multiples of 6
<br />
Shipping across India
<br />
Wholesale prices for approved customers
</p>

<Link
href="/about"
className="mt-4 inline-block text-sm text-[#D6C5A3] hover:text-white"
>
Shop & Owner Details →
</Link>
</div>

</div>

<div className="mx-auto mt-10 max-w-7xl border-t border-white/20 pt-6 text-center text-xs text-white/60">
© 2026 MAYURTEXTILES. All Rights Reserved.
</div>

</footer>

</main>
);
}

