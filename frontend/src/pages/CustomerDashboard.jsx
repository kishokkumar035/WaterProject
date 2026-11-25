import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplets, Package, Clock, CheckCircle2, XCircle, Truck,
  LogOut, User, Star, MapPin, Phone, Mail, Pencil, X, Check,
  AlertCircle, RefreshCw, Eye, MessageSquare, ShoppingBag,
  TrendingUp, ShoppingCart, Plus, Minus, Trash2, ArrowRight,
  PartyPopper, ChevronDown,
} from "lucide-react";

const API = "/api";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n || 0));

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "";

const STATUS_CFG = {
  PENDING:          { label: "Pending",         color: "text-amber-600",   bg: "bg-amber-50",   border: "border-amber-200",   icon: Clock,        step: 1 },
  CONFIRMED:        { label: "Confirmed",        color: "text-blue-600",    bg: "bg-blue-50",    border: "border-blue-200",    icon: CheckCircle2, step: 2 },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "text-violet-600",  bg: "bg-violet-50",  border: "border-violet-200",  icon: Truck,        step: 3 },
  DELIVERED:        { label: "Delivered",        color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", icon: CheckCircle2, step: 4 },
  CANCELLED:        { label: "Cancelled",        color: "text-red-600",     bg: "bg-red-50",     border: "border-red-200",     icon: XCircle,      step: 0 },
};

const STEPS = ["PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED"];

