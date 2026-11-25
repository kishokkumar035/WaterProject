import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Phone, MapPin, Pencil, Check, X, RefreshCw, Droplets, Lock,
} from "lucide-react";
import { getCurrentUser } from "../services/api";

const API = "/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await getCurrentUser();
        setUser(res.user);
        setForm({ name: res.user?.name || "", phone: res.user?.phone || "", address: res.user?.address || "" });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch(`${API}/auth/me`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      setUser(data.user);
      setEditMode(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="flex min-h-96 items-center justify-center gap-3 text-slate-500">
      <RefreshCw className="animate-spin" size={20} /> Loading profile...
    </div>
  );

  return (
    <div className="space-y-7 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A1F44]">Admin Profile</h1>
        <p className="mt-1 text-sm text-slate-500">View and edit your administrator details.</p>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}><X size={16} /></button>
        </div>
      )}

      {success && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
          <Check size={16} /> Profile updated successfully!
        </motion.div>
      )}

      {/* Profile card */}
      <div className="rounded-3xl border border-blue-100 bg-white p-7 shadow-sm">
        {/* Avatar */}
        <div className="mb-7 flex items-center gap-4">
          <motion.div whileHover={{ scale: 1.05 }} className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0A1F44] to-[#0062C3] text-3xl font-extrabold text-white shadow-xl shadow-blue-900/25">
            {user?.name?.[0]?.toUpperCase() || <User size={32} />}
          </motion.div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{user?.name || "Admin"}</h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-700">
              ADMIN
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {editMode ? (
            <motion.form key="edit" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} onSubmit={handleSave} className="space-y-4">
              {[
                { label: "Full Name", key: "name", icon: User,    type: "text" },
                { label: "Phone",     key: "phone", icon: Phone,   type: "tel"  },
                { label: "Address",   key: "address", icon: MapPin, type: "text" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-600">{f.label}</label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <f.icon size={16} className="text-slate-400" />
                    <input type={f.type} value={form[f.key]} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} className="w-full py-3 text-sm outline-none" />
                  </div>
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
                  {saving ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                  {saving ? "Saving…" : "Save Changes"}
                </button>
                <button type="button" onClick={() => { setEditMode(false); setForm({ name: user?.name || "", phone: user?.phone || "", address: user?.address || "" }); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  Cancel
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.div key="view" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              {[
                { label: "Email",   val: user?.email,                 icon: Mail   },
                { label: "Phone",   val: user?.phone   || "Not set",   icon: Phone  },
                { label: "Address", val: user?.address || "Not set",   icon: MapPin },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <f.icon size={16} className="mt-0.5 shrink-0 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-400">{f.label}</p>
                    <p className="text-sm font-semibold text-slate-700">{f.val}</p>
                  </div>
                </div>
              ))}
              <button onClick={() => setEditMode(true)} className="mt-2 flex items-center gap-2 rounded-xl bg-[#0A1F44] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                <Pencil size={14} /> Edit Profile
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
