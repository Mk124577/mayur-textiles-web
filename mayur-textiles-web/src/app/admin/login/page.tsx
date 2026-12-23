"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
const router = useRouter();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();
setLoading(true);
setError("");

const { error: loginError } =
await supabase.auth.signInWithPassword({
email,
password,
});

if (loginError) {
setError(loginError.message);
setLoading(false);
return;
}

const { data: isAdmin, error: adminError } =
await supabase.rpc("is_admin");

if (adminError || !isAdmin) {
await supabase.auth.signOut();
setError("Access denied. This account is not an administrator.");
setLoading(false);
return;
}

router.push("/admin/dashboard");
}

return (
<main className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-5">
<div className="w-full max-w-md bg-white border border-[#eadfd9] p-8 shadow-sm">
<div className="text-center mb-8">
<h1 className="font-serif text-3xl tracking-widest text-[#6b2338]">
MAYUR TEXTILES
</h1>
<p className="text-xs tracking-widest text-gray-500 mt-3">
PRIVATE OWNER LOGIN
</p>
</div>

<form onSubmit={handleLogin} className="space-y-5">
<div>
<label className="text-sm font-medium">
Owner Email
</label>
<input
type="email"
required
value={email}
onChange={(e) => setEmail(e.target.value)}
className="w-full border border-[#eadfd9] p-3 mt-2 outline-none focus:border-[#6b2338]"
placeholder="Enter your email"
/>
</div>

<div>
<label className="text-sm font-medium">
Password
</label>
<input
type="password"
required
value={password}
onChange={(e) => setPassword(e.target.value)}
className="w-full border border-[#eadfd9] p-3 mt-2 outline-none focus:border-[#6b2338]"
placeholder="Enter your password"
/>
</div>

{error && (
<p className="text-sm text-red-600">{error}</p>
)}

<button
type="submit"
disabled={loading}
className="w-full bg-[#6b2338] text-white py-4 hover:bg-[#48202c] disabled:opacity-50"
>
{loading ? "PLEASE WAIT..." : "OWNER LOGIN"}
</button>
</form>

<p className="text-center text-xs text-gray-400 mt-8">
Authorized Mayur Textiles administrators only.
</p>
</div>
</main>
);
}