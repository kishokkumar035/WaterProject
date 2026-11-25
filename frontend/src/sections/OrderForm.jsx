import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, CheckCircle2, MapPin, Home, Building2, Hash,
  Navigation, Droplets, ArrowRight, X, Banknote, Smartphone,
  CreditCard, Building, ShieldCheck, Copy, RefreshCw,
} from "lucide-react";

const API = "/api";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const PAYMENT_OPTIONS = [
  { value: "CASH",          label: "Cash on Delivery",  icon: Banknote,   desc: "Pay when delivered",         color: "text-emerald-700" },
  { value: "UPI",           label: "UPI Payment",       icon: Smartphone, desc: "GPay / PhonePe / Paytm",     color: "text-violet-700" },
  { value: "CARD",          label: "Card Payment",      icon: CreditCard, desc: "Credit / Debit card",       color: "text-blue-700" },
  { value: "BANK_TRANSFER", label: "Bank Transfer",    icon: Building,   desc: "Net banking transfer",       color: "text-amber-700" },
];

function AddressBox({ value, onChange }) {
  const fields = [
    { key: "doorNo",   label: "Door / Flat No.",   icon: Home,       placeholder: "e.g. 4B, 2nd Floor",         half: true  },
    { key: "street",   label: "Street / Area",      icon: MapPin,     placeholder: "e.g. MG Road, Nungambakkam",  half: false },
    { key: "landmark", label: "Landmark",           icon: Navigation, placeholder: "e.g. Near Apollo Hospital", half: false },
    { key: "city",     label: "City",               icon: Building2,  placeholder: "e.g. Chennai",              half: true  },
    { key: "state",    label: "State",              icon: Building2,  placeholder: "e.g. Tamil Nadu",           half: true  },
    { key: "pincode",  label: "Pincode",            icon: Hash,       placeholder: "e.g. 600034",               half: true  },
  ];
  return (
    <div className="rounded-2xl border-2 border-sky-100 bg-sky-50/50 p-5">
      <div className="mb-3 flex items-center gap-2">
        <MapPin size={16} className="text-sky-500" />
        <p className="text-sm font-bold text-slate-700">Delivery Address</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {fields.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.key} className={f.half ? "" : "col-span-2"}>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{f.label}</label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 transition">
                <Icon size={14} className="shrink-0 text-slate-400" />
                <input type={f.key === "pincode" ? "number" : "text"} value={value[f.key] || ""} onChange={(e) => onChange({ ...value, [f.key]: e.target.value })} placeholder={f.placeholder} required={f.key !== "landmark"} className="w-full bg-transparent text-sm outline-none placeholder:text-slate-300" />
              </div>
            </div>
          );
        })}
      </div>
      {(value.doorNo || value.street) && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-white px-3 py-2.5 text-xs text-slate-600 border border-sky-100">
          <MapPin size={12} className="mt-0.5 shrink-0 text-sky-500" />
          <span className="leading-relaxed">{[value.doorNo, value.street, value.landmark, value.city, value.state, value.pincode].filter(Boolean).join(", ")}</span>
        </div>
      )}
    </div>
  );
}

