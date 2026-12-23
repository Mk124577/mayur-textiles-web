"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Product = {
id: string;
product_code: string;
product_name: string;
category: string;
description: string | null;
minimum_age: number;
maximum_age: number;
size_options: string[];
image_urls: string[];
is_active: boolean;
};

const inputClass =
"w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#651C35] focus:ring-4 focus:ring-[#651C35]/10";

function getErrorMessage(error: unknown): string {
if (error instanceof Error) return error.message;

if (typeof error === "object" && error !== null) {
const e = error as Record<string, unknown>;

return [e.message, e.details, e.hint, e.code]
.filter(Boolean)
.join(" | ");
}

return String(error);
}

export default function AdminProductsPage() {
const [products, setProducts] = useState<Product[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [search, setSearch] = useState("");

const loadProducts = useCallback(async () => {
setLoading(true);
setError("");

try {
const { data, error: fetchError } = await supabase
.from("products")
.select(
"id, product_code, product_name, category, description, minimum_age, maximum_age, size_options, image_urls, is_active"
)
.order("product_name", { ascending: true });

if (fetchError) {
throw new Error(getErrorMessage(fetchError));
}

setProducts((data || []) as Product[]);
} catch (err) {
setError(getErrorMessage(err));
} finally {
setLoading(false);
}
}, []);

useEffect(() => {
void loadProducts();
}, [loadProducts]);

const filteredProducts = products.filter((product) => {
const query = search.toLowerCase().trim();

return (
product.product_name?.toLowerCase().includes(query) ||
product.product_code?.toLowerCase().includes(query) ||
product.category?.toLowerCase().includes(query)
);
});

return (
<main className="min-h-screen bg-[#F7F4EF] px-4 py-6 text-slate-800 sm:px-8">
<div className="mx-auto max-w-7xl">

<header className="rounded-3xl bg-gradient-to-br from-[#651C35] to-[#260C17] p-7 text-white shadow-xl sm:p-10">
<p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
Mayur Textiles
</p>

<div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
<div>
<h1 className="text-3xl font-bold sm:text-4xl">
Store Management
</h1>

<p className="mt-3 text-sm text-white/70">
Manage your fashion catalogue, product details and inventory.
</p>
</div>

<Link
href="/admin/products/new"
className="inline-flex items-center justify-center rounded-xl bg-amber-300 px-6 py-4 font-bold text-[#32101D] transition hover:bg-amber-200"
>
+ Add New Product
</Link>
</div>
</header>

<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
<div className="rounded-2xl bg-white p-6 shadow-sm">
<p className="text-sm text-slate-500">Total Products</p>
<p className="mt-2 text-3xl font-bold text-[#651C35]">
{products.length}
</p>
</div>

<div className="rounded-2xl bg-white p-6 shadow-sm">
<p className="text-sm text-slate-500">Active Products</p>
<p className="mt-2 text-3xl font-bold text-emerald-700">
{products.filter((p) => p.is_active).length}
</p>
</div>

<div className="rounded-2xl bg-white p-6 shadow-sm">
<p className="text-sm text-slate-500">Inactive Products</p>
<p className="mt-2 text-3xl font-bold text-slate-500">
{products.filter((p) => !p.is_active).length}
</p>
</div>
</div>

<section className="mt-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
<div>
<h2 className="text-xl font-bold text-[#651C35]">
Product Catalogue
</h2>

<p className="mt-1 text-sm text-slate-500">
Search and edit your existing products.
</p>
</div>

<button
onClick={() => void loadProducts()}
className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold hover:bg-slate-50"
>
↻ Reload Products
</button>
</div>

<div className="mt-6">
<input
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder="Search product name, code or category..."
className={inputClass}
/>
</div>

{error && (
<div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
<h3 className="font-bold text-red-800">
Products Could Not Be Loaded
</h3>

<p className="mt-2 break-words text-sm text-red-700">
{error}
</p>

<button
onClick={() => void loadProducts()}
className="mt-4 rounded-xl bg-red-700 px-5 py-3 font-semibold text-white"
>
Retry
</button>
</div>
)}

{loading ? (
<div className="py-16 text-center">
<div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#651C35]" />

<p className="mt-4 text-sm text-slate-500">
Loading products...
</p>
</div>
) : !error && filteredProducts.length === 0 ? (
<div className="py-16 text-center">
<p className="text-lg font-bold text-[#651C35]">
No Products Found
</p>

<p className="mt-2 text-sm text-slate-500">
Add your first product or try another search.
</p>

<Link
href="/admin/products/new"
className="mt-5 inline-flex rounded-xl bg-[#651C35] px-6 py-3 font-semibold text-white"
>
+ Add New Product
</Link>
</div>
) : (
<div className="mt-6 space-y-4">
{filteredProducts.map((product) => (
<div
key={product.id}
className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-5 transition hover:border-[#651C35]/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
>
<div className="min-w-0">
<p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
{product.product_code}
</p>

<h3 className="mt-2 break-words text-lg font-bold text-[#651C35]">
{product.product_name}
</h3>

<p className="mt-1 text-sm text-slate-500">
Category: {product.category || "Uncategorized"}
</p>

<p className="mt-2 text-xs text-slate-400">
Sizes: {(product.size_options || []).join(", ") || "Not set"}
</p>
</div>

<div className="flex flex-wrap items-center gap-3">
<span
className={`rounded-full px-3 py-2 text-xs font-bold ${
product.is_active
? "bg-emerald-100 text-emerald-700"
: "bg-slate-100 text-slate-500"
}`}
>
{product.is_active ? "Active" : "Inactive"}
</span>

<Link
href={`/admin/products/${product.id}`}
className="rounded-xl bg-[#651C35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4B1427]"
>
Edit Product
</Link>
</div>
</div>
))}
</div>
)}
</section>

<footer className="py-8 text-center text-xs text-slate-400">
Mayur Textiles · Store Management
</footer>
</div>
</main>
);
}

