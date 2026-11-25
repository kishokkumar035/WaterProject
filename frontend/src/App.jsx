import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import WaterCan from "./three/WaterCan";
import OrderForm from "./sections/OrderForm";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";

import {
    Droplets, Truck, ShieldCheck, Leaf, ArrowRight, CheckCircle2, Phone,
    CalendarDays, Mail, MapPin,
} from "lucide-react";

import {
    HowItWorks, PurityProcess, Stats, Testimonials, ServiceAreas, FAQ,
} from "./sections/ExtraSections";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_SETTINGS = {
    siteName: "CanMate",
    siteTagline: ".",
    heroTitle: "Pure Water. Delivered Fresh.",
    heroSubtitle: "Fresh, clean and trusted drinking water delivered straight to your doorstep. Your everyday hydration partner.",
    heroBadge: "Pure hydration, delivered",
    aboutTitle: "Making clean hydration simple for everyone.",
    aboutText: "Our mission is to make reliable drinking water delivery simple, convenient and accessible for every home and business.",
    whatsappNumber: "919000000000",
    contactEmail: "contact@canmate.com",
    contactPhone: "+91 90000 00000",
    upiId: "canmate@upi",
    monthlyPlanPrice: "599",
    footerText: "CanMate Water Delivery Service",
};

const features = [
    { icon: ShieldCheck, title: "Purity Tested", text: "Every drop goes through strict quality checks." },
    { icon: Truck,       title: "Fast Delivery",  text: "Fresh drinking water delivered to your doorstep." },
    { icon: Droplets,    title: "Hygienic Cans",  text: "Sealed and carefully handled water cans." },
    { icon: Leaf,        title: "Eco Friendly",    text: "Reusable cans that help reduce plastic waste." },
];

