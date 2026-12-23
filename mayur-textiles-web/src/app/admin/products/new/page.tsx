"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function NewProductPage() {
const router = useRouter();

const [productCode, setProductCode] = useState("");
const [productName, setProductName] = useState("");
const [category, setCategory] = useState("Frocks");
const [description, setDescription] = useState("");
const [minimumAge, setMinimumAge] = useState("1");
const [maximumAge, setMaximumAge] = useState("14");
const [sizes, setSizes] = useState("S, M, L, XL");
const [price, setPrice] = useState("");
const [stock, setStock] = useState("0");
const [isActive, setIsActive] = useState(true);

const [selectedImages, setSelectedImages] = useState<File[]>([]);
const [previews, setPreviews] = useState<string[]>([]);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState("");

const categories = [
"Frocks",
"Western Wear",
"Tops",
"Bottoms",
"Palazzo",
"Co-ord Sets",
"Party Wear",
"Wedding Dresses",
"Lehenga Choli",
];

useEffect(() => {
const urls = selectedImages.map((file) =>
URL.createObjectURL(file)
);

setPreviews(urls);

return () => {
urls.forEach((url) => URL.revokeObjectURL(url));
};
}, [selectedImages]);

function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
const files = Array.from(e.target.files || []);

const validFiles = files.filter(
(file) => file.type.startsWith("image/")
);

const oversized = validFiles.some(
(file) => file.size > 5 * 1024 * 1024
);

if (files.length !== validFiles.length) {
setError("Please select image files only.");
return;
}

if (oversized) {
setError("Each image must be 5 MB or smaller.");
return;
}

setError("");
setSelectedImages(validFiles);
}

async function handleSubmit(e: React.FormEvent) {
e.preventDefault();
setError("");
setSuccess("");

if (!productCode.trim() || !productName.trim()) {
setError("Please enter product code and product name.");
return;
}

if (Number(minimumAge) > Number(maximumAge)) {
setError("Maximum age must be greater than or equal to minimum age.");
return;
}

if (price.trim() === "" || Number(price) < 0) {
setError("Please enter a valid wholesale price.");
return;
}

if (stock.trim() === "" || Number(stock) < 0) {
setError("Please enter a valid stock quantity.");
return;
}

setSaving(true);

try {
const imageUrls: string[] = [];

// Upload selected images to Supabase Storage
for (const file of selectedImages) {
const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
const filePath = `${crypto.randomUUID()}-${safeName}`;

const { error: uploadError } = await supabase.storage
.from("product-images")
.upload(filePath, file, {
cacheControl: "3600",
upsert: false,
});

if (uploadError) {
throw new Error("Image upload failed: " + uploadError.message);
}

const { data } = supabase.storage
.from("product-images")
.getPublicUrl(filePath);

imageUrls.push(data.publicUrl);
}

const sizeOptions = sizes
.split(",")
.map((size) => size.trim())
.filter(Boolean);

const { data: newProduct, error: productError } = await supabase
.from("products")
.insert({
product_code: productCode.trim(),
product_name: productName.trim(),
category,
description: description.trim() || null,
minimum_age: Number(minimumAge),
maximum_age: Number(maximumAge),
size_options: sizeOptions,
image_urls: imageUrls,
is_active: isActive,
})
.select("id")
.single();

if (productError) {
throw new Error("Product creation failed: " + productError.message);
}

const { error: privateError } = await supabase
.from("product_private")
.insert({
product_id: newProduct.id,
wholesale_price: Number(price),
stock_quantity: Number(stock),
});

if (privateError) {
setError(
"Product was created, but price and stock could not be saved: " +
privateError.message
);
return;
}

setSuccess("Product and images uploaded successfully!");

setTimeout(() => {
router.push(`/admin/products/${newProduct.id}`);
}, 1000);
} catch (err: unknown) {
setError(
err instanceof Error ? err.message : "Unable to create product."
);
} finally {
setSaving(false);
}
}

