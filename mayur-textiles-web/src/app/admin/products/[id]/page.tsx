"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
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

type ProductPrivate = {
wholesale_price: number | null;
stock_quantity: number | null;
};

const inputStyle =
"w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-[#701f35] focus:ring-2 focus:ring-[#701f35]/10";

export default function EditProductPage() {
const params = useParams<{ id: string }>();
const router = useRouter();

const productId = params.id;

const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState("");

const [productCode, setProductCode] = useState("");
const [productName, setProductName] = useState("");
const [category, setCategory] = useState("");
const [description, setDescription] = useState("");
const [minimumAge, setMinimumAge] = useState("0");
const [maximumAge, setMaximumAge] = useState("0");
const [sizes, setSizes] = useState("");
const [price, setPrice] = useState("");
const [stock, setStock] = useState("0");
const [isActive, setIsActive] = useState(true);

const [images, setImages] = useState<string[]>([]);
const [newImages, setNewImages] = useState<File[]>([]);

const loadProduct = useCallback(async () => {
if (!productId) {
setError("Product ID is missing from the URL.");
setLoading(false);
return;
}

setLoading(true);
setError("");

try {
const { data, error: productError } = await supabase
.from("products")
.select(
"id, product_code, product_name, category, description, minimum_age, maximum_age, size_options, image_urls, is_active"
)
.eq("id", productId)
.maybeSingle();

if (productError) throw productError;

if (!data) {
throw new Error("No product was found with this ID.");
}

const item = data as Product;

setProductCode(item.product_code || "");
setProductName(item.product_name || "");
setCategory(item.category || "");
setDescription(item.description || "");
setMinimumAge(String(item.minimum_age ?? 0));
setMaximumAge(String(item.maximum_age ?? 0));
setSizes((item.size_options || []).join(", "));
setImages(item.image_urls || []);
setIsActive(item.is_active ?? true);

const { data: privateData, error: privateError } = await supabase
.from("product_private")
.select("wholesale_price, stock_quantity")
.eq("product_id", productId)
.maybeSingle();

if (privateError) throw privateError;

const privateItem = privateData as ProductPrivate | null;

setPrice(
privateItem?.wholesale_price != null
? String(privateItem.wholesale_price)
: ""
);

setStock(
privateItem?.stock_quantity != null
? String(privateItem.stock_quantity)
: "0"
);
} catch (err) {
console.error("Product loading error:", err);
setError(
err instanceof Error ? err.message : "Unable to load this product."
);
} finally {
setLoading(false);
}
}, [productId]);

useEffect(() => {
loadProduct();
}, [loadProduct]);

function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
const files = Array.from(event.target.files || []);

if (files.some((file) => !file.type.startsWith("image/"))) {
setError("Please select image files only.");
event.target.value = "";
return;
}

if (files.some((file) => file.size > 5 * 1024 * 1024)) {
setError("Each image must be 5 MB or smaller.");
event.target.value = "";
return;
}

setError("");
setNewImages((previous) => [...previous, ...files]);
event.target.value = "";
}

async function uploadImages(): Promise<string[]> {
const uploadedUrls: string[] = [];

for (const file of newImages) {
const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
const filePath = `${productId}/${crypto.randomUUID()}-${safeName}`;

const { error: uploadError } = await supabase.storage
.from("product-images")
.upload(filePath, file, {
cacheControl: "3600",
upsert: false,
});

if (uploadError) throw uploadError;

const { data } = supabase.storage
.from("product-images")
.getPublicUrl(filePath);

uploadedUrls.push(data.publicUrl);
}

return uploadedUrls;
}

