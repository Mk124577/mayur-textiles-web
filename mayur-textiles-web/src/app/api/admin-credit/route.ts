import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

function getClients() {
if (!supabaseUrl || !publishableKey || !secretKey) {
throw new Error(
"Missing Supabase environment variables. Check your .env.local file."
);
}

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

return { authClient, adminClient };
}

async function verifyAdmin(request: NextRequest) {
const { authClient, adminClient } = getClients();

const authorization = request.headers.get("authorization");

if (!authorization?.startsWith("Bearer ")) {
return {
error: "Admin login session missing. Please log in again.",
status: 401,
};
}

const token = authorization.substring(7);

const { data, error } = await authClient.auth.getUser(token);

if (error || !data.user) {
return {
error: "Login verification failed: " + (error?.message || "User not found"),
status: 401,
};
}

const currentUserId = data.user.id;

const { data: admin, error: adminError } = await adminClient
.from("admin_users")
.select("user_id")
.eq("user_id", currentUserId)
.maybeSingle();

if (adminError) {
return {
error: "Admin database error: " + adminError.message,
status: 500,
};
}

if (!admin) {
return {
error:
"Admin permission denied. Website login ID: " + currentUserId,
status: 403,
};
}

return { user: data.user, adminClient };
}

export async function GET(request: NextRequest) {
try {
const auth = await verifyAdmin(request);

if ("error" in auth) {
return NextResponse.json(
{ error: auth.error },
{ status: auth.status }
);
}

const { adminClient } = auth;

const [customersResult, accountsResult] = await Promise.all([
adminClient
.from("customer_profiles")
.select("id, full_name, shop_name, mobile, approval_status")
.order("full_name", { ascending: true }),

adminClient
.from("credit_accounts")
.select(
"id, customer_id, credit_approved, credit_limit, outstanding_balance, is_active, admin_notes"
),
]);

if (customersResult.error) {
return NextResponse.json(
{ error: "Customer loading failed: " + customersResult.error.message },
{ status: 400 }
);
}

if (accountsResult.error) {
return NextResponse.json(
{ error: "Credit loading failed: " + accountsResult.error.message },
{ status: 400 }
);
}

return NextResponse.json({
customers: customersResult.data || [],
accounts: accountsResult.data || [],
});
} catch (error) {
return NextResponse.json(
{
error: error instanceof Error ? error.message : "Unexpected server error",
},
{ status: 500 }
);
}
}

export async function POST(request: NextRequest) {
try {
const auth = await verifyAdmin(request);

if ("error" in auth) {
return NextResponse.json(
{ error: auth.error },
{ status: auth.status }
);
}

const { adminClient } = auth;

const body = await request.json();

const customerId = body.customer_id;
const creditLimit = Number(body.credit_limit);
const approved = body.credit_approved === true;
const notes =
typeof body.admin_notes === "string"
? body.admin_notes.trim()
: "";

const uuidPattern =
/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

if (typeof customerId !== "string" || !uuidPattern.test(customerId)) {
return NextResponse.json(
{ error: "Invalid customer ID." },
{ status: 400 }
);
}

if (!Number.isFinite(creditLimit) || creditLimit < 0) {
return NextResponse.json(
{ error: "Please enter a valid credit limit." },
{ status: 400 }
);
}

const { data: customer, error: customerError } = await adminClient
.from("customer_profiles")
.select("id")
.eq("id", customerId)
.maybeSingle();

if (customerError) {
return NextResponse.json(
{ error: "Customer check failed: " + customerError.message },
{ status: 400 }
);
}

if (!customer) {
return NextResponse.json(
{ error: "Customer profile not found." },
{ status: 404 }
);
}

const { data: existing, error: existingError } = await adminClient
.from("credit_accounts")
.select("outstanding_balance")
.eq("customer_id", customerId)
.maybeSingle();

if (existingError) {
return NextResponse.json(
{ error: "Credit check failed: " + existingError.message },
{ status: 400 }
);
}

const outstanding = Number(existing?.outstanding_balance ?? 0);

if (!approved && outstanding > 0) {
return NextResponse.json(
{
error:
"This customer has an outstanding balance. Record repayment before revoking credit.",
},
{ status: 400 }
);
}

const { data: savedAccount, error: saveError } = await adminClient
.from("credit_accounts")
.upsert(
{
customer_id: customerId,
credit_approved: approved,
credit_limit: creditLimit,
is_active: approved,
admin_notes: notes,
updated_at: new Date().toISOString(),
},
{
onConflict: "customer_id",
}
)
.select()
.single();

if (saveError) {
return NextResponse.json(
{
error: "Credit save failed: " + saveError.message,
details: saveError.details,
hint: saveError.hint,
code: saveError.code,
},
{ status: 400 }
);
}

return NextResponse.json({
success: true,
message: approved
? "Customer credit approved successfully."
: "Customer credit revoked successfully.",
account: savedAccount,
});
} catch (error) {
return NextResponse.json(
{
error: error instanceof Error ? error.message : "Unexpected server error",
},
{ status: 500 }
);
}
}