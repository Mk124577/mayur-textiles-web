"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
id: string;
product_code: string;
product_name: string;
category: string;
is_active: boolean;
};

type InventoryItem = Product & {
stock_quantity: number;
new_stock: string;
};

export default function AdminInventoryPage() {
const [products, setProducts] = useState<InventoryItem[]>([]);
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(true);
const [savingId, setSavingId] = useState<string | null>(null);
const [message, setMessage] = useState("");
const [error, setError] = useState("");

const loadInventory = useCallback(async () => {
setLoading(true);
setError("");
setMessage("");

const { data: productData, error: productError } =
await supabase
.from("products")
.select("id, product_code, product_name, category, is_active")
.order("product_name");

if (productError) {
setError(productError.message);
setLoading(false);
return;
}

const { data: privateData, error: privateError } =
await supabase
.from("product_private")
.select("product_id, stock_quantity");

if (privateError) {
setError(privateError.message);
setLoading(false);
return;
}

const stockMap = new Map(
(privateData || []).map((item) => [
item.product_id,
Number(item.stock_quantity ?? 0),
])
);

const result: InventoryItem[] = (productData || []).map(
(product) => {
const stock = stockMap.get(product.id) ?? 0;

return {
...product,
stock_quantity: stock,
new_stock: String(stock),
};
}
);

setProducts(result);
setLoading(false);
}, []);

useEffect(() => {
loadInventory();
}, [loadInventory]);

const saveStock = async (product: InventoryItem) => {
const quantity = Number(product.new_stock);

if (
product.new_stock.trim() === "" ||
!Number.isInteger(quantity) ||
quantity < 0
) {
setError("Stock must be a whole number of 0 or more.");
return;
}

setSavingId(product.id);
setError("");
setMessage("");

const { data, error: updateError } = await supabase
.from("product_private")
.update({ stock_quantity: quantity })
.eq("product_id", product.id)
.select("product_id");

if (updateError) {
setError("Unable to save stock: " + updateError.message);
setSavingId(null);
return;
}

if (!data || data.length === 0) {
setError(
"No product_private record was updated. Check that this product has a private price and stock record, and that admin permissions allow updates."
);
setSavingId(null);
return;
}

setProducts((current) =>
current.map((item) =>
item.id === product.id
? {
...item,
stock_quantity: quantity,
new_stock: String(quantity),
}
: item
)
);

setMessage(
`Stock updated successfully for ${product.product_name}.`
);
setSavingId(null);
};

const filteredProducts = products.filter((product) => {
const term = search.toLowerCase().trim();

return (
product.product_name.toLowerCase().includes(term) ||
product.product_code.toLowerCase().includes(term) ||
(product.category || "").toLowerCase().includes(term)
);
});

const lowStockCount = products.filter(
(product) => product.stock_quantity > 0 &&
product.stock_quantity <= 10
).length;

const outOfStockCount = products.filter(
(product) => product.stock_quantity === 0
).length;

return (
<main className="min-h-screen bg-gray-100 p-4 sm:p-8">
<div className="mx-auto max-w-6xl">
<div className="flex flex-wrap items-center justify-between gap-4">
<div>
<p className="text-sm font-bold uppercase tracking-widest text-purple-700">
MAYUR TEXTILES
</p>
<h1 className="mt-2 text-3xl font-bold">
Stock Inventory
</h1>
<p className="mt-2 text-gray-500">
Manage product availability and stock quantities.
</p>
</div>

<button
onClick={loadInventory}
className="rounded-xl bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-700"
>
Refresh Inventory
</button>
</div>

<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
<div className="rounded-2xl bg-white p-5 shadow">
<p className="text-sm text-gray-500">Total Products</p>
<p className="mt-2 text-3xl font-bold">
{products.length}
</p>
</div>

<div className="rounded-2xl bg-white p-5 shadow">
<p className="text-sm text-gray-500">Low Stock (1–10)</p>
<p className="mt-2 text-3xl font-bold text-orange-600">
{lowStockCount}
</p>
</div>

<div className="rounded-2xl bg-white p-5 shadow">
<p className="text-sm text-gray-500">Out of Stock</p>
<p className="mt-2 text-3xl font-bold text-red-600">
{outOfStockCount}
</p>
</div>
</div>

<div className="mt-6 rounded-2xl bg-white p-5 shadow">
<input
type="search"
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder="Search product name or code..."
className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-purple-600"
/>

{message && (
<div className="mt-4 rounded-xl bg-green-100 p-4 text-green-800">
{message}
</div>
)}

{error && (
<div className="mt-4 rounded-xl bg-red-100 p-4 text-red-800">
{error}
</div>
)}

{loading ? (
<p className="py-12 text-center">Loading inventory...</p>
) : (
<div className="mt-5 space-y-4">
{filteredProducts.map((product) => (
<div
key={product.id}
className="rounded-xl border border-gray-200 p-4"
>
<div className="flex flex-wrap justify-between gap-3">
<div>
<h2 className="font-bold text-lg">
{product.product_name}
</h2>
<p className="text-sm text-gray-500">
Code: {product.product_code}
</p>
<p className="text-sm text-gray-500">
Category: {product.category}
</p>
</div>

<span
className={`h-fit rounded-full px-3 py-2 text-xs font-bold ${
product.stock_quantity === 0
? "bg-red-100 text-red-700"
: product.stock_quantity <= 10
? "bg-orange-100 text-orange-700"
: "bg-green-100 text-green-700"
}`}
>
{product.stock_quantity === 0
? "OUT OF STOCK"
: product.stock_quantity <= 10
? "LOW STOCK"
: "IN STOCK"}
</span>
</div>

<div className="mt-4 flex flex-wrap items-end gap-3">
<div className="flex-1">
<label className="mb-2 block text-sm font-semibold">
Available Stock
</label>

<input
type="number"
min="0"
step="1"
value={product.new_stock}
onChange={(e) =>
setProducts((current) =>
current.map((item) =>
item.id === product.id
? {
...item,
new_stock: e.target.value,
}
: item
)
)
}
className="w-full rounded-xl border border-gray-300 px-4 py-3"
/>
</div>

<button
disabled={savingId === product.id}
onClick={() => saveStock(product)}
className="rounded-xl bg-purple-700 px-6 py-3 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
>
{savingId === product.id
? "Saving..."
: "Save Stock"}
</button>
</div>
</div>
))}

{filteredProducts.length === 0 && (
<p className="py-8 text-center text-gray-500">
No products found.
</p>
)}
</div>
)}
</div>
</div>
</main>
);
}

