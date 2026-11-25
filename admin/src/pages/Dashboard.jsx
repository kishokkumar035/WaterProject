import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users, Package, ShoppingCart, Truck, IndianRupee,
  AlertTriangle, RefreshCw, Droplets, TrendingUp,
} from "lucide-react";
import { getDashboard } from "../services/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

// Animated counter
function Counter({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let cur = 0;
    const end = Number(value);
    if (!end) return;
    const step = end / (800 / 16);
    const t = setInterval(() => {
      cur += step;
      if (cur >= end) { setDisplay(end); clearInterval(t); }
      else setDisplay(Math.floor(cur));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{display.toLocaleString("en-IN")}</span>;
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const result = await getDashboard();
      setDashboard(result.data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-3 text-slate-500">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
          <Droplets size={28} className="text-[#00C2FF]" />
        </motion.div>
        Loading CanMate dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-bold text-red-700">Dashboard loading failed</h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button onClick={loadDashboard} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Try Again</button>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const recentOrders = dashboard?.recentOrders || [];
  const lowStockProducts = dashboard?.lowStockProducts || [];
  const paymentData = (dashboard?.paymentMethodBreakdown || []).map((item) => ({ method: item.method, amount: Number(item.amount || 0) }));

  const cards = [
    { label: "Total Customers",  value: stats.totalCustomers ?? 0,  icon: Users,        color: "from-blue-500 to-blue-700",       bg: "bg-blue-50 text-blue-600"       },
    { label: "Total Products",   value: stats.totalProducts ?? 0,   icon: Package,       color: "from-violet-500 to-violet-700",   bg: "bg-violet-50 text-violet-600"   },
    { label: "Total Orders",      value: stats.totalOrders ?? 0,    icon: ShoppingCart,  color: "from-amber-500 to-amber-700",    bg: "bg-amber-50 text-amber-600"      },
    { label: "Pending Orders",    value: stats.pendingOrders ?? 0,  icon: Truck,         color: "from-rose-500 to-rose-700",      bg: "bg-rose-50 text-rose-600"       },
  ];

  const statusColors = {
    PENDING: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    OUT_FOR_DELIVERY: "bg-violet-100 text-violet-700",
    DELIVERED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A1F44]">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">Live business information from your CanMate database.</p>
        </div>
        <button onClick={loadDashboard} className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -5 }}
              className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${card.color} opacity-10`} />
              <div className="relative flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <div className={`rounded-xl p-3 ${card.bg}`}>
                  <Icon size={21} />
                </div>
              </div>
              <p className="relative mt-5 text-3xl font-extrabold text-slate-900">
                <Counter value={card.value} />
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Business summary + payment methods */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl border border-slate-100 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-800">Business Summary</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { label: "Delivered Order Value", val: money(stats.deliveredRevenue),   bg: "bg-blue-50",    text: "text-blue-900",    labelColor: "text-blue-700"   },
              { label: "Actual Collections",     val: money(stats.totalCollected),    bg: "bg-emerald-50",  text: "text-emerald-900", labelColor: "text-emerald-700" },
              { label: "Pending Payments",       val: money(stats.pendingPaymentAmount), bg: "bg-amber-50", text: "text-amber-900",   labelColor: "text-amber-700",
                sub: `${stats.pendingPaymentCount ?? 0} pending transactions` },
              { label: "Outstanding Balance",    val: money(stats.outstandingBalance), bg: "bg-violet-50",  text: "text-violet-900",  labelColor: "text-violet-700" },
            ].map((item) => (
              <div key={item.label} className={`rounded-xl ${item.bg} p-5`}>
                <p className={`text-sm ${item.labelColor}`}>{item.label}</p>
                <p className={`mt-2 text-2xl font-extrabold ${item.text}`}>{item.val}</p>
                {item.sub && <p className={`mt-1 text-xs ${item.labelColor}`}>{item.sub}</p>}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl border border-slate-100 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-800">Payment Methods</h2>
          {paymentData.length ? (
            <div className="mt-5 space-y-4">
              {paymentData.map((item) => (
                <div key={item.method}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold text-slate-600">{item.method.replaceAll("_", " ")}</span>
                    <span className="font-bold text-slate-800">{money(item.amount)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (item.amount / Math.max(...paymentData.map((e) => e.amount), 1)) * 100)}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#00C2FF] to-[#008EBB]"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-slate-400">No successful payment records yet.</p>
          )}
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">Based on successfully recorded payments.</p>
        </motion.div>
      </div>

      {/* Recent orders + low stock */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-100 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-800">Recent Orders</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, i) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-50"
                  >
                    <td className="py-4 font-bold text-slate-700">#{order.id}</td>
                    <td className="py-4 text-slate-600">{order.user?.name || "Unknown"}</td>
                    <td className="py-4 text-slate-500">{order.items?.length || 0} items</td>
                    <td className="py-4 font-semibold text-slate-700">{money(order.totalAmount)}</td>
                    <td className="py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusColors[order.status] || "bg-slate-100 text-slate-600"}`}>
                        {order.status?.replaceAll("_", " ") || "—"}
                      </span>
                    </td>
                  </motion.tr>
                ))}
                {!recentOrders.length && (
                  <tr><td colSpan="5" className="py-8 text-center text-slate-400">No orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-100 bg-white p-6">
          <div className="flex items-center gap-2">
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              <AlertTriangle size={19} className="text-amber-500" />
            </motion.div>
            <h2 className="text-lg font-bold text-slate-800">Low Stock Alerts</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">Stock limit: {dashboard?.lowStockLimit ?? 5} units</p>
          <div className="mt-5 space-y-4">
            {lowStockProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-700">{product.name}</p>
                  <p className="text-xs text-slate-400">{money(product.price)}</p>
                </div>
                <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{product.stock} left</span>
              </motion.div>
            ))}
            {!lowStockProducts.length && (
              <p className="py-5 text-sm text-slate-400">No low-stock products.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;
