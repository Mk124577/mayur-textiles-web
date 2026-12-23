"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function CustomerLogin() {
const router = useRouter();

const [isRegister, setIsRegister] = useState(false);
const [name, setName] = useState("");
const [shop, setShop] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [mobile, setMobile] = useState("");
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();
setLoading(true);
setMessage("");

if (isRegister) {
const { error } = await supabase.auth.signUp({
email,
password,
options: {
data: {
full_name: name,
shop_name: shop,
mobile: mobile,
},
},
});

if (error) {
setMessage(error.message);
} else {
setMessage("Registration successful! Check your email to verify your account.");
}
} else {
const { error } = await supabase.auth.signInWithPassword({
email,
password,
});

if (error) {
setMessage(error.message);
} else {
router.push("/");
}
}

setLoading(false);
}

return (
<main className="min-h-screen bg-[#F7F1E7] flex items-center justify-center p-5">
<div className="w-full max-w-md bg-white border border-[#B99A63]/40 shadow-xl p-8">

<div className="text-center mb-8">
<h1 className="text-3xl font-serif tracking-widest text-[#651C35]">
MAYUR TEXTILES
</h1>
<p className="text-xs tracking-[3px] text-gray-500 mt-3">
WHOLESALE FASHION
</p>
<p className="text-sm text-gray-600 mt-5">
{isRegister
? "Create your wholesale customer account"
: "Welcome back to your wholesale account"}
</p>
</div>

<form onSubmit={handleSubmit} className="space-y-4">

{isRegister && (
<>
<input
required
placeholder="Your Full Name"
value={name}
onChange={(e) => setName(e.target.value)}
className="w-full border p-3"
/>

<input
required
placeholder="Shop / Business Name"
value={shop}
onChange={(e) => setShop(e.target.value)}
className="w-full border p-3"
/>

<input
required
type="tel"
placeholder="10-digit Mobile Number"
value={mobile}
onChange={(e) => setMobile(e.target.value)}
pattern="[6-9][0-9]{9}"
className="w-full border p-3"
/>
</>
)}

<input
required
type="email"
placeholder="Email Address"
value={email}
onChange={(e) => setEmail(e.target.value)}
className="w-full border p-3"
/>

<input
required
type="password"
minLength={6}
placeholder="Password (minimum 6 characters)"
value={password}
onChange={(e) => setPassword(e.target.value)}
className="w-full border p-3"
/>

{message && (
<p className="text-sm text-[#651C35]">{message}</p>
)}

<button
type="submit"
disabled={loading}
className="w-full bg-[#651C35] text-white py-4 tracking-widest hover:bg-[#48202C] disabled:opacity-50"
>
{loading
? "PLEASE WAIT..."
: isRegister
? "CREATE ACCOUNT"
: "CUSTOMER LOGIN"}
</button>
</form>

<div className="text-center mt-6">
<button
type="button"
onClick={() => {
setIsRegister(!isRegister);
setMessage("");
}}
className="text-sm text-[#651C35] underline"
>
{isRegister
? "Already have an account? Login"
: "New wholesale customer? Register here"}
</button>
</div>

<p className="text-center text-xs text-gray-400 mt-8">
Wholesale customers only · Mayur Textiles
</p>
</div>
</main>
);
}