// ─────────────────────────────────────────────────────────────────────────────
// Tiny helpers
// ─────────────────────────────────────────────────────────────────────────────
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let cur = 0;
    const end = Number(value);
    if (!end) return;
    const step = end / (700 / 16);
    const t = setInterval(() => {
      cur += step;
      if (cur >= end) { setDisplay(end); clearInterval(t); }
      else setDisplay(Math.floor(cur));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{display.toLocaleString("en-IN")}</span>;
}

function TrackingBar({ status }) {
  if (status === "CANCELLED") return (
    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
      <XCircle size={13} /> Cancelled
    </div>
  );
  const cur = STATUS_CFG[status]?.step ?? 1;
  return (
    <div className="flex items-center gap-1">
      {STEPS.map((s, i) => {
        const done   = cur > i + 1;
        const active = cur === i + 1;
        return (
          <div key={s} className="flex items-center gap-1">
            <motion.div
              animate={{ scale: active ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.6, repeat: active ? Infinity : 0, repeatDelay: 1.5 }}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold
                ${done ? "bg-emerald-500 text-white" : active ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-400"}`}
            >
              {done ? <Check size={10} /> : i + 1}
            </motion.div>
            {i < STEPS.length - 1 && (
              <div className={`h-1 w-6 rounded-full ${done ? "bg-emerald-400" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Toast({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className={`flex items-center gap-3 rounded-2xl px-5 py-3 text-sm font-semibold shadow-2xl
              ${t.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
          >
            {t.type === "success" ? <Check size={15} /> : <AlertCircle size={15} />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Order success screen
// ─────────────────────────────────────────────────────────────────────────────
function OrderSuccess({ order, onDone }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-[300] flex items-center justify-center bg-gradient-to-br from-[#0A1F44] to-[#0062C3] p-6"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"
        >
          <PartyPopper size={38} className="text-emerald-600" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h2 className="mt-5 text-2xl font-extrabold text-slate-900">Order Placed! 🎉</h2>
          <p className="mt-2 text-slate-500">Your water is on the way.</p>

          <div className="mt-6 rounded-2xl bg-slate-50 px-6 py-5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Order ID</span>
              <span className="font-extrabold text-[#0A1F44]">#{order.id}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-sm text-slate-500">Total Amount</span>
              <span className="font-extrabold text-emerald-600">{fmt(order.totalAmount)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-sm text-slate-500">Status</span>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600">
                PENDING → Being Processed
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-sm text-slate-500">Placed At</span>
              <span className="text-sm font-semibold text-slate-700">
                {fmtDate(order.createdAt)} {fmtTime(order.createdAt)}
              </span>
            </div>
          </div>

          {/* Mini tracking bar */}
          <div className="mt-5 flex flex-col items-center gap-2">
            <p className="text-xs text-slate-400">Delivery progress</p>
            <TrackingBar status="PENDING" />
          </div>

          <button
            onClick={onDone}
            className="mt-6 w-full rounded-2xl bg-[#0A1F44] py-3.5 font-bold text-white hover:bg-blue-700 transition"
          >
            Go to My Orders
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────────────────────────────────────
export default function CustomerDashboard() {
  const navigate = useNavigate();

  const [customer, setCustomer]   = useState(null);
  const [orders, setOrders]       = useState([]);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [toasts, setToasts]       = useState([]);
  const toastId = useRef(0);

  const [tab, setTab]             = useState("shop");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingId, setCancellingId]   = useState(null);

  // Cart
  const [cart, setCart]           = useState({});   // { productId: quantity }
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutAddr, setCheckoutAddr] = useState("");
  const [placing, setPlacing]     = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  // Profile
  const [editMode, setEditMode]   = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", address: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  // Feedback
  const [fbForm, setFbForm]       = useState({ rating: 5, message: "" });
  const [sendingFb, setSendingFb] = useState(false);
  const [myFeedbacks, setMyFeedbacks] = useState([]);

  function toast(message, type = "success") {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }

  // ── Load ──────────────────────────────────────────────────────────────
  async function load(keepTab) {
    setLoading(true);
    try {
      const [authRes, ordersRes, productsRes] = await Promise.all([
        fetch(`${API}/auth/me`, { credentials: "include" }),
        fetch(`${API}/orders/my-orders`, { credentials: "include" }),
        fetch(`${API}/products`),
      ]);
      if (!authRes.ok) { navigate("/login", { replace: true }); return; }
      const authData = await authRes.json();
      if (authData.user?.role !== "CUSTOMER") { navigate("/login", { replace: true }); return; }
      setCustomer(authData.user);
      setProfileForm({ name: authData.user.name || "", phone: authData.user.phone || "", address: authData.user.address || "" });
      setCheckoutAddr(authData.user.address || "");
      const od = await ordersRes.json(); setOrders(od.data || []);
      const pd = await productsRes.json(); setProducts(pd.data || []);
    } catch { navigate("/login", { replace: true }); }
    finally { setLoading(false); }
  }

  async function loadFeedbacks() {
    try {
      const r = await fetch(`${API}/feedback/my`, { credentials: "include" });
      const d = await r.json(); setMyFeedbacks(d.data || []);
    } catch { /* silent */ }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => { if (tab === "feedback") loadFeedbacks(); }, [tab]);

  // ── Cart helpers ──────────────────────────────────────────────────────
  function cartAdd(productId) {
    setCart((c) => ({ ...c, [productId]: (c[productId] || 0) + 1 }));
  }
  function cartDec(productId) {
    setCart((c) => {
      const qty = (c[productId] || 0) - 1;
      if (qty <= 0) { const n = { ...c }; delete n[productId]; return n; }
      return { ...c, [productId]: qty };
    });
  }
  function cartRemove(productId) {
    setCart((c) => { const n = { ...c }; delete n[productId]; return n; });
  }

  const cartItems = Object.entries(cart).map(([pid, qty]) => {
    const p = products.find((x) => x.id === Number(pid));
    return p ? { product: p, qty } : null;
  }).filter(Boolean);

  const cartTotal = cartItems.reduce((s, { product, qty }) => s + product.price * qty, 0);
  const cartCount = Object.values(cart).reduce((s, v) => s + v, 0);

  // ── Place order ────────────────────────────────────────────────────────
  async function placeOrder(e) {
    e.preventDefault();
    if (!checkoutAddr.trim()) { setCheckoutError("Delivery address is required"); return; }
    if (cartItems.length === 0) { setCheckoutError("Cart is empty"); return; }
    setCheckoutError("");
    setPlacing(true);
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliveryAddress: checkoutAddr.trim(),
          items: cartItems.map(({ product, qty }) => ({ productId: product.id, quantity: qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order failed");
      setCart({});
      setCheckoutOpen(false);
      setSuccessOrder(data.data);
      await load();
    } catch (err) {
      setCheckoutError(err.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  }

  // ── Cancel order ──────────────────────────────────────────────────────
  async function cancelOrder(orderId) {
    if (!window.confirm("Cancel this order?")) return;
    setCancellingId(orderId);
    try {
      const res = await fetch(`${API}/orders/${orderId}/cancel`, { method: "PATCH", credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: "CANCELLED" } : o));
      if (selectedOrder?.id === orderId) setSelectedOrder((o) => ({ ...o, status: "CANCELLED" }));
      toast("Order cancelled");
    } catch (err) { toast(err.message || "Could not cancel", "error"); }
    finally { setCancellingId(null); }
  }

  // ── Profile save ──────────────────────────────────────────────────────
  async function saveProfile() {
    setSavingProfile(true);
    try {
      const res = await fetch(`${API}/auth/me`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setCustomer(data.user); setEditMode(false); toast("Profile updated!");
    } catch (err) { toast(err.message || "Update failed", "error"); }
    finally { setSavingProfile(false); }
  }

  // ── Feedback ──────────────────────────────────────────────────────────
  async function submitFeedback(e) {
    e.preventDefault();
    if (!fbForm.message.trim()) return;
    setSendingFb(true);
    try {
      const res = await fetch(`${API}/feedback`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fbForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setFbForm({ rating: 5, message: "" });
      await loadFeedbacks();
      toast("Thank you for your feedback! 💧");
    } catch (err) { toast(err.message || "Feedback failed", "error"); }
    finally { setSendingFb(false); }
  }

  // ── Summary stats ─────────────────────────────────────────────────────
  const totalOrders = orders.length;
  const delivered   = orders.filter((o) => o.status === "DELIVERED").length;
  const active      = orders.filter((o) => ["PENDING","CONFIRMED","OUT_FOR_DELIVERY"].includes(o.status)).length;
  const totalSpent  = orders.filter((o) => o.status === "DELIVERED").reduce((s,o) => s + o.totalAmount, 0);

  // ── Loading ───────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#0A1F44] to-[#003B7A]">
      <motion.div animate={{ scale: [1,1.2,1], opacity:[0.6,1,0.6] }} transition={{ duration:1.4, repeat:Infinity }}>
        <Droplets size={52} className="text-[#00C2FF]" />
      </motion.div>
      <p className="mt-4 text-sm font-semibold text-blue-200">Loading your portal…</p>
    </div>
  );

  const TABS = [
    { id: "shop",     label: "Shop",       icon: ShoppingBag  },
    { id: "orders",   label: "My Orders",  icon: Package      },
    { id: "profile",  label: "Profile",    icon: User         },
    { id: "feedback", label: "Feedback",   icon: MessageSquare},
  ];

  return (
    <div className="min-h-screen bg-[#F0F7FF]">
      <Toast toasts={toasts} />

      {/* Success overlay */}
      <AnimatePresence>
        {successOrder && (
          <OrderSuccess
            order={successOrder}
            onDone={() => { setSuccessOrder(null); setTab("orders"); }}
          />
        )}
      </AnimatePresence>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#003B7A] p-2.5 text-white shadow-lg">
              <Droplets size={20} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0A1F44]">CanMate</h1>
              <p className="text-[10px] text-slate-400">Customer Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Cart badge */}
            <button
              onClick={() => { setTab("shop"); setCheckoutOpen(cartCount > 0); }}
              className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition"
            >
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0A1F44] text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">{customer?.name}</p>
              <p className="text-xs text-slate-400">{customer?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-sm font-bold text-white shadow">
              {customer?.name?.[0]?.toUpperCase()}
            </div>
            <button
              onClick={() => navigate("/login", { replace: true })}
              className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition"
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">

        {/* ── Hero banner ──────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0A1F44] via-[#003B7A] to-[#0062C3] px-7 py-7 shadow-2xl shadow-blue-900/30"
        >
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
          <div className="absolute -bottom-10 right-24 h-36 w-36 rounded-full bg-[#00C2FF]/10" />
          <div className="relative">
            <p className="text-sm font-semibold text-blue-200">Welcome back,</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-white sm:text-3xl">{customer?.name} 👋</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                { label:"Total Orders", val: totalOrders, icon: ShoppingBag  },
                { label:"Active",       val: active,      icon: Truck        },
                { label:"Delivered",    val: delivered,   icon: CheckCircle2 },
                { label:"Total Spent",  val: fmt(totalSpent), raw: true, icon: TrendingUp },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                  <s.icon size={14} className="text-blue-200" />
                  <div>
                    <p className="text-[10px] text-blue-200">{s.label}</p>
                    <p className="text-sm font-bold text-white">{s.raw ? s.val : <AnimatedNumber value={s.val} />}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Tab bar ──────────────────────────────────────────────── */}
        <div className="mb-6 flex gap-2 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm border border-slate-100">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex flex-1 min-w-max items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all
                ${tab === t.id ? "bg-[#0A1F44] text-white shadow-md" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
            >
              <t.icon size={15} />
              {t.label}
              {t.id === "shop" && cartCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Tab content ──────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >

            {/* ══ SHOP ═════════════════════════════════════════════════ */}
            {tab === "shop" && (
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">Water Products</h2>
                    <p className="text-sm text-slate-400">Add items to your cart and place your order.</p>
                  </div>
                  {cartCount > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setCheckoutOpen(true)}
                      className="flex items-center gap-2 rounded-2xl bg-[#0A1F44] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 hover:bg-blue-700"
                    >
                      <ShoppingCart size={15} />
                      Checkout ({cartCount})
                      <ArrowRight size={14} />
                    </motion.button>
                  )}
                </div>

                {products.length === 0 ? (
                  <div className="flex flex-col items-center py-20 text-slate-400">
                    <Package size={40} />
                    <p className="mt-3 text-sm">No products available right now.</p>
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {products.map((p, i) => {
                      const qty = cart[p.id] || 0;
                      const oos = p.stock === 0 || !p.isAvailable;
                      return (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          whileHover={!oos ? { y: -5, boxShadow: "0 24px 48px rgba(10,31,68,0.13)" } : {}}
                          className={`relative overflow-hidden rounded-3xl border bg-white p-6 shadow-sm transition-shadow
                            ${qty > 0 ? "border-blue-300 ring-2 ring-blue-100" : "border-slate-100"}`}
                        >
                          {qty > 0 && (
                            <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#0A1F44] text-[10px] font-extrabold text-white">
                              {qty}
                            </div>
                          )}

                          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-50 opacity-70" />

                          <div className="relative">
                            <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#0062C3] p-3 text-white shadow-md w-fit">
                              <Droplets size={26} />
                            </div>

                            <h3 className="font-bold text-slate-800">{p.name}</h3>
                            <p className="mt-0.5 text-2xl font-extrabold text-[#0A1F44]">{fmt(p.price)}</p>

                            <div className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold
                              ${p.stock === 0 ? "bg-red-50 text-red-600" : p.stock <= 5 ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>
                              {p.stock === 0 ? "Out of Stock" : p.stock <= 5 ? `Only ${p.stock} left` : `${p.stock} in stock`}
                            </div>

                            <div className="mt-4">
                              {oos ? (
                                <div className="rounded-2xl bg-slate-100 py-2.5 text-center text-sm font-semibold text-slate-400">
                                  Unavailable
                                </div>
                              ) : qty === 0 ? (
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => cartAdd(p.id)}
                                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0A1F44] py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition"
                                >
                                  <ShoppingCart size={15} /> Add to Cart
                                </motion.button>
                              ) : (
                                <div className="flex items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-blue-50 p-1">
                                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => cartDec(p.id)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm hover:bg-blue-100">
                                    <Minus size={15} />
                                  </motion.button>
                                  <span className="min-w-[2rem] text-center text-sm font-extrabold text-[#0A1F44]">{qty}</span>
                                  <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => qty < p.stock ? cartAdd(p.id) : null}
                                    disabled={qty >= p.stock}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1F44] text-white shadow-sm hover:bg-blue-700 disabled:opacity-40"
                                  >
                                    <Plus size={15} />
                                  </motion.button>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ══ ORDERS ══════════════════════════════════════════════ */}
            {tab === "orders" && (
              <div className="space-y-3">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-800">My Orders</h2>
                  <button onClick={() => load(true)} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50">
                    <RefreshCw size={12} /> Refresh
                  </button>
                </div>

                {orders.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center rounded-3xl bg-white py-20 shadow-sm border border-slate-100"
                  >
                    <Droplets size={44} className="text-blue-200" />
                    <p className="mt-4 font-bold text-slate-700">No orders yet</p>
                    <button onClick={() => setTab("shop")} className="mt-4 rounded-2xl bg-[#0A1F44] px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                      Start Shopping
                    </button>
                  </motion.div>
                ) : (
                  orders.map((order, i) => {
                    const cfg = STATUS_CFG[order.status] || STATUS_CFG.PENDING;
                    const Icon = cfg.icon;
                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-mono font-bold text-slate-600">
                                #{order.id}
                              </span>
                              <span className="text-xs text-slate-400">{fmtDate(order.createdAt)}</span>
                            </div>
                            <p className="mt-1.5 text-xl font-extrabold text-[#0A1F44]">{fmt(order.totalAmount)}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{order.items?.length || 0} item(s)</p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                              <Icon size={11} /> {cfg.label}
                            </span>
                            <TrackingBar status={order.status} />
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition"
                          >
                            <Eye size={12} /> View Details
                          </button>
                          {order.status === "PENDING" && (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              disabled={cancellingId === order.id}
                              onClick={() => cancelOrder(order.id)}
                              className="flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                            >
                              {cancellingId === order.id ? <RefreshCw size={11} className="animate-spin" /> : <XCircle size={11} />}
                              Cancel Order
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}

            {/* ══ PROFILE ═════════════════════════════════════════════ */}
            {tab === "profile" && (
              <div className="mx-auto max-w-xl">
                <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
                  <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-800">My Profile</h2>
                    {!editMode && (
                      <button onClick={() => setEditMode(true)} className="flex items-center gap-2 rounded-xl bg-[#0A1F44] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                        <Pencil size={13} /> Edit
                      </button>
                    )}
                  </div>
                  <div className="mb-6 flex flex-col items-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-3xl font-extrabold text-white shadow-xl shadow-blue-900/25">
                      {customer?.name?.[0]?.toUpperCase()}
                    </div>
                    <p className="mt-3 font-bold text-slate-800">{customer?.name}</p>
                    <p className="text-sm text-slate-400">{customer?.email}</p>
                  </div>
                  <AnimatePresence mode="wait">
                    {editMode ? (
                      <motion.div key="edit" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} className="space-y-4">
                        {[
                          { label:"Full Name", key:"name",    icon:User    },
                          { label:"Phone",     key:"phone",   icon:Phone   },
                          { label:"Address",   key:"address", icon:MapPin  },
                        ].map((f) => (
                          <div key={f.key}>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-600">{f.label}</label>
                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                              <f.icon size={15} className="text-slate-400" />
                              <input type="text" value={profileForm[f.key]} onChange={(e) => setProfileForm((p) => ({ ...p, [f.key]: e.target.value }))} className="w-full py-3 text-sm outline-none" />
                            </div>
                          </div>
                        ))}
                        <div className="flex gap-3 pt-1">
                          <button onClick={saveProfile} disabled={savingProfile} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
                            {savingProfile ? <RefreshCw size={13} className="animate-spin" /> : <Check size={13} />}
                            {savingProfile ? "Saving…" : "Save Changes"}
                          </button>
                          <button onClick={() => setEditMode(false)} className="rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div key="view" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} className="space-y-3">
                        {[
                          { label:"Email",   val:customer?.email,                  icon:Mail    },
                          { label:"Phone",   val:customer?.phone   || "Not set",   icon:Phone   },
                          { label:"Address", val:customer?.address || "Not set",   icon:MapPin  },
                        ].map((f) => (
                          <div key={f.label} className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
                            <f.icon size={15} className="mt-0.5 shrink-0 text-blue-600" />
                            <div>
                              <p className="text-xs text-slate-400">{f.label}</p>
                              <p className="text-sm font-semibold text-slate-700">{f.val}</p>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* ══ FEEDBACK ═════════════════════════════════════════════ */}
            {tab === "feedback" && (
              <div className="mx-auto max-w-xl space-y-5">
                <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
                  <h2 className="mb-5 text-lg font-bold text-slate-800">Share Your Feedback</h2>
                  <form onSubmit={submitFeedback} className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-600">Rating</label>
                      <div className="flex gap-2">
                        {[1,2,3,4,5].map((n) => (
                          <motion.button key={n} type="button" whileTap={{ scale:0.85 }} onClick={() => setFbForm((f) => ({ ...f, rating:n }))} className={`${n <= fbForm.rating ? "text-amber-400" : "text-slate-200"}`}>
                            <Star size={28} fill={n <= fbForm.rating ? "currentColor" : "none"} />
                          </motion.button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-slate-600">Message</label>
                      <textarea value={fbForm.message} onChange={(e) => setFbForm((f) => ({ ...f, message:e.target.value }))} rows={4} required placeholder="Tell us about your experience…" className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                    </div>
                    <motion.button whileTap={{ scale:0.97 }} type="submit" disabled={sendingFb} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-3.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
                      {sendingFb ? <RefreshCw size={14} className="animate-spin" /> : <MessageSquare size={14} />}
                      {sendingFb ? "Sending…" : "Submit Feedback"}
                    </motion.button>
                  </form>
                </div>
                {myFeedbacks.length > 0 && (
                  <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
                    <h3 className="mb-4 font-bold text-slate-800">Your Previous Feedback</h3>
                    <div className="space-y-3">
                      {myFeedbacks.map((fb, i) => (
                        <motion.div key={fb.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-0.5">{[1,2,3,4,5].map((n) => <Star key={n} size={13} className={n<=fb.rating?"text-amber-400":"text-slate-200"} fill={n<=fb.rating?"currentColor":"none"} />)}</div>
                            <p className="text-xs text-slate-400">{fmtDate(fb.createdAt)}</p>
                          </div>
                          <p className="mt-2 text-sm text-slate-700">{fb.message}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Checkout modal ──────────────────────────────────────────── */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
            onClick={(e) => e.target === e.currentTarget && setCheckoutOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
            >
              {/* Modal header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5 rounded-t-3xl">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Your Cart</h2>
                  <p className="text-xs text-slate-400">{cartCount} item{cartCount !== 1 ? "s" : ""}</p>
                </div>
                <button onClick={() => setCheckoutOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100">
                  <X size={19} />
                </button>
              </div>

              <div className="p-6">
                {/* Cart items */}
                <div className="space-y-3 mb-5">
                  {cartItems.length === 0 ? (
                    <div className="flex flex-col items-center py-10 text-slate-400">
                      <ShoppingCart size={36} className="opacity-30 mb-2" />
                      <p className="text-sm">Your cart is empty</p>
                    </div>
                  ) : (
                    cartItems.map(({ product, qty }) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-white">
                          <Droplets size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{product.name}</p>
                          <p className="text-xs text-slate-400">{fmt(product.price)} each</p>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1">
                          <button onClick={() => cartDec(product.id)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100">
                            <Minus size={13} />
                          </button>
                          <span className="min-w-[1.5rem] text-center text-sm font-bold">{qty}</span>
                          <button onClick={() => qty < product.stock ? cartAdd(product.id) : null} disabled={qty >= product.stock} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-30">
                            <Plus size={13} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-800">{fmt(product.price * qty)}</p>
                          <button onClick={() => cartRemove(product.id)} className="mt-0.5 text-xs text-red-400 hover:text-red-600">Remove</button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {cartItems.length > 0 && (
                  <>
                    {/* Order total */}
                    <div className="mb-5 flex items-center justify-between rounded-2xl bg-[#0A1F44] px-5 py-4">
                      <span className="font-semibold text-blue-200">Order Total</span>
                      <span className="text-xl font-extrabold text-white">{fmt(cartTotal)}</span>
                    </div>

                    {/* Delivery address */}
                    <form onSubmit={placeOrder}>
                      <label className="mb-2 block text-sm font-bold text-slate-700">Delivery Address</label>
                      <textarea
                        value={checkoutAddr}
                        onChange={(e) => setCheckoutAddr(e.target.value)}
                        rows={3}
                        required
                        placeholder="Enter your full delivery address…"
                        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 mb-4"
                      />

                      {checkoutError && (
                        <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                          <AlertCircle size={15} /> {checkoutError}
                        </div>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        disabled={placing || cartItems.length === 0}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 disabled:opacity-60 transition"
                      >
                        {placing ? (
                          <><RefreshCw size={17} className="animate-spin" /> Placing Order…</>
                        ) : (
                          <><ShoppingBag size={17} /> Place Order · {fmt(cartTotal)}</>
                        )}
                      </motion.button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Order detail modal ──────────────────────────────────────── */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Order #{selectedOrder.id}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{fmtDate(selectedOrder.createdAt)} · {fmtTime(selectedOrder.createdAt)}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button>
              </div>

              {/* Tracking */}
              <div className="mb-5 rounded-2xl bg-slate-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Delivery Status</p>
                <TrackingBar status={selectedOrder.status} />
                <div className="mt-2">
                  {(() => { const cfg = STATUS_CFG[selectedOrder.status]; const Icon = cfg?.icon; return Icon ? (
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                      <Icon size={11}/>{cfg.label}
                    </span>
                  ) : null; })()}
                </div>
              </div>

              {/* Address */}
              <div className="mb-4 flex items-start gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                <p>{selectedOrder.deliveryAddress}</p>
              </div>

              {/* Items */}
              <h3 className="mb-3 font-bold text-slate-700">Items</h3>
              <div className="space-y-2 rounded-2xl border border-slate-100 p-3 mb-4">
                {(selectedOrder.items || []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                        <Droplets size={15} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{item.product?.name || "Product"}</p>
                        <p className="text-xs text-slate-400">Qty: {item.quantity} × {fmt(item.unitPrice)}</p>
                      </div>
                    </div>
                    <p className="font-bold text-slate-800">{fmt(item.lineTotal)}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#0A1F44] px-5 py-4">
                <span className="font-semibold text-blue-200">Total</span>
                <span className="text-xl font-extrabold text-white">{fmt(selectedOrder.totalAmount)}</span>
              </div>

              {selectedOrder.status === "PENDING" && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  disabled={cancellingId === selectedOrder.id}
                  onClick={() => cancelOrder(selectedOrder.id)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 transition"
                >
                  {cancellingId === selectedOrder.id ? <RefreshCw size={13} className="animate-spin" /> : <XCircle size={13} />}
                  Cancel Order
                </motion.button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
