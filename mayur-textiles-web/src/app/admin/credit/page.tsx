"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Customer = {
id: string;
full_name: string | null;
shop_name: string | null;
mobile: string | null;
approval_status: string;
};

type CreditAccount = {
customer_id: string;
credit_approved: boolean;
credit_limit: number;
outstanding_balance: number;
is_active: boolean;
admin_notes: string | null;
};

export default function AdminCreditPage() {
const [customers, setCustomers] = useState<Customer[]>([]);
const [accounts, setAccounts] = useState<CreditAccount[]>([]);
const [selectedId, setSelectedId] = useState("");
const [creditLimit, setCreditLimit] = useState("0");
const [notes, setNotes] = useState("");
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState("");
const [error, setError] = useState("");

const selectedAccount = accounts.find(
(account) => account.customer_id === selectedId
);

async function getToken() {
const { data, error } = await supabase.auth.getSession();

if (error || !data.session?.access_token) {
throw new Error("Please log in to your admin account again.");
}

return data.session.access_token;
}

async function loadData() {
setLoading(true);
setError("");

try {
const token = await getToken();

const response = await fetch("/api/admin-credit", {
method: "GET",
headers: {
Authorization: `Bearer ${token}`,
},
cache: "no-store",
});

const result = await response.json();

if (!response.ok) {
throw new Error(result.error || "Unable to load credit accounts.");
}

setCustomers(result.customers || []);
setAccounts(result.accounts || []);

if (selectedId) {
const account = (result.accounts || []).find(
(item: CreditAccount) => item.customer_id === selectedId
);

if (account) {
setCreditLimit(String(account.credit_limit ?? 0));
setNotes(account.admin_notes || "");
}
}
} catch (err) {
setError(
err instanceof Error ? err.message : "Unable to load customers."
);
} finally {
setLoading(false);
}
}

useEffect(() => {
loadData();
}, []);

function selectCustomer(customerId: string) {
setSelectedId(customerId);
setMessage("");
setError("");

const account = accounts.find(
(item) => item.customer_id === customerId
);

setCreditLimit(String(account?.credit_limit ?? 0));
setNotes(account?.admin_notes || "");
}

async function saveCredit(approved: boolean) {
if (!selectedId) {
setError("Please select a customer first.");
return;
}

const limit = Number(creditLimit);

if (!Number.isFinite(limit) || limit < 0) {
setError("Please enter a valid credit limit.");
return;
}

setSaving(true);
setMessage("");
setError("");

try {
const token = await getToken();

const response = await fetch("/api/admin-credit", {
method: "POST",
headers: {
"Content-Type": "application/json",
Authorization: `Bearer ${token}`,
},
body: JSON.stringify({
customer_id: selectedId,
credit_limit: limit,
credit_approved: approved,
admin_notes: notes,
}),
});

const result = await response.json();

if (!response.ok) {
throw new Error(
result.error || "Credit settings could not be saved."
);
}

setMessage(result.message || "Credit settings saved successfully.");
await loadData();
} catch (err) {
setError(
err instanceof Error ? err.message : "Credit save failed."
);
} finally {
setSaving(false);
}
}

const selectedCustomer = customers.find(
(customer) => customer.id === selectedId
);

return (
<main className="min-h-screen bg-[#F7F1E7] p-4 text-[#25272B] sm:p-8">
<div className="mx-auto max-w-5xl">
<div className="mb-8 rounded-2xl bg-[#651C35] p-6 text-white shadow-lg">
<p className="text-sm tracking-widest text-[#E7D4B8]">
MAYUR TEXTILES
</p>
<h1 className="mt-2 text-3xl font-bold">Customer Credit</h1>
<p className="mt-2 text-sm text-[#F7F1E7]">
Approve, manage and revoke customer credit facilities.
</p>
</div>

{loading ? (
<div className="rounded-xl bg-white p-6">Loading customers...</div>
) : (
<div className="grid gap-6 md:grid-cols-2">
<section className="rounded-2xl bg-white p-5 shadow-sm">
<h2 className="mb-4 text-xl font-bold">Select Customer</h2>

<label className="mb-2 block text-sm font-semibold">
Customer
</label>

<select
value={selectedId}
onChange={(event) => selectCustomer(event.target.value)}
className="w-full rounded-lg border border-gray-300 bg-white p-3"
>
<option value="">Choose a customer</option>
{customers.map((customer) => (
<option key={customer.id} value={customer.id}>
{customer.full_name || "Unnamed customer"}
{customer.shop_name ? ` — ${customer.shop_name}` : ""}
</option>
))}
</select>

{selectedCustomer && (
<div className="mt-5 space-y-2 rounded-xl bg-[#F7F1E7] p-4 text-sm">
<p>
<strong>Name:</strong>{" "}
{selectedCustomer.full_name || "Not provided"}
</p>
<p>
<strong>Shop:</strong>{" "}
{selectedCustomer.shop_name || "Not provided"}
</p>
<p>
<strong>Mobile:</strong>{" "}
{selectedCustomer.mobile || "Not provided"}
</p>
<p>
<strong>Customer status:</strong>{" "}
{selectedCustomer.approval_status}
</p>
</div>
)}
</section>

<section className="rounded-2xl bg-white p-5 shadow-sm">
<h2 className="mb-4 text-xl font-bold">Credit Settings</h2>

{!selectedId ? (
<p className="text-sm text-gray-500">
Select a customer to manage their credit.
</p>
) : (
<>
<label className="mb-2 block text-sm font-semibold">
Credit Limit (₹)
</label>

<input
type="number"
min="0"
step="0.01"
value={creditLimit}
onChange={(event) => setCreditLimit(event.target.value)}
className="w-full rounded-lg border border-gray-300 p-3"
placeholder="Enter credit limit"
/>

<label className="mb-2 mt-5 block text-sm font-semibold">
Admin Notes
</label>

<textarea
value={notes}
onChange={(event) => setNotes(event.target.value)}
rows={3}
className="w-full rounded-lg border border-gray-300 p-3"
placeholder="Optional admin notes"
/>

<div className="mt-5 rounded-xl bg-[#F7F1E7] p-4 text-sm">
<p>
<strong>Current status:</strong>{" "}
{selectedAccount?.credit_approved
? "Approved"
: "Not approved"}
</p>
<p className="mt-2">
<strong>Outstanding:</strong> ₹
{Number(
selectedAccount?.outstanding_balance ?? 0
).toLocaleString("en-IN")}
</p>
</div>

<button
onClick={() => saveCredit(true)}
disabled={saving}
className="mt-5 w-full rounded-lg bg-[#651C35] p-3 font-semibold text-white disabled:opacity-50"
>
{saving ? "Saving..." : "Approve Credit"}
</button>

<button
onClick={() => saveCredit(false)}
disabled={saving}
className="mt-3 w-full rounded-lg border border-[#651C35] p-3 font-semibold text-[#651C35] disabled:opacity-50"
>
Revoke Credit
</button>
</>
)}
</section>
</div>
)}

{message && (
<div className="mt-6 rounded-xl border border-green-300 bg-green-50 p-4 text-green-800">
{message}
</div>
)}

{error && (
<div className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
{error}
</div>
)}

<button
onClick={loadData}
disabled={loading || saving}
className="mt-6 rounded-lg border border-[#B99A63] px-5 py-3 font-semibold text-[#651C35]"
>
Refresh Customers
</button>
</div>
</main>
);
}