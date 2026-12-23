
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publishableKey =
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const secretKey = process.env.SUPABASE_SECRET_KEY!;

const authClient = createClient(supabaseUrl, publishableKey, {
auth: {
persistSession: false,
autoRefreshToken: false,
},
});

const adminClient = createClient(supabaseUrl, secretKey, {
auth: {
persistSession: false,
autoRefreshToken: false,
},
});

type PaymentMethod = "credit" | "cod" | "bank_transfer";

type RequestItem = {
id: string;
quantity: number;
};

export async function POST(request: Request) {
try {
if (!supabaseUrl || !publishableKey || !secretKey) {
return NextResponse.json(
{ success: false, message: "Server configuration is incomplete." },
{ status: 500 }
);
}

const authorization = request.headers.get("authorization");
const token = authorization?.replace(/^Bearer\s+/i, "");

if (!token) {
return NextResponse.json(
{ success: false, message: "Please log in again." },
{ status: 401 }
);
}

const { data: authData, error: authError } =
await authClient.auth.getUser(token);

if (authError || !authData.user) {
return NextResponse.json(
{ success: false, message: "Your session has expired." },
{ status: 401 }
);
}

const userId = authData.user.id;
const body = await request.json();

const {
customerName,
shopName,
mobile,
address,
city,
state,
pincode,
items,
paymentMethod,
} = body;

const { data: profile, error: profileError } = await adminClient
.from("customer_profiles")
.select("approval_status")
.eq("id", userId)
.single();

if (profileError || profile?.approval_status !== "approved") {
return NextResponse.json(
{ success: false, message: "Your customer account is not approved." },
{ status: 403 }
);
}

if (
!customerName?.trim() ||
!shopName?.trim() ||
!mobile ||
!address?.trim() ||
!city?.trim() ||
!state?.trim() ||
!pincode
) {
return NextResponse.json(
{ success: false, message: "Please complete all customer and delivery details." },
{ status: 400 }
);
}

if (!/^[6-9]\d{9}$/.test(mobile)) {
return NextResponse.json(
{ success: false, message: "Enter a valid 10-digit mobile number." },
{ status: 400 }
);
}

if (!/^\d{6}$/.test(pincode)) {
return NextResponse.json(
{ success: false, message: "Enter a valid 6-digit PIN code." },
{ status: 400 }
);
}

const validPaymentMethods: PaymentMethod[] = [
"credit",
"cod",
"bank_transfer",
];

if (!validPaymentMethods.includes(paymentMethod)) {
return NextResponse.json(
{ success: false, message: "Please select a valid payment method." },
{ status: 400 }
);
}

if (
!Array.isArray(items) ||
items.length === 0 ||
items.length > 100
) {
return NextResponse.json(
{ success: false, message: "Your cart is empty or invalid." },
{ status: 400 }
);
}

const seenIds = new Set<string>();

for (const item of items as RequestItem[]) {
if (
typeof item.id !== "string" ||
!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id) ||
!Number.isInteger(item.quantity) ||
item.quantity < 6 ||
item.quantity % 6 !== 0 ||
seenIds.has(item.id)
) {
return NextResponse.json(
{ success: false, message: "One or more cart items are invalid. Each quantity must be a multiple of 6." },
{ status: 400 }
);
}

seenIds.add(item.id);
}

const productIds = (items as RequestItem[]).map((item) => item.id);

const { data: products, error: productsError } = await adminClient
.from("products")
.select("id, product_code, product_name, is_active")
.in("id", productIds);

if (productsError || !products || products.length !== productIds.length) {
return NextResponse.json(
{ success: false, message: "Some products are unavailable." },
{ status: 400 }
);
}

const { data: privateProducts, error: privateError } =
await adminClient
.from("product_private")
.select("product_id, wholesale_price, stock_quantity")
.in("product_id", productIds);

if (privateError || !privateProducts) {
return NextResponse.json(
{ success: false, message: "Unable to verify product prices and stock." },
{ status: 500 }
);
}

const orderItems = [];
let totalPieces = 0;
let totalAmount = 0;

for (const item of items as RequestItem[]) {
const product = products.find((p) => p.id === item.id);
const privateProduct = privateProducts.find(
(p) => p.product_id === item.id
);

if (!product || !product.is_active || !privateProduct) {
return NextResponse.json(
{ success: false, message: "A product is no longer available." },
{ status: 400 }
);
}

const unitPrice = Number(privateProduct.wholesale_price);
const stock = Number(privateProduct.stock_quantity);

if (!Number.isFinite(unitPrice) || unitPrice < 0) {
return NextResponse.json(
{ success: false, message: "A product has an invalid wholesale price." },
{ status: 400 }
);
}

if (!Number.isInteger(stock) || stock < item.quantity) {
return NextResponse.json(
{ success: false, message: `Insufficient stock for ${product.product_name}.` },
{ status: 400 }
);
}

const lineTotal = Number((unitPrice * item.quantity).toFixed(2));

totalPieces += item.quantity;
totalAmount += lineTotal;

orderItems.push({
product_id: product.id,
product_code: product.product_code,
product_name: product.product_name,
quantity: item.quantity,
unit_price: unitPrice,
line_total: lineTotal,
});
}

totalAmount = Number(totalAmount.toFixed(2));

const { data: createdOrders, error: orderError } =
await adminClient.rpc("create_wholesale_order", {
p_customer_id: userId,
p_customer_name: customerName.trim(),
p_shop_name: shopName.trim(),
p_mobile: mobile,
p_address: address.trim(),
p_city: city.trim(),
p_state: state.trim(),
p_pincode: pincode,
p_total_pieces: totalPieces,
p_total_amount: totalAmount,
p_payment_method: paymentMethod,
p_items: orderItems,
});

if (orderError) {
console.error("Order creation error:", orderError);

return NextResponse.json(
{
success: false,
message: orderError.message || "Unable to create your order.",
},
{ status: 400 }
);
}

const createdOrder = Array.isArray(createdOrders)
? createdOrders[0]
: createdOrders;

if (!createdOrder) {
return NextResponse.json(
{ success: false, message: "Order could not be confirmed." },
{ status: 500 }
);
}

const paymentStatus =
paymentMethod === "credit"
? "credit_due"
: paymentMethod === "bank_transfer"
? "awaiting_verification"
: "pending";

return NextResponse.json({
success: true,
message: "Wholesale order placed successfully.",
order: {
id: createdOrder.id,
orderNumber: createdOrder.order_number,
totalPieces,
totalAmount,
createdAt: createdOrder.created_at,
paymentMethod,
paymentStatus,
},
});
} catch (error) {
console.error("Order API error:", error);

return NextResponse.json(
{ success: false, message: "Unexpected server error. Please try again." },
{ status: 500 }
);
}
}

