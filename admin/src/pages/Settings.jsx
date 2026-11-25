import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Save, RefreshCw, Check, Droplets, Globe, Phone, Mail, CreditCard } from "lucide-react";

const API = "/api";

const FIELDS = [
  { section: "Website Identity", icon: Globe, items: [
    { key: "siteName",         label: "Site Name",           placeholder: "CanMate" },
    { key: "siteTagline",       label: "Site Tagline",        placeholder: "." },
    { key: "footerText",        label: "Footer Text",         placeholder: "CanMate Water Delivery Service" },
  ]},
  { section: "Hero Section", icon: Droplets, items: [
    { key: "heroBadge",    label: "Hero Badge Text",    placeholder: "Pure hydration, delivered" },
    { key: "heroTitle",    label: "Hero Title",          placeholder: "Pure Water. Delivered Fresh." },
    { key: "heroSubtitle", label: "Hero Subtitle",       placeholder: "Fresh, clean and trusted drinking water..." },
  ]},
  { section: "About Section", icon: Globe, items: [
    { key: "aboutTitle", label: "About Title", placeholder: "Making clean hydration simple for everyone." },
    { key: "aboutText",  label: "About Text",  placeholder: "Our mission is to make reliable drinking water..." },
  ]},
  { section: "Contact & Payment", icon: Phone, items: [
    { key: "whatsappNumber",    label: "WhatsApp Number (with country code)", placeholder: "919000000000" },
    { key: "contactEmail",     label: "Contact Email",      placeholder: "contact@canmate.com" },
    { key: "contactPhone",     label: "Contact Phone",      placeholder: "+91 90000 00000" },
    { key: "upiId",            label: "UPI ID",             placeholder: "canmate@upi" },
    { key: "monthlyPlanPrice",  label: "Monthly Plan Starting Price", placeholder: "599" },
  ]},
];

function Settings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function loadSettings() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/settings`, { credentials: "include" });
      const data = await res.json();
      setSettings(data.data || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadSettings(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch(`${API}/settings`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save settings");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function setField(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-3 text-slate-500">
        <RefreshCw className="animate-spin" size={20} /> Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A1F44]">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Control your entire website content from here — landing page text, contact info, payment details.</p>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")} className="text-red-400">×</button>
        </div>
      )}

      {success && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
          <Check size={16} /> Settings saved successfully! Changes are live.
        </motion.div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {FIELDS.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div key={section.section} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <SectionIcon size={18} />
                </div>
                <h2 className="text-lg font-bold text-slate-800">{section.section}</h2>
              </div>
              <div className="space-y-4">
                {section.items.map((item) => (
                  <div key={item.key}>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-600">{item.label}</label>
                    <input
                      type="text"
                      value={settings[item.key] || ""}
                      onChange={(e) => setField(item.key, e.target.value)}
                      placeholder={item.placeholder}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0A1F44] px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition"
        >
          {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? "Saving…" : "Save All Settings"}
        </button>
      </form>
    </div>
  );
}

export default Settings;