function buildAddress(a) {
  return [a.doorNo, a.street, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ");
}

export default function OrderForm() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [address, setAddress] = useState({ doorNo:"", street:"", landmark:"", city:"", state:"", pincode:"" });
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  // UPI payment state
  const [upiId, setUpiId] = useState("canmate@upi");
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [prodRes, setRes] = await Promise.all([
          fetch(`${API}/products`), fetch(`${API}/settings`),
        ]);
        const prodData = await prodRes.json();
        const avail = (prodData.data || []).filter((p) => p.isAvailable && p.stock > 0);
        setProducts(avail);
        if (avail.length) setProductId(String(avail[0].id));
        const setData = await setRes.json();
        if (setData.data?.upiId) setUpiId(setData.data.upiId);
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  const selectedProduct = products.find((p) => String(p.id) === productId);
  const totalAmount = selectedProduct ? selectedProduct.price * quantity : 0;

  const upiLink = `upi://pay?pa=${upiId}&pn=CanMate&am=${totalAmount}&cu=INR&tn=CanMate Order`;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setSuccess(null);

    const fullAddr = buildAddress(address);
    if (!fullAddr.trim()) { setError("Please fill in your delivery address."); return; }
    if (!selectedProduct) { setError("Please select a product."); return; }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryAddress: fullAddr, items: [{ productId: selectedProduct.id, quantity: Number(quantity) }], paymentMethod }),
      });
      const result = await res.json();
      if (res.status === 401) { navigate("/login", { replace: true }); return; }
      if (!res.ok) throw new Error(result.message || "Unable to place order.");

      setSuccess(result.data);
      setOrderId(result.data.id);

      if (paymentMethod === "UPI") {
        setShowUpiModal(true);
      } else {
        setQuantity(1);
        setAddress({ doorNo:"", street:"", landmark:"", city:"", state:"", pincode:"" });
      }
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }

  async function submitTransactionId() {
    if (!transactionId.trim() || !orderId) return;
    try {
      const res = await fetch(`${API}/orders/${orderId}/payment-transaction`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: transactionId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit");
      setShowUpiModal(false);
      setQuantity(1);
      setAddress({ doorNo:"", street:"", landmark:"", city:"", state:"", pincode:"" });
      setTransactionId("");
    } catch (err) { setError(err.message); }
  }

  function copyUpiLink() {
    navigator.clipboard.writeText(upiLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section id="order" className="bg-[#F1FAFF] px-6 py-24">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:items-start">
        {/* Left column */}
        <div>
          <p className="mb-3 font-bold uppercase tracking-[0.2em] text-sky-500">Order CanMate</p>
          <h2 className="display-font mb-6 text-4xl font-bold text-[#0A1F44] md:text-5xl">Fresh water is just one order away.</h2>
          <p className="mb-8 leading-8 text-slate-600">Select your product, fill your delivery address, choose payment method, and we'll handle the rest.</p>

          {[
            "Live product prices from our database",
            "Real-time stock availability",
            "Cash on Delivery or UPI / Card / Bank Transfer",
            "Track orders in your customer dashboard",
          ].map((item) => (
            <div key={item} className="mb-4 flex items-center gap-3">
              <CheckCircle2 className="text-emerald-500 shrink-0" size={21} />
              <span className="font-medium text-[#0A1F44]">{item}</span>
            </div>
          ))}

          {/* WhatsApp + Monthly plan cards */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a href="https://wa.me/919000000000" target="_blank" rel="noreferrer" className="group flex items-center gap-4 rounded-2xl border-2 border-[#25D366]/30 bg-[#25D366]/8 p-4 transition hover:border-[#25D366] hover:bg-[#25D366]/12">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-md">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </div>
              <div><p className="font-bold text-slate-800">Order on WhatsApp</p><p className="text-xs text-slate-500">Quick chat order</p></div>
              <ArrowRight size={16} className="ml-auto text-slate-400 group-hover:text-[#25D366] transition" />
            </a>
            <a href="#products" className="group flex items-center gap-4 rounded-2xl border-2 border-blue-100 bg-blue-50 p-4 transition hover:border-blue-400 hover:bg-blue-100">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-white shadow-md">
                <Droplets size={22} />
              </div>
              <div><p className="font-bold text-slate-800">Monthly Plans</p><p className="text-xs text-slate-500">Save up to 20%</p></div>
              <ArrowRight size={16} className="ml-auto text-slate-400 group-hover:text-blue-600 transition" />
            </a>
          </div>
        </div>

        {/* Right column — order form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xl md:p-9"
        >
          <h3 className="mb-5 text-xl font-bold text-[#0A1F44]">Place Your Order</h3>

          {loading ? (
            <p className="text-slate-500">Loading products…</p>
          ) : products.length === 0 ? (
            <p className="rounded-xl bg-yellow-50 p-4 text-yellow-800">No products are currently available.</p>
          ) : (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Select Product</label>
                <select value={productId} onChange={(e) => { setProductId(e.target.value); setQuantity(1); }} required className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name} — {fmt(p.price)}</option>)}
                </select>
                {selectedProduct && <p className="mt-1.5 text-xs text-slate-400">{selectedProduct.stock} units in stock</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Quantity</label>
                <input type="number" min={1} max={selectedProduct?.stock || 1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </div>

              <AddressBox value={address} onChange={setAddress} />

              {/* Payment method */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-sky-500" />
                  <label className="text-sm font-semibold text-slate-700">Payment Method</label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = paymentMethod === opt.value;
                    return (
                      <button key={opt.value} type="button" onClick={() => setPaymentMethod(opt.value)} className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${selected ? "border-[#0A1F44] bg-[#0A1F44]/5 shadow-sm" : "border-slate-100 bg-slate-50 hover:border-slate-200"}`}>
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-[#0A1F44] text-white" : "bg-slate-200 text-slate-500"}`}><Icon size={17} /></div>
                        <div className="min-w-0">
                          <p className={`text-sm font-bold ${selected ? "text-[#0A1F44]" : "text-slate-700"}`}>{opt.label}</p>
                          <p className="text-xs text-slate-400">{opt.desc}</p>
                        </div>
                        {selected && <CheckCircle2 size={16} className="ml-auto shrink-0 text-[#0A1F44]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between rounded-2xl bg-sky-50 p-4">
                <div>
                  <span className="font-semibold text-slate-700">Order Total</span>
                  <p className="text-xs text-slate-400">Payment: {PAYMENT_OPTIONS.find(p => p.value === paymentMethod)?.label}</p>
                </div>
                <span className="text-lg font-extrabold text-blue-700">{fmt(totalAmount)}</span>
              </div>
            </div>
          )}

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          {success && !showUpiModal && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-emerald-50 p-5 border border-emerald-200 text-emerald-800">
              <p className="font-extrabold text-lg">Order Placed! 🎉</p>
              <p className="mt-1 text-sm">Order ID: <strong>#{success.id}</strong></p>
              <p className="text-sm">Total: <strong>{fmt(success.totalAmount)}</strong></p>
              {success.payment && <p className="text-sm">Payment: <strong>{success.payment.method}</strong> ({success.payment.status})</p>}
              <button type="button" onClick={() => navigate("/customer")} className="mt-3 flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline">View My Orders <ArrowRight size={13} /></button>
            </motion.div>
          )}

          <button type="submit" disabled={loading || submitting || products.length === 0} className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#0A1F44] px-6 py-4 font-bold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50 shadow-lg shadow-blue-900/15">
            {submitting ? <RefreshCw size={18} className="animate-spin" /> : <ShoppingCart size={18} />}
            {submitting ? "Placing Order…" : `Place Order · ${fmt(totalAmount)}`}
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">Login required · Secure checkout</p>
        </motion.form>
      </div>

      {/* UPI Payment Modal */}
      <AnimatePresence>
        {showUpiModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setShowUpiModal(false)}
          >
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900">UPI Payment</h2>
                <button onClick={() => setShowUpiModal(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button>
              </div>

              {success && (
                <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
                  Order #{success.id} placed! Pay {fmt(success.totalAmount)} via UPI now.
                </div>
              )}

              {/* UPI ID display */}
              <div className="mb-4 rounded-2xl bg-violet-50 p-4">
                <p className="text-xs font-semibold uppercase text-violet-600">Pay to UPI ID</p>
                <p className="mt-1 text-lg font-extrabold text-violet-900">{upiId}</p>
              </div>

              {/* UPI deep link button */}
              <a href={upiLink} className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3.5 font-bold text-white hover:bg-violet-700 transition">
                <Smartphone size={18} /> Open UPI App
              </a>

              {/* Copy link */}
              <button onClick={copyUpiLink} className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                {copied ? <CheckCircle2 size={15} className="text-emerald-500" /> : <Copy size={15} />}
                {copied ? "Copied!" : "Copy UPI Link"}
              </button>

              <div className="mb-4 text-center text-sm text-slate-500">
                After paying, enter your transaction ID below:
              </div>

              {/* Transaction ID input */}
              <div className="space-y-3">
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. 9876543210ABC"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
                <button
                  onClick={submitTransactionId}
                  disabled={!transactionId.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0A1F44] py-3.5 font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  <CheckCircle2 size={16} /> Submit Transaction ID
                </button>
              </div>

              <p className="mt-4 text-center text-xs text-slate-400">
                Your payment will be verified by our admin team.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
