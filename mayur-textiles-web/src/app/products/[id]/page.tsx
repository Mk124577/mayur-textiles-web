"use client";

import React, {
Suspense,
useCallback,
useEffect,
useState,
} from "react";

import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
id: string;
product_code: string;
product_name: string;
category: string;
description: string | null;
minimum_age: number | null;
maximum_age: number | null;
size_options: string[] | null;
image_urls: string[] | null;
};

type PrivateProduct = {
wholesale_price: number | null;
stock_quantity: number | null;
};

type CartItem = {
product_id: string;
product_name: string;
product_code: string;
price: number;
quantity: number;
size: string;
image_url: string;
};

function ProductDetails() {
const params = useParams();
const router = useRouter();

const productId = String(params.id);

const [product, setProduct] = useState<Product | null>(null);
const [privateProduct, setPrivateProduct] =
useState<PrivateProduct | null>(null);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [approvalStatus, setApprovalStatus] = useState("guest");

const [selectedImage, setSelectedImage] = useState(0);
const [selectedSize, setSelectedSize] = useState("");
const [quantity, setQuantity] = useState(1);

const [adding, setAdding] = useState(false);
const [message, setMessage] = useState("");

const loadProduct = useCallback(async () => {
if (!productId) return;

setLoading(true);
setError("");

try {
const { data, error: productError } = await supabase
.from("products")
.select(`
id,
product_code,
product_name,
category,
description,
minimum_age,
maximum_age,
size_options,
image_urls
`)
.eq("id", productId)
.eq("is_active", true)
.maybeSingle();

if (productError) throw productError;

if (!data) {
setProduct(null);
setError("This product is unavailable.");
return;
}

setProduct(data as Product);

const sizes = data.size_options;

if (Array.isArray(sizes) && sizes.length > 0) {
setSelectedSize(String(sizes[0]));
}

const {
data: { user },
} = await supabase.auth.getUser();

if (!user) {
setApprovalStatus("guest");
return;
}

const { data: profile, error: profileError } =
await supabase
.from("customer_profiles")
.select("approval_status")
.eq("id", user.id)
.maybeSingle();

if (profileError) throw profileError;

const status = profile?.approval_status || "pending";

setApprovalStatus(status);

if (status === "approved") {
const { data: privateData, error: privateError } =
await supabase
.from("product_private")
.select("wholesale_price, stock_quantity")
.eq("product_id", productId)
.maybeSingle();

if (privateError) throw privateError;

setPrivateProduct(
privateData as PrivateProduct | null
);
}
} catch (err) {
console.error("Product loading error:", err);
setError(
"Unable to load product details. Please try again."
);
} finally {
setLoading(false);
}
}, [productId]);

useEffect(() => {
loadProduct();
}, [loadProduct]);

const images = product?.image_urls || [];

// INCREASE QUANTITY
const increaseQuantity = () => {
if (!privateProduct) return;

const stock = privateProduct.stock_quantity;

if (stock !== null && quantity >= stock) {
setMessage("You cannot add more than available stock.");
return;
}

setQuantity((previous) => previous + 1);
setMessage("");
};

// DECREASE QUANTITY
const decreaseQuantity = () => {
setQuantity((previous) => Math.max(1, previous - 1));
setMessage("");
};

// ADD TO CART
const addToCart = () => {
if (!product) return;

if (approvalStatus !== "approved") {
setMessage(
"Please log in with an approved customer account."
);
return;
}

if (
!privateProduct ||
privateProduct.wholesale_price === null
) {
setMessage("Product pricing is currently unavailable.");
return;
}

const stock = privateProduct.stock_quantity;

if (stock !== null && stock <= 0) {
setMessage("This product is currently out of stock.");
return;
}

if (stock !== null && quantity > stock) {
setMessage("Selected quantity exceeds available stock.");
return;
}

setAdding(true);

try {
const savedCart = localStorage.getItem("mayur_cart");

const existingCart: CartItem[] = savedCart
? JSON.parse(savedCart)
: [];

const cart = Array.isArray(existingCart)
? existingCart
: [];

const existingIndex = cart.findIndex(
(item) =>
item.product_id === product.id &&
item.size === selectedSize
);

if (existingIndex !== -1) {
const newQuantity =
Number(cart[existingIndex].quantity || 0) + quantity;

if (stock !== null && newQuantity > stock) {
setMessage(
"Total cart quantity exceeds available stock."
);
setAdding(false);
return;
}

cart[existingIndex] = {
...cart[existingIndex],
quantity: newQuantity,
price: Number(privateProduct.wholesale_price),
};
} else {
cart.push({
product_id: product.id,
product_name: product.product_name,
product_code: product.product_code,
price: Number(privateProduct.wholesale_price),
quantity,
size: selectedSize,
image_url: images[0] || "",
});
}

localStorage.setItem(
"mayur_cart",
JSON.stringify(cart)
);

window.dispatchEvent(new Event("cart-updated"));

setMessage("Successfully added to your cart!");

} catch (err) {
console.error("Cart error:", err);

setMessage("Unable to add product to cart.");

} finally {
setAdding(false);
}
};

const pageStyle: React.CSSProperties = {
minHeight: "100vh",
background: "#F7F1E7",
color: "#25272B",
fontFamily: "Arial, sans-serif",
};

if (loading) {
return (
<main style={pageStyle}>
<div style={{ textAlign: "center", padding: 100 }}>
<h2>Loading Product...</h2>
<p>Please wait while we load product details.</p>
</div>
</main>
);
}

if (error || !product) {
return (
<main style={pageStyle}>
<div style={{ textAlign: "center", padding: 100 }}>
<h2>Product Unavailable</h2>
<p>{error || "Unable to find this product."}</p>

<button
onClick={() => router.push("/products")}
style={buttonStyle}
>
Back to Products
</button>

<button
onClick={loadProduct}
style={{ ...buttonStyle, marginLeft: 10 }}
>
Try Again
</button>
</div>
</main>
);
}

return (
<main style={pageStyle}>

{/* HEADER */}
<header style={{
background: "#651C35",
color: "#FFFFFF",
padding: "22px 5%",
display: "flex",
justifyContent: "space-between",
alignItems: "center",
flexWrap: "wrap",
gap: 15,
}}>
<h2 style={{ margin: 0 }}>
MAYUR TEXTILES
</h2>

<nav style={{
display: "flex",
gap: 20,
flexWrap: "wrap",
}}>
<button
onClick={() => router.push("/")}
style={navStyle}
>
Home
</button>

<button
onClick={() => router.push("/products")}
style={navStyle}
>
Products
</button>

<button
onClick={() => router.push("/cart")}
style={navStyle}
>
My Cart
</button>
</nav>
</header>

<div style={{
padding: "25px 5%",
maxWidth: 1200,
margin: "auto",
}}>

<button
onClick={() => router.push("/products")}
style={{
background: "transparent",
border: "none",
cursor: "pointer",
color: "#651C35",
fontSize: 15,
marginBottom: 25,
}}
>
← Back to Products
</button>

<section style={{
display: "grid",
gridTemplateColumns:
"repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
gap: 40,
alignItems: "start",
}}>

{/* PRODUCT IMAGES */}
<div>
<div style={{
background: "#FFFFFF",
borderRadius: 12,
padding: 12,
border: "1px solid #E5DCCB",
}}>
{images.length > 0 ? (
<img
src={images[selectedImage]}
alt={product.product_name}
style={{
width: "100%",
height: 430,
objectFit: "contain",
display: "block",
}}
/>
) : (
<div style={{
height: 430,
display: "flex",
justifyContent: "center",
alignItems: "center",
color: "#888",
}}>
No Product Image Available
</div>
)}
</div>

{images.length > 1 && (
<div style={{
display: "flex",
gap: 10,
marginTop: 15,
flexWrap: "wrap",
}}>
{images.map((image, index) => (
<img
key={index}
src={image}
alt={`${product.product_name} ${index + 1}`}
onClick={() => setSelectedImage(index)}
style={{
width: 75,
height: 75,
objectFit: "cover",
cursor: "pointer",
borderRadius: 6,
border: selectedImage === index
? "2px solid #651C35"
: "1px solid #DDD",
}}
/>
))}
</div>
)}
</div>

{/* PRODUCT DETAILS */}
<div>
<p style={{
color: "#B99A63",
fontWeight: "bold",
letterSpacing: 2,
}}>
{product.category || "TEXTILE COLLECTION"}
</p>

<h1 style={{
fontSize: 32,
color: "#651C35",
margin: "10px 0",
}}>
{product.product_name}
</h1>

<p style={{ color: "#777" }}>
Product Code: {product.product_code}
</p>

<hr style={{
border: "none",
borderTop: "1px solid #DDD2C1",
margin: "25px 0",
}} />

{/* PRICE */}
{approvalStatus === "approved" && (
<div style={{ marginBottom: 20 }}>
<p style={{
color: "#651C35",
fontWeight: "bold",
fontSize: 24,
}}>
{privateProduct?.wholesale_price !== null &&
privateProduct?.wholesale_price !== undefined
? `₹${Number(
privateProduct.wholesale_price
).toLocaleString("en-IN")}`
: "Price unavailable"}
</p>

<p style={{ color: "#666" }}>
Wholesale Price
</p>

<p>
Available Stock:{" "}
{privateProduct?.stock_quantity ?? "Not available"}
</p>
</div>
)}

{/* LOGIN */}
{approvalStatus === "guest" && (
<div style={{
padding: 18,
background: "#EFE5D7",
borderRadius: 8,
marginBottom: 20,
}}>
<p>Login to view wholesale pricing.</p>

<button
onClick={() => router.push("/login")}
style={buttonStyle}
>
Customer Login
</button>
</div>
)}

{approvalStatus === "pending" && (
<p style={{
padding: 15,
background: "#EFE5D7",
borderRadius: 8,
}}>
Your customer account is awaiting approval.
</p>
)}

{approvalStatus === "rejected" && (
<p style={{
padding: 15,
background: "#F5DDDD",
borderRadius: 8,
}}>
Your customer account has not been approved.
Please contact us.
</p>
)}

{/* DESCRIPTION */}
{product.description && (
<div style={{ marginTop: 25 }}>
<h3>Description</h3>

<p style={{
lineHeight: 1.8,
color: "#555",
}}>
{product.description}
</p>
</div>
)}

{/* AGE */}
{(product.minimum_age !== null ||
product.maximum_age !== null) && (
<p>
Age Range:{" "}
{product.minimum_age ?? "Any"} -{" "}
{product.maximum_age ?? "Any"}
</p>
)}

{/* SIZE */}
{product.size_options &&
product.size_options.length > 0 && (
<div style={{ marginTop: 25 }}>
<h3>Select Size</h3>

<select
value={selectedSize}
onChange={(e) => {
setSelectedSize(e.target.value);
setMessage("");
}}
style={selectStyle}
>
{product.size_options.map((size) => (
<option key={size} value={size}>
{size}
</option>
))}
</select>
</div>
)}

{/* QUANTITY AND ADD TO CART */}
{approvalStatus === "approved" && (
<div style={{ marginTop: 25 }}>

<h3>Select Quantity</h3>

<div style={{
display: "flex",
alignItems: "center",
gap: 15,
marginTop: 15,
}}>

<button
onClick={decreaseQuantity}
disabled={quantity <= 1}
style={{
...quantityStyle,
opacity: quantity <= 1 ? 0.5 : 1,
}}
>
−
</button>

<strong style={{
fontSize: 20,
minWidth: 25,
textAlign: "center",
}}>
{quantity}
</strong>

<button
onClick={increaseQuantity}
disabled={
privateProduct?.stock_quantity !== null &&
privateProduct?.stock_quantity !== undefined &&
quantity >= privateProduct.stock_quantity
}
style={{
...quantityStyle,
opacity:
privateProduct?.stock_quantity !== null &&
privateProduct?.stock_quantity !== undefined &&
quantity >= privateProduct.stock_quantity
? 0.5
: 1,
}}
>
+
</button>

</div>

{/* ADD TO CART BUTTON */}
<button
onClick={addToCart}
disabled={
adding ||
!privateProduct ||
privateProduct.wholesale_price === null ||
privateProduct.stock_quantity === 0
}
style={{
...buttonStyle,
width: "100%",
marginTop: 25,
opacity:
adding ||
!privateProduct ||
privateProduct.wholesale_price === null ||
privateProduct.stock_quantity === 0
? 0.6
: 1,
}}
>
{adding ? "Adding..." : "🛒 Add to Cart"}
</button>

<button
onClick={() => router.push("/cart")}
style={{
...buttonStyle,
width: "100%",
marginTop: 12,
background: "#B99A63",
}}
>
View My Cart
</button>

</div>
)}

{/* MESSAGE */}
{message && (
<p style={{
marginTop: 18,
color: message.includes("successfully") ||
message.includes("Successfully")
? "green"
: "#B00020",
fontWeight: "bold",
}}>
{message}
</p>
)}

</div>
</section>

{/* FOOTER */}
<footer style={{
marginTop: 70,
padding: 25,
textAlign: "center",
borderTop: "1px solid #DDD2C1",
color: "#777",
}}>
<h3 style={{ color: "#651C35" }}>
MAYUR TEXTILES
</h3>

<p>Quality • Trust • Tradition</p>

<p>
© {new Date().getFullYear()} Mayur Textiles.
All rights reserved.
</p>
</footer>

</div>
</main>
);
}

const buttonStyle: React.CSSProperties = {
background: "#651C35",
color: "#FFFFFF",
border: "none",
padding: "13px 22px",
borderRadius: 6,
cursor: "pointer",
fontSize: 15,
};

const navStyle: React.CSSProperties = {
background: "transparent",
color: "#FFFFFF",
border: "none",
cursor: "pointer",
fontSize: 15,
};

const selectStyle: React.CSSProperties = {
padding: 12,
width: "100%",
maxWidth: 250,
borderRadius: 6,
border: "1px solid #B99A63",
background: "#FFFFFF",
};

const quantityStyle: React.CSSProperties = {
width: 42,
height: 42,
border: "1px solid #B99A63",
background: "#FFFFFF",
borderRadius: 5,
fontSize: 22,
cursor: "pointer",
};

export default function ProductPage() {
return (
<Suspense
fallback={
<div style={{
textAlign: "center",
padding: 100,
}}>
Loading Mayur Textiles...
</div>
}
>
<ProductDetails />
</Suspense>
);
}

