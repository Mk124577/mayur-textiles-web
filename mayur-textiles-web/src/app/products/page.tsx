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
minimum_age: number;
maximum_age: number;
size_options: string[];
image_urls: string[];
is_active: boolean;
};

type PrivateProduct = {
product_id: string;
wholesale_price: number;
stock_quantity: number;
};

type CatalogueProduct = Product & {
wholesale_price: number | null;
stock_quantity: number | null;
};

const PAGE_SIZE = 12;

export default function ProductsPage() {
const [products, setProducts] = useState<CatalogueProduct[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [priceWarning, setPriceWarning] = useState("");

const [search, setSearch] = useState("");
const [category, setCategory] = useState("all");
const [size, setSize] = useState("all");
const [age, setAge] = useState("");
const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [sort, setSort] = useState("name");
const [page, setPage] = useState(1);

useEffect(() => {
async function loadProducts() {
setLoading(true);
setError("");
setPriceWarning("");

try {
const { data: productData, error: productError } =
await supabase
.from("products")
.select(
"id, product_code, product_name, category, description, minimum_age, maximum_age, size_options, image_urls, is_active"
)
.eq("is_active", true)
.order("product_name", { ascending: true });

if (productError) throw productError;

const activeProducts = (productData || []) as Product[];

const { data: privateData, error: privateError } =
await supabase
.from("product_private")
.select("product_id, wholesale_price, stock_quantity");

if (privateError) {
setPriceWarning(
"Product prices and stock could not be loaded. Please contact the store."
);
}

const privateMap = new Map(
((privateData || []) as PrivateProduct[]).map((item) => [
item.product_id,
item,
])
);

const combined: CatalogueProduct[] = activeProducts.map(
(product) => {
const privateProduct = privateMap.get(product.id);

return {
...product,
wholesale_price: privateProduct
? Number(privateProduct.wholesale_price)
: null,
stock_quantity: privateProduct
? Number(privateProduct.stock_quantity)
: null,
};
}
);

setProducts(combined);
} catch (err) {
setError(
err instanceof Error ? err.message : "Unable to load products."
);
} finally {
setLoading(false);
}
}

loadProducts();
}, []);

const categories = useMemo(
() =>
Array.from(
new Set(
products
.map((product) => product.category)
.filter(Boolean)
)
).sort(),
[products]
);

const sizes = useMemo(
() =>
Array.from(
new Set(products.flatMap((product) => product.size_options || []))
).sort(),
[products]
);

const filteredProducts = useMemo(() => {
let result = products.filter((product) => {
const term = search.toLowerCase().trim();

const matchesSearch =
!term ||
product.product_name.toLowerCase().includes(term) ||
product.product_code.toLowerCase().includes(term) ||
(product.category || "").toLowerCase().includes(term);

const matchesCategory =
category === "all" || product.category === category;

const matchesSize =
size === "all" || (product.size_options || []).includes(size);

const selectedAge = age === "" ? null : Number(age);

const matchesAge =
selectedAge === null ||
(selectedAge >= product.minimum_age &&
selectedAge <= product.maximum_age);

const matchesMinPrice =
minPrice === "" ||
(product.wholesale_price !== null &&
product.wholesale_price >= Number(minPrice));

const matchesMaxPrice =
maxPrice === "" ||
(product.wholesale_price !== null &&
product.wholesale_price <= Number(maxPrice));

return (
matchesSearch &&
matchesCategory &&
matchesSize &&
matchesAge &&
matchesMinPrice &&
matchesMaxPrice
);
});

if (sort === "price-low") {
result.sort(
(a, b) =>
(a.wholesale_price ?? Infinity) -
(b.wholesale_price ?? Infinity)
);
} else if (sort === "price-high") {
result.sort(
(a, b) =>
(b.wholesale_price ?? -Infinity) -
(a.wholesale_price ?? -Infinity)
);
} else if (sort === "name") {
result.sort((a, b) =>
a.product_name.localeCompare(b.product_name)
);
}

return result;
}, [products, search, category, size, age, minPrice, maxPrice, sort]);

const totalPages = Math.max(
1,
Math.ceil(filteredProducts.length / PAGE_SIZE)
);

const visibleProducts = filteredProducts.slice(
(page - 1) * PAGE_SIZE,
page * PAGE_SIZE
);

useEffect(() => {
setPage(1);
}, [search, category, size, age, minPrice, maxPrice, sort]);

const money = (value: number | null) =>
value === null
? "Price unavailable"
: "₹" + value.toLocaleString("en-IN");

function resetFilters() {
setSearch("");
setCategory("all");
setSize("all");
setAge("");
setMinPrice("");
setMaxPrice("");
setSort("name");
}

return (
<main className="min-h-screen bg-[#F7F4EF] text-slate-800">
<div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

{/* Header */}
<header className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#651C35] via-[#491427] to-[#260C17] p-7 text-white shadow-xl sm:p-10">
<p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
MAYUR TEXTILES
</p>

<h1 className="mt-4 text-3xl font-bold sm:text-5xl">
Discover Our Collection
</h1>

<p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
Explore our clothing collection, discover your favourite
styles and find the right products for your business.
</p>

<div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
<span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
Quality Fashion
</span>
<span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
Wholesale Collection
</span>
<span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
Mayur Textiles
</span>
</div>
</header>

{/* Search */}
<section className="mt-8 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
<div>
<h2 className="text-xl font-bold text-[#651C35]">
Find Your Products
</h2>
<p className="mt-1 text-sm text-slate-500">
Search by product name, product code or category.
</p>
</div>

<input
type="search"
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder="Search products..."
className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#651C35] focus:bg-white focus:ring-4 focus:ring-[#651C35]/10"
/>

{/* Filters */}
<div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
CATEGORY
</label>
<select
value={category}
onChange={(e) => setCategory(e.target.value)}
className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#651C35]"
>
<option value="all">All Categories</option>
{categories.map((item) => (
<option key={item} value={item}>
{item}
</option>
))}
</select>
</div>

<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
SIZE
</label>
<select
value={size}
onChange={(e) => setSize(e.target.value)}
className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#651C35]"
>
<option value="all">All Sizes</option>
{sizes.map((item) => (
<option key={item} value={item}>
{item}
</option>
))}
</select>
</div>

<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
AGE
</label>
<input
type="number"
min="0"
value={age}
onChange={(e) => setAge(e.target.value)}
placeholder="Enter age"
className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#651C35]"
/>
</div>

<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
SORT BY
</label>
<select
value={sort}
onChange={(e) => setSort(e.target.value)}
className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#651C35]"
>
<option value="name">Product Name</option>
<option value="price-low">Price: Low to High</option>
<option value="price-high">Price: High to Low</option>
</select>
</div>
</div>

{/* Price filters */}
<div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
MINIMUM PRICE (₹)
</label>
<input
type="number"
min="0"
value={minPrice}
onChange={(e) => setMinPrice(e.target.value)}
placeholder="Minimum price"
className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#651C35]"
/>
</div>

<div>
<label className="mb-2 block text-xs font-bold text-slate-600">
MAXIMUM PRICE (₹)
</label>
<input
type="number"
min="0"
value={maxPrice}
onChange={(e) => setMaxPrice(e.target.value)}
placeholder="Maximum price"
className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#651C35]"
/>
</div>
</div>

<div className="mt-5 flex flex-wrap items-center justify-between gap-3">
<p className="text-sm text-slate-500">
{filteredProducts.length} products found
</p>

<button
onClick={resetFilters}
className="rounded-xl border border-[#651C35] px-5 py-2.5 text-sm font-bold text-[#651C35] transition hover:bg-[#651C35] hover:text-white"
>
Reset Filters
</button>
</div>
</section>

{/* Messages */}
{priceWarning && (
<div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
{priceWarning}
</div>
)}

{error && (
<div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
<h3 className="font-bold text-red-800">
Products Could Not Be Loaded
</h3>
<p className="mt-2 break-words text-sm text-red-700">
{error}
</p>
<button
onClick={() => window.location.reload()}
className="mt-4 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white"
>
Reload Page
</button>
</div>
)}

{/* Product Grid */}
<section className="mt-8">
<div className="mb-5 flex items-end justify-between gap-3">
<div>
<p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A47742]">
OUR COLLECTION
</p>
<h2 className="mt-2 text-2xl font-bold text-[#651C35] sm:text-3xl">
Shop Products
</h2>
</div>
</div>

{loading ? (
<div className="rounded-3xl bg-white py-20 text-center shadow-sm">
<div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-[#651C35]" />
<p className="mt-4 text-sm text-slate-500">
Loading your collection...
</p>
</div>
) : !error && visibleProducts.length === 0 ? (
<div className="rounded-3xl bg-white px-5 py-16 text-center shadow-sm">
<div className="text-5xl">🛍️</div>
<h3 className="mt-4 text-xl font-bold text-[#651C35]">
No Products Found
</h3>
<p className="mt-2 text-sm text-slate-500">
Try changing your search or filters.
</p>
<button
onClick={resetFilters}
className="mt-5 rounded-xl bg-[#651C35] px-6 py-3 text-sm font-bold text-white"
>
Clear Filters
</button>
</div>
) : (
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
{visibleProducts.map((product) => {
const image = product.image_urls?.[0];
const outOfStock = product.stock_quantity === 0;

return (
<article
key={product.id}
className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
>
<Link
href={`/products/${product.id}`}
className="block"
>
<div className="relative aspect-[4/5] overflow-hidden bg-[#F4F0EC]">
{image ? (
<img
src={image}
alt={product.product_name}
loading="lazy"
className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
/>
) : (
<div className="flex h-full flex-col items-center justify-center text-slate-400">
<span className="text-5xl">👕</span>
<span className="mt-3 text-xs">
Product image coming soon
</span>
</div>
)}

<span
className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold ${
outOfStock
? "bg-red-100 text-red-700"
: product.stock_quantity === null
? "bg-slate-100 text-slate-600"
: "bg-emerald-100 text-emerald-700"
}`}
>
{outOfStock
? "Out of Stock"
: product.stock_quantity === null
? "Stock unavailable"
: "In Stock"}
</span>
</div>

<div className="p-5">
<p className="text-xs font-bold uppercase tracking-wider text-[#A47742]">
{product.product_code}
</p>

<h3 className="mt-2 line-clamp-2 min-h-12 text-lg font-bold text-[#651C35]">
{product.product_name}
</h3>

<p className="mt-1 text-xs text-slate-500">
{product.category || "Fashion Collection"}
</p>

<div className="mt-4 border-t border-slate-100 pt-4">
<p className="text-xs text-slate-500">
Wholesale Price
</p>
<p className="mt-1 text-xl font-bold text-[#651C35]">
{money(product.wholesale_price)}
</p>
</div>

<div className="mt-4">
<p className="text-xs font-bold text-slate-600">
AVAILABLE SIZES
</p>
<div className="mt-2 flex flex-wrap gap-2">
{(product.size_options || []).length > 0 ? (
product.size_options.map((item) => (
<span
key={item}
className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
>
{item}
</span>
))
) : (
<span className="text-xs text-slate-400">
Sizes not specified
</span>
)}
</div>
</div>

<p className="mt-4 text-xs text-slate-500">
Age: {product.minimum_age}–{product.maximum_age} years
</p>

<div className="mt-5 rounded-xl bg-[#651C35] py-3 text-center text-sm font-bold text-white transition group-hover:bg-[#4B1427]">
View Product Details →
</div>
</div>
</Link>
</article>
);
})}
</div>
)}
</section>

{/* Pagination */}
{!loading && filteredProducts.length > PAGE_SIZE && (
<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
<button
disabled={page === 1}
onClick={() => setPage((current) => current - 1)}
className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#651C35] disabled:opacity-40"
>
Previous
</button>

<span className="text-sm font-semibold text-slate-600">
Page {page} of {totalPages}
</span>

<button
disabled={page === totalPages}
onClick={() => setPage((current) => current + 1)}
className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#651C35] disabled:opacity-40"
>
Next
</button>
</div>
)}

<footer className="mt-12 border-t border-slate-200 py-8 text-center">
<p className="text-sm font-bold text-[#651C35]">
MAYUR TEXTILES
</p>
<p className="mt-2 text-xs text-slate-500">
Quality Fashion · Wholesale Collection
</p>
</footer>
</div>
</main>
);
}