async function handleSave(event: FormEvent<HTMLFormElement>) {
event.preventDefault();
setError("");
setSuccess("");

if (!productCode.trim() || !productName.trim() || !category.trim()) {
setError("Please complete the product code, name, and category.");
return;
}

const minAge = Number(minimumAge);
const maxAge = Number(maximumAge);
const wholesalePrice = Number(price);
const quantity = Number(stock);

if (
!Number.isFinite(minAge) ||
!Number.isFinite(maxAge) ||
minAge < 0 ||
maxAge < minAge
) {
setError("Please enter valid minimum and maximum ages.");
return;
}

if (!Number.isFinite(wholesalePrice) || wholesalePrice < 0) {
setError("Please enter a valid wholesale price.");
return;
}

if (!Number.isInteger(quantity) || quantity < 0) {
setError("Stock quantity must be a whole number of zero or more.");
return;
}

setSaving(true);

try {
const uploadedUrls = await uploadImages();
const finalImages = [...images, ...uploadedUrls];

const { error: updateError } = await supabase
.from("products")
.update({
product_code: productCode.trim(),
product_name: productName.trim(),
category: category.trim(),
description: description.trim() || null,
minimum_age: minAge,
maximum_age: maxAge,
size_options: sizes
.split(",")
.map((size) => size.trim())
.filter(Boolean),
image_urls: finalImages,
is_active: isActive,
})
.eq("id", productId);

if (updateError) throw updateError;

const { data: existingPrivate, error: lookupError } = await supabase
.from("product_private")
.select("product_id")
.eq("product_id", productId)
.maybeSingle();

if (lookupError) throw lookupError;

if (existingPrivate) {
const { error: privateUpdateError } = await supabase
.from("product_private")
.update({
wholesale_price: wholesalePrice,
stock_quantity: quantity,
})
.eq("product_id", productId);

if (privateUpdateError) throw privateUpdateError;
} else {
const { error: privateInsertError } = await supabase
.from("product_private")
.insert({
product_id: productId,
wholesale_price: wholesalePrice,
stock_quantity: quantity,
});

if (privateInsertError) throw privateInsertError;
}

setImages(finalImages);
setNewImages([]);
setSuccess("Product updated successfully.");
} catch (err) {
console.error("Product save error:", err);
setError(
err instanceof Error ? err.message : "Unable to save product."
);
} finally {
setSaving(false);
}
}

if (loading) {
return (
<main className="min-h-screen bg-[#faf7f2] p-8">
<div className="mx-auto max-w-4xl rounded-2xl bg-white p-10 text-center shadow">
<p className="font-semibold text-[#701f35]">
Loading product details...
</p>
</div>
</main>
);
}

if (error && !productName) {
return (
<main className="min-h-screen bg-[#faf7f2] p-6">
<div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow">
<h1 className="text-2xl font-bold text-[#701f35]">
Unable to Load Product
</h1>
<p className="mt-4 text-red-600">{error}</p>
<div className="mt-6 flex flex-wrap gap-3">
<button
onClick={loadProduct}
className="rounded-xl bg-[#701f35] px-5 py-3 font-semibold text-white"
>
Try Again
</button>
<Link
href="/admin/products"
className="rounded-xl border px-5 py-3 font-semibold"
>
Back to Products
</Link>
</div>
</div>
</main>
);
}