function App() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        async function loadSettings() {
            try {
                const res = await fetch("/api/settings");
                const data = await res.json();
                if (data.data) setSettings({ ...DEFAULT_SETTINGS, ...data.data });
            } catch { /* use defaults */ }
        }
        async function loadProducts() {
            try {
                const res = await fetch("/api/products");
                const data = await res.json();
                setProducts((data.data || []).filter((p) => p.isAvailable).slice(0, 3));
            } catch { /* use placeholder */ }
        }
        loadSettings();
        loadProducts();
    }, []);

    // GSAP scroll animations
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.utils.toArray(".gsap-fade-up").forEach((el) => {
                gsap.from(el, {
                    opacity: 0, y: 60, duration: 0.8, ease: "power3.out",
                    scrollTrigger: { trigger: el, start: "top 85%" },
                });
            });
            gsap.utils.toArray(".gsap-scale").forEach((el) => {
                gsap.from(el, {
                    opacity: 0, scale: 0.8, duration: 0.6, ease: "back.out(1.7)",
                    scrollTrigger: { trigger: el, start: "top 85%" },
                });
            });
            gsap.utils.toArray(".gsap-left").forEach((el) => {
                gsap.from(el, {
                    opacity: 0, x: -60, duration: 0.8, ease: "power3.out",
                    scrollTrigger: { trigger: el, start: "top 85%" },
                });
            });
            gsap.utils.toArray(".gsap-right").forEach((el) => {
                gsap.from(el, {
                    opacity: 0, x: 60, duration: 0.8, ease: "power3.out",
                    scrollTrigger: { trigger: el, start: "top 85%" },
                });
            });
        });
        return () => ctx.revert();
    }, [products.length, settings.siteName]);

    const productCards = products.length > 0 ? products.map((p) => ({
        name: p.name, price: `₹${p.price}`, tag: "Available Now", wa: true, plan: false
    })) : [
        { name: "20L Water Can",  price: "₹40",   tag: "Most Popular",   desc: "Best for daily home use", wa: true,  plan: false },
        { name: "10L Water Can",  price: "₹25",   tag: "For Small Homes", desc: "Light and easy to carry", wa: true,  plan: false },
        { name: "Monthly Plan",   price: `₹${settings.monthlyPlanPrice}+`, tag: "Best Value", desc: "15–40 cans/month, save up to 20%", plan: true },
    ];

    return (
        <main className="overflow-hidden bg-white">
            <Navbar siteName={settings.siteName} />
            <WhatsAppButton number={settings.whatsappNumber} message={`Hi ${settings.siteName}! I'd like to order water.`} />

            {/* Hero */}
            <section id="home" className="relative flex min-h-screen items-center bg-gradient-to-br from-[#E6F7FF] via-white to-[#DDF8FF] px-6 pt-28">
                <div className="absolute -right-24 top-32 h-96 w-96 rounded-full bg-[#00C2FF]/15 blur-3xl" />
                <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 py-20 md:grid-cols-2">
                    <motion.div initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-sm font-semibold text-[#008EBB]">
                            <Droplets size={16} /> {settings.heroBadge}
                        </span>
                        <h1 className="display-font mt-7 text-5xl font-extrabold leading-tight tracking-tight text-[#0A1F44] md:text-7xl">
                            {settings.heroTitle.split(".")[0]}.<br />
                            {settings.heroTitle.split(".").slice(1).join(".").trim() || "Delivered Fresh."}
                        </h1>
                        <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">{settings.heroSubtitle}</p>
                        <div className="mt-9 flex flex-wrap gap-4">
                            <a href="#order" className="rounded-full bg-[#0A1F44] px-8 py-4 font-bold text-white shadow-xl shadow-blue-900/20 transition hover:-translate-y-1 hover:bg-[#00AEEA]">
                                Order Now <ArrowRight className="ml-2 inline" size={18} />
                            </a>
                            <a href="#products" className="rounded-full border border-[#0A1F44]/15 bg-white px-8 py-4 font-bold text-[#0A1F44] transition hover:bg-[#E6F7FF]">
                                View Plans
                            </a>
                        </div>
                        <div className="mt-12 flex items-center gap-5 text-sm text-slate-500">
                            <span className="flex items-center gap-2"><CheckCircle2 className="text-emerald-500" size={18} /> Quality focused</span>
                            <span className="flex items-center gap-2"><CheckCircle2 className="text-emerald-500" size={18} /> Doorstep delivery</span>
                        </div>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="relative mx-auto w-full max-w-md">
                        <div className="absolute inset-10 rounded-full bg-[#00C2FF]/20 blur-3xl" />
                        <div className="relative z-10"><WaterCan /></div>
                        <div className="absolute bottom-2 left-0 z-20 rounded-2xl border border-white bg-white/90 p-4 shadow-xl backdrop-blur-xl">
                            <p className="font-bold text-[#0A1F44]">Pure hydration</p>
                            <p className="text-xs text-slate-500">Every single day</p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* About */}
            <section id="about" className="mx-auto max-w-7xl px-6 py-28 text-center">
                <p className="font-bold uppercase tracking-[0.25em] text-[#00AEEA]">About {settings.siteName}</p>
                <h2 className="display-font gsap-fade-up mx-auto mt-5 max-w-3xl text-4xl font-bold text-[#0A1F44] md:text-5xl">
                    {settings.aboutTitle}
                </h2>
                <p className="gsap-fade-up mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-500">{settings.aboutText}</p>
            </section>

            {/* Features */}
            <section id="features" className="bg-[#F2FAFE] px-6 py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <p className="font-bold uppercase tracking-[0.25em] text-[#00AEEA]">Why {settings.siteName}</p>
                        <h2 className="display-font gsap-fade-up mt-4 text-4xl font-bold text-[#0A1F44]">Water delivery, done better.</h2>
                    </div>
                    <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((f) => {
                            const Icon = f.icon;
                            return (
                                <motion.div whileHover={{ y: -8 }} key={f.title} className="gsap-scale rounded-3xl border border-white bg-white p-8 shadow-sm transition hover:shadow-xl">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F7FF] text-[#00AEEA]">
                                        <Icon size={28} />
                                    </div>
                                    <h3 className="mt-6 text-xl font-bold text-[#0A1F44]">{f.title}</h3>
                                    <p className="mt-3 leading-7 text-slate-500">{f.text}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Products */}
            <section id="products" className="mx-auto max-w-7xl px-6 py-28">
                <div className="text-center">
                    <p className="font-bold uppercase tracking-[0.25em] text-[#00AEEA]">Our Products</p>
                    <h2 className="display-font gsap-fade-up mt-4 text-4xl font-bold text-[#0A1F44]">Choose your hydration plan.</h2>
                </div>
                <div className="mt-14 grid gap-7 md:grid-cols-3">
                    {productCards.map((product) => (
                        <motion.div whileHover={{ y: -8 }} key={product.name} className={`gsap-scale relative rounded-[30px] border p-9 shadow-lg transition ${
                            product.plan ? "border-[#0A1F44]/20 bg-gradient-to-br from-[#0A1F44] to-[#003B7A] text-white shadow-blue-900/30" : "border-slate-100 bg-white shadow-slate-200/50"
                        }`}>
                            <span className={`rounded-full px-4 py-2 text-xs font-bold ${product.plan ? "bg-white/20 text-white" : "bg-[#E6F7FF] text-[#008EBB]"}`}>
                                {product.tag}
                            </span>
                            {product.plan ? <CalendarDays className="mt-9 text-blue-300" size={40} /> : <Droplets className="mt-9 text-[#00AEEA]" size={40} />}
                            <h3 className="mt-6 text-2xl font-bold">{product.name}</h3>
                            <p className={`mt-1 text-sm ${product.plan ? "text-blue-200" : "text-slate-400"}`}>{product.desc || ""}</p>
                            <p className="mt-4 text-4xl font-extrabold">{product.price}</p>
                            <p className={`mt-2 text-sm ${product.plan ? "text-blue-200" : "text-slate-500"}`}>{product.plan ? "per month" : "per can"}</p>
                            {product.wa && (
                                <a href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hi ${settings.siteName}! I'd like to order ${product.name}.`)}`} target="_blank" rel="noreferrer"
                                   className="mt-8 flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 font-bold text-white transition hover:bg-[#1ebe59]">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                                    Order on WhatsApp
                                </a>
                            )}
                            {product.plan && (
                                <a href="#order" className="mt-8 flex items-center justify-center gap-2 rounded-full bg-white py-3.5 font-bold text-[#0A1F44] transition hover:bg-blue-50">
                                    <CalendarDays size={16} /> View Plans
                                </a>
                            )}
                            {!product.wa && !product.plan && (
                                <a href="#order" className="mt-8 block rounded-full bg-[#0A1F44] py-4 text-center font-bold text-white transition hover:bg-[#00AEEA]">Order Now</a>
                            )}
                        </motion.div>
                    ))}
                </div>
            </section>

            <HowItWorks />
            <PurityProcess />
            <Stats />
            <Testimonials />
            <ServiceAreas />
            <FAQ />
            <OrderForm />

            {/* Contact */}
            <section id="contact" className="bg-[#E6F7FF] px-6 py-24">
                <div className="mx-auto max-w-4xl rounded-[35px] bg-[#0A1F44] p-10 text-center text-white md:p-16">
                    <Droplets className="mx-auto text-[#00C2FF]" size={45} />
                    <h2 className="display-font mt-6 text-4xl font-bold">Stay fresh. Stay hydrated.</h2>
                    <p className="mt-5 text-blue-100">Your next water delivery is just one message away.</p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-blue-200">
                        <span className="flex items-center gap-2"><Mail size={15} /> {settings.contactEmail}</span>
                        <span className="flex items-center gap-2"><Phone size={15} /> {settings.contactPhone}</span>
                    </div>
                    <a href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hi ${settings.siteName}! I'd like to order water.`)}`} target="_blank" rel="noreferrer"
                       className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#3DF5C8] px-8 py-4 font-bold text-[#0A1F44]">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                        Order on WhatsApp
                    </a>
                </div>
            </section>

            <Footer siteName={settings.siteName} footerText={settings.footerText} />
        </main>
    );
}

export default App;