return (
<main className="min-h-screen bg-[#f8f5f0] px-4 py-8">
<div className="mx-auto max-w-3xl">
<button
type="button"
onClick={() => router.push("/admin/products")}
className="mb-4 text-sm font-semibold text-[#7b263b] hover:underline"
>
← Back to Products
</button>

<h1 className="text-3xl font-bold text-[#4b1728]">
Add New Product
</h1>

<p className="mt-2 mb-6 text-gray-600">
Create a new product for Mayur Textiles.
</p>

<form
onSubmit={handleSubmit}
className="space-y-6 rounded-2xl border border-[#eaded5] bg-white p-6 shadow-sm"
>
<div className="grid gap-5 sm:grid-cols-2">
<div>
<label className="mb-2 block font-semibold">
Product Code *
</label>
<input
required
value={productCode}
onChange={(e) => setProductCode(e.target.value)}
placeholder="MT-1001"
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Product Name *
</label>
<input
required
value={productName}
onChange={(e) => setProductName(e.target.value)}
placeholder="Premium Girls Frock"
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Category
</label>
<select
value={category}
onChange={(e) => setCategory(e.target.value)}
className="w-full rounded-lg border bg-white p-3"
>
{categories.map((item) => (
<option key={item} value={item}>
{item}
</option>
))}
</select>
</div>

<div>
<label className="mb-2 block font-semibold">
Wholesale Price (₹) *
</label>
<input
required
type="number"
min="0"
step="0.01"
value={price}
onChange={(e) => setPrice(e.target.value)}
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Stock Quantity *
</label>
<input
required
type="number"
min="0"
step="1"
value={stock}
onChange={(e) => setStock(e.target.value)}
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Minimum Age
</label>
<input
type="number"
min="0"
required
value={minimumAge}
onChange={(e) => setMinimumAge(e.target.value)}
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Maximum Age
</label>
<input
type="number"
min="0"
required
value={maximumAge}
onChange={(e) => setMaximumAge(e.target.value)}
className="w-full rounded-lg border p-3"
/>
</div>

<div>
<label className="mb-2 block font-semibold">
Available Sizes
</label>
<input
value={sizes}
onChange={(e) => setSizes(e.target.value)}
placeholder="S, M, L, XL"
className="w-full rounded-lg border p-3"
/>
<p className="mt-1 text-xs text-gray-500">
Separate sizes with commas.
</p>
</div>
</div>

<div>
<label className="mb-3 block font-semibold">
Upload Product Images
</label>

<input
type="file"
accept="image/*"
multiple
onChange={handleImageChange}
className="w-full rounded-lg border bg-white p-3"
/>

<p className="mt-2 text-xs text-gray-500">
Select one or multiple photos. Maximum 5 MB per image.
</p>

{previews.length > 0 && (
<div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
{previews.map((src, index) => (
<div
key={src}
className="overflow-hidden rounded-xl border bg-gray-50"
>
<img
src={src}
alt={`Product preview ${index + 1}`}
className="h-40 w-full object-cover"
/>
<p className="truncate p-2 text-xs text-gray-600">
{selectedImages[index]?.name}
</p>
</div>
))}
</div>
)}

{selectedImages.length > 0 && (
<button
type="button"
onClick={() => setSelectedImages([])}
className="mt-3 text-sm font-semibold text-red-600 hover:underline"
>
Remove selected images
</button>
)}
</div>

<div>
<label className="mb-2 block font-semibold">
Product Description
</label>
<textarea
rows={4}
value={description}
onChange={(e) => setDescription(e.target.value)}
placeholder="Enter product details..."
className="w-full rounded-lg border p-3"
/>
</div>

<label className="flex items-center gap-3 rounded-lg bg-[#f8f5f0] p-4">
<input
type="checkbox"
checked={isActive}
onChange={(e) => setIsActive(e.target.checked)}
className="h-5 w-5 accent-[#7b263b]"
/>
<span className="font-semibold">
Make product active and visible in catalogue
</span>
</label>

{error && (
<div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
{error}
</div>
)}

{success && (
<div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
{success}
</div>
)}

<button
type="submit"
disabled={saving}
className="w-full rounded-xl bg-[#7b263b] px-6 py-4 font-bold text-white hover:bg-[#5c1b2b] disabled:opacity-60"
>
{saving ? "Uploading Images & Creating Product..." : "Create Product"}
</button>
</form>
</div>
</main>
);
}