return (
<main className="min-h-screen bg-[#faf7f2] px-4 py-8 sm:px-6">
<div className="mx-auto max-w-5xl">
<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
<div>
<p className="text-sm font-bold uppercase tracking-widest text-[#a27b43]">
Mayur Textiles · Admin
</p>
<h1 className="mt-2 text-3xl font-bold text-[#701f35]">
Edit Product
</h1>
<p className="mt-2 text-sm text-gray-500">
Manage product information, pricing, stock, and images.
</p>
</div>

<Link
href="/admin/products"
className="rounded-xl border border-[#701f35] px-5 py-3 font-semibold text-[#701f35] hover:bg-[#701f35] hover:text-white"
>
← Back to Products
</Link>
</div>

{error && (
<div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
{error}
</div>
)}

{success && (
<div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
{success}
</div>
)}

<form onSubmit={handleSave} className="space-y-6">
<section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
<h2 className="mb-6 text-xl font-bold text-[#701f35]">
Product Information
</h2>

<div className="grid gap-5 sm:grid-cols-2">
<Field label="Product Code">
<input
className={inputStyle}
value={productCode}
onChange={(e) => setProductCode(e.target.value)}
required
/>
</Field>

<Field label="Product Name">
<input
className={inputStyle}
value={productName}
onChange={(e) => setProductName(e.target.value)}
required
/>
</Field>

<Field label="Category">
<input
className={inputStyle}
value={category}
onChange={(e) => setCategory(e.target.value)}
required
/>
</Field>

<Field label="Sizes (comma separated)">
<input
className={inputStyle}
value={sizes}
onChange={(e) => setSizes(e.target.value)}
placeholder="S, M, L, XL, XXL"
/>
</Field>

<Field label="Minimum Age">
<input
className={inputStyle}
type="number"
min="0"
value={minimumAge}
onChange={(e) => setMinimumAge(e.target.value)}
/>
</Field>

<Field label="Maximum Age">
<input
className={inputStyle}
type="number"
min="0"
value={maximumAge}
onChange={(e) => setMaximumAge(e.target.value)}
/>
</Field>
</div>

<div className="mt-5">
<Field label="Description">
<textarea
className={inputStyle}
rows={4}
value={description}
onChange={(e) => setDescription(e.target.value)}
/>
</Field>
</div>
</section>

<section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
<h2 className="mb-6 text-xl font-bold text-[#701f35]">
Pricing & Stock
</h2>

<div className="grid gap-5 sm:grid-cols-2">
<Field label="Wholesale Price (₹)">
<input
className={inputStyle}
type="number"
min="0"
step="0.01"
value={price}
onChange={(e) => setPrice(e.target.value)}
required
/>
</Field>

<Field label="Stock Quantity">
<input
className={inputStyle}
type="number"
min="0"
step="1"
value={stock}
onChange={(e) => setStock(e.target.value)}
required
/>
</Field>
</div>

<label className="mt-6 flex items-center gap-3 font-semibold text-gray-700">
<input
type="checkbox"
checked={isActive}
onChange={(e) => setIsActive(e.target.checked)}
className="h-5 w-5 accent-[#701f35]"
/>
Product is active
</label>
</section>

<section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-bold text-[#701f35]">
Product Images
</h2>
<p className="mt-2 text-sm text-gray-500">
Upload images up to 5 MB each.
</p>

<div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
{images.map((url, index) => (
<div
key={`${url}-${index}`}
className="overflow-hidden rounded-xl border"
>
<img
src={url}
alt={`Product ${index + 1}`}
className="h-36 w-full object-cover"
/>
<button
type="button"
onClick={() =>
setImages((previous) =>
previous.filter((_, i) => i !== index)
)
}
className="w-full bg-red-50 py-2 text-sm font-semibold text-red-600"
>
Remove
</button>
</div>
))}
</div>

<div className="mt-6 rounded-xl border-2 border-dashed border-[#d8c4c1] bg-[#fcfaf8] p-6">
<label className="block cursor-pointer text-center">
<span className="font-bold text-[#701f35]">
+ Choose Product Images
</span>
<span className="mt-2 block text-sm text-gray-500">
Select JPG, PNG, or WEBP files.
</span>
<input
type="file"
accept="image/*"
multiple
onChange={handleImageChange}
className="mt-4 block w-full text-sm"
/>
</label>
</div>

{newImages.length > 0 && (
<div className="mt-5 space-y-2">
<p className="font-semibold text-gray-700">
New images selected: {newImages.length}
</p>
{newImages.map((file, index) => (
<div
key={`${file.name}-${index}`}
className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-3 text-sm"
>
<span className="truncate">{file.name}</span>
<button
type="button"
onClick={() =>
setNewImages((previous) =>
previous.filter((_, i) => i !== index)
)
}
className="font-semibold text-red-600"
>
Remove
</button>
</div>
))}
</div>
)}
</section>

<div className="flex flex-wrap justify-end gap-3">
<button
type="button"
onClick={() => router.push("/admin/products")}
disabled={saving}
className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700"
>
Cancel
</button>

<button
type="submit"
disabled={saving}
className="rounded-xl bg-[#701f35] px-8 py-3 font-bold text-white hover:bg-[#551629] disabled:opacity-60"
>
{saving ? "Saving..." : "Save Changes"}
</button>
</div>
</form>
</div>
</main>
);
}

function Field({
label,
children,
}: {
label: string;
children: React.ReactNode;
}) {
return (
<label className="block text-sm font-semibold text-gray-700">
{label}
<div className="mt-2">{children}</div>
</label>
);
}