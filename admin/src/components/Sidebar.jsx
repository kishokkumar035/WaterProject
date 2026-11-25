import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Users, Package, Boxes, ShoppingCart,
  Truck, CreditCard, ChartNoAxesCombined, Droplets,
  ChevronLeft, LogOut, User, Settings as SettingsIcon,
} from "lucide-react";
import { clearToken } from "../services/api";

const menuItems = [
  { name: "Dashboard",      path: "/admin",             icon: LayoutDashboard,     end: true },
  { name: "Customers",      path: "/admin/customers",    icon: Users },
  { name: "Products",       path: "/admin/products",     icon: Package },
  { name: "Stock Management",path: "/admin/stock",       icon: Boxes },
  { name: "Orders",         path: "/admin/orders",       icon: ShoppingCart },
  { name: "Deliveries",      path: "/admin/deliveries",  icon: Truck },
  { name: "Payments",       path: "/admin/payments",     icon: CreditCard },
  { name: "Sales Reports",  path: "/admin/reports",      icon: ChartNoAxesCombined },
  { name: "Profile",       path: "/admin/profile",      icon: User },
  { name: "Website Settings",path: "/admin/settings",   icon: SettingsIcon },
];

function Sidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-[#0A1F44] via-[#003366] to-[#004C8C] text-white">
      {/* Logo with water animation */}
      <div className="relative flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00C2FF]/5 to-transparent" />
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C2FF] to-[#008EBB] text-white shadow-lg shadow-cyan-500/30"
        >
          <Droplets size={23} />
        </motion.div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">CanMate</h1>
          <p className="text-[10px] font-semibold uppercase tracking-[2px] text-cyan-300/70">Admin Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-cyan-300/50">Main Menu</p>
        <nav className="space-y-1">
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <NavLink
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-[#00C2FF] to-[#008EBB] text-white shadow-lg shadow-cyan-500/30"
                        : "text-cyan-100/70 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} strokeWidth={2} />
                  <span>{item.name}</span>
                </NavLink>
              </motion.div>
            );
          })}
        </nav>
      </div>

      {/* Profile + Logout */}
      <div className="mt-auto border-t border-white/10 p-4">
        <button
          onClick={() => navigate("/admin/profile")}
          className="mb-3 flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 transition hover:bg-white/10"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00C2FF] to-[#008EBB] text-sm font-bold text-white">
            <User size={16} />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-bold text-white">Administrator</p>
            <p className="text-xs text-cyan-200/50">CanMate Management</p>
          </div>
          <ChevronLeft size={16} className="text-cyan-200/40" />
        </button>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 hover:text-red-200"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
