
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Customer = {
id: string;
full_name: string | null;
shop_name: string | null;
mobile: string | null;
approval_status: "pending" | "approved" | "rejected";
created_at: string;
};

export default function AdminCustomers() {
const router = useRouter();

const [customers, setCustomers] = useState<Customer[]>([]);
const [loading, setLoading] = useState(true);
const [message, setMessage] = useState("");
const [processingId, setProcessingId] = useState("");

useEffect(() => {
checkAdmin();
}, []);

async function checkAdmin() {
setLoading(true);

const { data: userData } = await supabase.auth.getUser();

if (!userData.user) {
router.replace("/admin/login");
return;
}

const { data: isAdmin, error: adminError } =
await supabase.rpc("is_admin");

if (adminError || !isAdmin) {
router.replace("/admin/login");
return;
}

await loadCustomers();
}

async function loadCustomers() {
setMessage("");

const { data, error } = await supabase
.from("customer_profiles")
.select("*")
.order("created_at", { ascending: false });

if (error) {
setMessage("Could not load customers: " + error.message);
setLoading(false);
return;
}

setCustomers((data || []) as Customer[]);
setLoading(false);
}

async function updateStatus(
customerId: string,
status: "approved" | "rejected"
) {
setProcessingId(customerId);
setMessage("");

const { error } = await supabase
.from("customer_profiles")
.update({ approval_status: status })
.eq("id", customerId);

if (error) {
setMessage("Update failed: " + error.message);
setProcessingId("");
return;
}

setCustomers((previous) =>
previous.map((customer) =>
customer.id === customerId
? { ...customer, approval_status: status }
: customer
)
);

setMessage(
status === "approved"
? "Customer approved successfully."
: "Customer rejected successfully."
);

setProcessingId("");
}

const pending = customers.filter(
(customer) => customer.approval_status === "pending"
);

const approved = customers.filter(
(customer) => customer.approval_status === "approved"
);

const rejected = customers.filter(
(customer) => customer.approval_status === "rejected"
);

if (loading) {
return (
<main className="min-h-screen flex items-center justify-center bg-[#F7F1E7] text-[#651C35]">
Loading customers...
</main>
);
}

return (
<main className="min-h-screen bg-[#F7F1E7] p-4 md:p-8 text-[#25272B]">
<div className="max-w-6xl mx-auto">

<div className="flex flex-wrap justify-between items-center gap-4 mb-8">
<div>
<p className="text-sm text-[#B99A63] font-semibold tracking-widest">
MAYUR TEXTILES
</p>
<h1 className="text-3xl font-bold text-[#651C35]">
Manage Customers
</h1>
<p className="text-gray-600 mt-2">
Approve or reject wholesale customer registrations.
</p>
</div>

<button
onClick={() => router.push("/")}
className="bg-[#651C35] text-white px-5 py-3 rounded-lg"
>
Back to Website
</button>
</div>

<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
<div className="bg-white rounded-xl p-5 shadow-sm">
<p className="text-gray-500">Pending</p>
<h2 className="text-3xl font-bold text-orange-600">
{pending.length}
</h2>
</div>

<div className="bg-white rounded-xl p-5 shadow-sm">
<p className="text-gray-500">Approved</p>
<h2 className="text-3xl font-bold text-green-700">
{approved.length}
</h2>
</div>

<div className="bg-white rounded-xl p-5 shadow-sm">
<p className="text-gray-500">Rejected</p>
<h2 className="text-3xl font-bold text-red-600">
{rejected.length}
</h2>
</div>
</div>

{message && (
<div className="bg-white border border-[#B99A63] rounded-lg p-4 mb-5">
{message}
</div>
)}

<div className="bg-white rounded-xl shadow-sm overflow-hidden">
<div className="p-5 border-b">
<h2 className="text-xl font-bold text-[#651C35]">
Customer Registrations
</h2>
</div>

{customers.length === 0 ? (
<p className="p-6 text-gray-500">
No customer registrations found.
</p>
) : (
<div className="overflow-x-auto">
<table className="w-full text-left">
<thead className="bg-[#651C35] text-white">
<tr>
<th className="p-4">Customer</th>
<th className="p-4">Shop Name</th>
<th className="p-4">Mobile</th>
<th className="p-4">Date</th>
<th className="p-4">Status</th>
<th className="p-4">Actions</th>
</tr>
</thead>

<tbody>
{customers.map((customer) => (
<tr key={customer.id} className="border-b">
<td className="p-4 font-medium">
{customer.full_name || "Not provided"}
</td>

<td className="p-4">
{customer.shop_name || "Not provided"}
</td>

<td className="p-4">
{customer.mobile || "Not provided"}
</td>

<td className="p-4 whitespace-nowrap">
{new Date(customer.created_at).toLocaleDateString("en-IN")}
</td>

<td className="p-4">
<span
className={`px-3 py-1 rounded-full text-sm font-semibold ${
customer.approval_status === "approved"
? "bg-green-100 text-green-800"
: customer.approval_status === "rejected"
? "bg-red-100 text-red-800"
: "bg-orange-100 text-orange-800"
}`}
>
{customer.approval_status.toUpperCase()}
</span>
</td>

<td className="p-4">
<div className="flex flex-wrap gap-2">
<button
onClick={() =>
updateStatus(customer.id, "approved")
}
disabled={
processingId === customer.id ||
customer.approval_status === "approved"
}
className="bg-green-700 text-white px-3 py-2 rounded-lg text-sm disabled:opacity-40"
>
Approve
</button>

<button
onClick={() =>
updateStatus(customer.id, "rejected")
}
disabled={
processingId === customer.id ||
customer.approval_status === "rejected"
}
className="bg-red-600 text-white px-3 py-2 rounded-lg text-sm disabled:opacity-40"
>
Reject
</button>
</div>
</td>
</tr>
))}
</tbody>
</table>
</div>
)}
</div>

<div className="mt-6">
<button
onClick={loadCustomers}
className="border border-[#651C35] text-[#651C35] px-5 py-3 rounded-lg font-semibold"
>
Refresh Customers
</button>
</div>

</div>
</main>
);
}