import Link from "next/link";

const phone = "918949977928";
const email = "Mayur.kothari44@gmail.com";

const mapUrl =
"https://www.google.com/maps/dir/?api=1&destination=72RF%2BV34%2C+Jodhpur%2C+Rajasthan%2C+India";

const locationUrl =
"https://maps.app.goo.gl/82fWxxY7jCbFQ7ad8?g_st=ic";

export default function AboutPage() {
return (
<main className="min-h-screen bg-[#F5F1E8] text-[#183126]">

{/* HEADER */}
<header className="bg-[#123D2B] text-white shadow-lg">
<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">

<Link href="/" className="leading-tight">
<h1 className="font-serif text-2xl font-bold tracking-wide">
MAYURTEXTILES
</h1>
<p className="mt-1 text-xs tracking-[0.2em] text-[#D6C5A3]">
WHOLESALE FASHION
</p>
</Link>

<nav className="flex flex-wrap items-center gap-5 text-sm">
<Link href="/" className="hover:text-[#D6C5A3]">
Home
</Link>

<Link href="/products" className="hover:text-[#D6C5A3]">
Products
</Link>

<Link href="/about" className="font-semibold text-[#D6C5A3]">
About Us
</Link>

<Link href="/login" className="hover:text-[#D6C5A3]">
Login
</Link>

<Link
href="/cart"
className="rounded-full border border-[#D6C5A3] px-4 py-2 hover:bg-[#D6C5A3] hover:text-[#123D2B]"
>
My Cart
</Link>
</nav>

</div>
</header>

{/* HERO */}
<section className="bg-[#123D2B] px-5 py-20 text-center text-white">

<p className="text-sm uppercase tracking-[0.3em] text-[#D6C5A3]">
Welcome to
</p>

<h2 className="mt-5 font-serif text-4xl font-bold md:text-6xl">
MAYURTEXTILES
</h2>

<div className="mx-auto my-6 h-px w-24 bg-[#D6C5A3]" />

<p className="mx-auto max-w-2xl text-lg leading-8 text-white/80">
Your wholesale destination for beautiful girls ethnic wear
and stylish Palazzo sets.
</p>

<Link
href="/products"
className="mt-8 inline-block rounded-full bg-[#D6C5A3] px-8 py-4 font-semibold text-[#123D2B] hover:bg-white"
>
Explore Our Collection →
</Link>

</section>

{/* OUR STORY */}
<section className="mx-auto max-w-6xl px-5 py-16">

<div className="text-center">
<p className="text-sm uppercase tracking-[0.25em] text-[#78907E]">
About Our Business
</p>

<h2 className="mt-3 font-serif text-3xl font-bold text-[#123D2B] md:text-4xl">
Our Story
</h2>
</div>

<div className="mt-10 rounded-3xl border border-[#D6C5A3] bg-white p-7 shadow-sm md:p-12">

<p className="text-lg leading-9 text-[#526458]">
MAYURTEXTILES is a wholesale clothing business based in
Jodhpur, Rajasthan. We specialise in girls ethnic wear
and Palazzo sets.
</p>

<p className="mt-5 text-lg leading-9 text-[#526458]">
Our aim is to make wholesale shopping convenient for
retailers by providing an online catalogue, customer
accounts and an easy order management experience.
</p>

<p className="mt-5 text-lg leading-9 text-[#526458]">
We welcome wholesale enquiries from retailers and
businesses across India.
</p>

</div>

</section>

{/* SHOP AND OWNER DETAILS */}
<section className="bg-[#E8E1D3] px-5 py-16">

<div className="mx-auto max-w-6xl">

<div className="text-center">
<p className="text-sm uppercase tracking-[0.25em] text-[#56715F]">
Visit or Contact Us
</p>

<h2 className="mt-3 font-serif text-3xl font-bold text-[#123D2B] md:text-4xl">
Shop & Owner Details
</h2>
</div>

<div className="mt-10 grid gap-6 md:grid-cols-2">

{/* SHOP ADDRESS */}
<div className="rounded-3xl border border-[#D6C5A3] bg-white p-8 shadow-sm">

<div className="text-3xl">📍</div>

<h3 className="mt-4 font-serif text-2xl font-bold text-[#123D2B]">
Our Shop Location
</h3>

<p className="mt-5 leading-8 text-[#526458]">
MAYURTEXTILES
<br />
Shastri Nagar, Rawaton Ka Bass
<br />
Jodhpur, Rajasthan
<br />
India - 342001
</p>

<div className="mt-4 rounded-xl bg-[#F5F1E8] p-4">
<p className="text-xs font-semibold uppercase tracking-wider text-[#78907E]">
Google Maps Plus Code
</p>
<p className="mt-2 font-semibold text-[#123D2B]">
72RF+V34 Jodhpur, Rajasthan
</p>
</div>

<div className="mt-7 flex flex-col gap-3">

<a
href={mapUrl}
target="_blank"
rel="noopener noreferrer"
className="rounded-full bg-[#123D2B] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#1C523B]"
>
Get Shop Directions →
</a>

<a
href={locationUrl}
target="_blank"
rel="noopener noreferrer"
className="rounded-full border border-[#123D2B] px-6 py-4 text-center font-semibold text-[#123D2B] transition hover:bg-[#F5F1E8]"
>
View Shop Location on Google Maps
</a>

</div>

</div>

{/* OWNER DETAILS */}
<div className="rounded-3xl border border-[#D6C5A3] bg-white p-8 shadow-sm">

<div className="text-3xl">👤</div>

<h3 className="mt-4 font-serif text-2xl font-bold text-[#123D2B]">
Owner Information
</h3>

<p className="mt-5 text-sm text-[#78907E]">
BUSINESS OWNER
</p>

<p className="mt-1 text-xl font-bold text-[#123D2B]">
MAYUR KOTHARI
</p>

<div className="mt-7 space-y-5">

<div>
<p className="text-sm text-[#78907E]">
Phone Number
</p>
<a
href={`tel:+${phone}`}
className="mt-1 inline-block font-semibold text-[#123D2B] hover:text-[#B99A63]"
>
+91 8949977928
</a>
</div>

<div>
<p className="text-sm text-[#78907E]">
Email Address
</p>
<a
href={`mailto:${email}`}
className="mt-1 inline-block break-all font-semibold text-[#123D2B] hover:text-[#B99A63]"
>
{email}
</a>
</div>

</div>

<div className="mt-8 flex flex-wrap gap-3">

<a
href={`https://wa.me/${phone}`}
target="_blank"
rel="noopener noreferrer"
className="rounded-full bg-[#123D2B] px-6 py-3 font-semibold text-white hover:bg-[#1C523B]"
>
WhatsApp Us
</a>

<a
href={`tel:+${phone}`}
className="rounded-full border border-[#123D2B] px-6 py-3 font-semibold text-[#123D2B] hover:bg-[#F5F1E8]"
>
Call Us
</a>

</div>

</div>

</div>

</div>

</section>

{/* WHOLESALE INFORMATION */}
<section className="px-5 py-16">

<div className="mx-auto max-w-5xl text-center">

<p className="text-sm uppercase tracking-[0.25em] text-[#78907E]">
Wholesale With Us
</p>

<h2 className="mt-4 font-serif text-3xl font-bold text-[#123D2B] md:text-4xl">
Our Wholesale Promise
</h2>

<div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">

<div className="rounded-2xl border border-[#D6C5A3] bg-white p-6">
<p className="text-3xl font-bold text-[#123D2B]">6+</p>
<p className="mt-2 text-sm text-[#526458]">
Minimum 6 Pieces
</p>
</div>

<div className="rounded-2xl border border-[#D6C5A3] bg-white p-6">
<p className="text-3xl">🇮🇳</p>
<p className="mt-2 text-sm text-[#526458]">
Shipping Across India
</p>
</div>

<div className="rounded-2xl border border-[#D6C5A3] bg-white p-6">
<p className="text-3xl">✦</p>
<p className="mt-2 text-sm text-[#526458]">
Wholesale Fashion
</p>
</div>

</div>

<Link
href="/products"
className="mt-10 inline-block rounded-full bg-[#123D2B] px-9 py-4 font-semibold text-white hover:bg-[#1C523B]"
>
Browse Our Products →
</Link>

</div>

</section>

{/* FOOTER */}
<footer className="bg-[#123D2B] px-5 py-10 text-white">

<div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">

<div>
<h3 className="font-serif text-2xl font-bold">
MAYURTEXTILES
</h3>

<p className="mt-3 text-sm leading-7 text-white/70">
Girls Ethnic Wear & Palazzo Sets.
<br />
Wholesale Fashion from Jodhpur.
</p>
</div>

<div>
<h3 className="font-semibold text-[#D6C5A3]">
Quick Links
</h3>

<div className="mt-4 flex flex-col gap-3 text-sm text-white/80">
<Link href="/" className="hover:text-[#D6C5A3]">
Home
</Link>

<Link href="/products" className="hover:text-[#D6C5A3]">
Products
</Link>

<Link href="/about" className="hover:text-[#D6C5A3]">
About Us
</Link>

<Link href="/login" className="hover:text-[#D6C5A3]">
Customer Login
</Link>

<Link href="/cart" className="hover:text-[#D6C5A3]">
My Cart
</Link>
</div>
</div>

<div>
<h3 className="font-semibold text-[#D6C5A3]">
Contact Us
</h3>

<p className="mt-4 text-sm leading-7 text-white/70">
+91 8949977928
<br />
Mayur.kothari44@gmail.com
<br />
Jodhpur, Rajasthan, India
</p>

<a
href={mapUrl}
target="_blank"
rel="noopener noreferrer"
className="mt-3 inline-block text-sm font-semibold text-[#D6C5A3] hover:text-white"
>
Get Shop Directions →
</a>
</div>

</div>

<div className="mx-auto mt-10 max-w-6xl border-t border-white/20 pt-6 text-center text-xs text-white/60">
© 2026 MAYURTEXTILES. All Rights Reserved.
</div>

</footer>

</main>
);
}

