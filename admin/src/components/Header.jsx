import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bell, Search, X, ShoppingBag, Clock, Droplets, User } from "lucide-react";
import { getNotificationStreamUrl } from "../services/api";

function fmt(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n || 0));
}

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

const PAYMENT_LABELS = {
  CASH: "Cash on Delivery",
  UPI: "UPI",
  CARD: "Card",
  BANK_TRANSFER: "Bank Transfer",
  "N/A": "N/A",
};

export default function Header() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef(null);

  useEffect(() => {
    const es = new EventSource(getNotificationStreamUrl(), { withCredentials: true });

    es.addEventListener("new_order", (e) => {
      const data = JSON.parse(e.data);
      setNotifications((prev) => [{ ...data, id: Date.now(), read: false }, ...prev.slice(0, 49)]);
      setUnread((n) => n + 1);
    });

    return () => es.close();
  }, []);

  useEffect(() => {
    function onClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function openPanel() {
    setOpen((v) => !v);
    setUnread(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function clear() { setNotifications([]); setUnread(0); }

  return (
    <header className="flex h-20 items-center justify-between border-b border-blue-100/50 bg-white/80 backdrop-blur-xl px-8">
      {/* Left — water-themed title */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-white shadow-md"
        >
          <Droplets size={20} />
        </motion.div>
        <div>
          <h2 className="text-lg font-extrabold text-[#0A1F44]">Admin Dashboard</h2>
          <p className="text-xs text-slate-400">CanMate Water Delivery Management</p>
        </div>
      </div>

      {/* Right — search, notifications, profile */}
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-xl bg-blue-50/50 px-4 py-2.5 md:flex border border-blue-100">
          <Search size={17} className="text-slate-400" />
          <input type="search" placeholder="Search anything..." className="w-44 bg-transparent text-sm outline-none placeholder:text-slate-400" />
        </div>

        {/* Notification bell */}
        <div ref={panelRef} className="relative">
          <button
            onClick={openPanel}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
          >
            <Bell size={21} />
            {unread > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white"
              >
                {unread > 9 ? "9+" : unread}
              </motion.span>
            )}
          </button>

          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 top-14 z-50 w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="font-bold text-slate-800">New Orders</p>
                {notifications.length > 0 && (
                  <button onClick={clear} className="text-xs text-slate-400 hover:text-red-500">Clear all</button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center py-10 text-slate-400">
                    <Bell size={28} className="mb-2 opacity-30" />
                    <p className="text-sm">No new orders yet</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`flex items-start gap-3 border-b border-slate-50 px-4 py-3 hover:bg-slate-50 ${!n.read ? "bg-blue-50/60" : ""}`}>
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <ShoppingBag size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800">New Order #{n.orderId}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {n.itemCount} item{n.itemCount !== 1 ? "s" : ""} · {fmt(n.totalAmount)}
                        </p>
                        <p className="mt-0.5 text-xs text-cyan-600">
                          Payment: {PAYMENT_LABELS[n.paymentMethod] || n.paymentMethod}
                        </p>
                        <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={11} /> {timeAgo(n.placedAt)}
                        </div>
                      </div>
                      {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />}
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-slate-100 px-4 py-3">
                <a href="/admin/orders" onClick={() => setOpen(false)} className="block w-full rounded-xl bg-[#0A1F44] py-2 text-center text-xs font-bold text-white hover:bg-blue-700">
                  View All Orders
                </a>
              </div>
            </motion.div>
          )}
        </div>

        {/* Profile */}
        <button onClick={() => window.location.href = "/admin/profile"} className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#0A1F44] to-[#0062C3] font-bold text-white shadow-md">
          <User size={16} />
        </button>
      </div>
    </header>
  );
}
