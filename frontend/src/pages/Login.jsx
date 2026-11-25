import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplets, Eye, EyeOff, ArrowRight, UserRound, ShieldCheck,
  Mail, Lock, Phone, MapPin, KeyRound, CheckCircle2, RefreshCw,
  ChevronLeft, Send,
} from "lucide-react";

const API = "/api";

export default function Login() {
  const navigate = useNavigate();

  // mode: "login" | "register" | "forgot"
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("CUSTOMER");
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", address: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // OTP flow for registration
  const [otpStep, setOtpStep] = useState(0); // 0=form, 1=enter OTP, 2=verified
  const [otp, setOtp] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [devOtp, setDevOtp] = useState(""); // dev mode shows OTP

  // Forgot password
  const [forgotStep, setForgotStep] = useState(0); // 0=email, 1=otp, 2=new password
  const [newPassword, setNewPassword] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");

  function setField(name, value) { setForm((p) => ({ ...p, [name]: value })); }

  // ── Login ─────────────────────────────────────────────────────────────
  async function handleLogin(e) {
    e.preventDefault();
    setError(""); setInfo(""); setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password, role }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Login failed.");
      if (!result.user) throw new Error("Invalid login response.");
      if (result.user.role !== role) throw new Error("Your account role does not match your selection.");

      if (role === "CUSTOMER") { navigate("/customer", { replace: true }); return; }
      if (role === "ADMIN") { window.location.href = "http://localhost:5174/admin"; return; }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  // ── Send OTP for registration ───────────────────────────────────────────
  async function handleSendOTP(e) {
    e.preventDefault();
    setError(""); setInfo("");
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email first"); return;
    }
    setOtpSending(true);
    try {
      const res = await fetch(`${API}/auth/otp/send`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Failed to send OTP");
      setInfo(result.message);
      setDevOtp(result.devOtp || "");
      setOtpStep(1);
    } catch (err) { setError(err.message); }
    finally { setOtpSending(false); }
  }

  // ── Verify OTP ─────────────────────────────────────────────────────────
  async function handleVerifyOTP(e) {
    e.preventDefault();
    setError("");
    setOtpVerifying(true);
    try {
      const res = await fetch(`${API}/auth/otp/verify`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, otp }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "OTP verification failed");
      setOtpStep(2);
      setInfo("Email verified! Complete your registration.");
    } catch (err) { setError(err.message); }
    finally { setOtpVerifying(false); }
  }

  // ── Complete registration ──────────────────────────────────────────────
  async function handleRegister(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, email: form.email, password: form.password,
          phone: form.phone, address: form.address,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Registration failed");
      // Auto-login after registration
      setInfo("Registration successful! Redirecting…");
      setTimeout(() => { navigate("/customer", { replace: true }); }, 1500);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  // ── Forgot password ─────────────────────────────────────────────────────
  async function handleForgotSend(e) {
    e.preventDefault();
    setError("");
    setOtpSending(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password/send`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Failed to send OTP");
      setInfo(result.message);
      setDevOtp(result.devOtp || "");
      setForgotStep(1);
    } catch (err) { setError(err.message); }
    finally { setOtpSending(false); }
  }

  async function handleForgotVerify(e) {
    e.preventDefault();
    setError("");
    setOtpVerifying(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password/reset`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail, otp, newPassword }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Reset failed");
      setInfo("Password reset successful! Please log in.");
      setForgotStep(0);
      setMode("login");
      setOtp("");
      setNewPassword("");
    } catch (err) { setError(err.message); }
    finally { setOtpVerifying(false); }
  }

  function resetMode() {
    setError(""); setInfo(""); setOtpStep(0); setForgotStep(0); setOtp("");
    setDevOtp(""); setNewPassword(""); setForgotEmail("");
  }

  // ── Forgot password UI ─────────────────────────────────────────────────
  if (mode === "forgot") {
    return (
      <AuthShell role="forgot">
        <div className="mb-6">
          <button onClick={() => { setMode("login"); resetMode(); }} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-700">
            <ChevronLeft size={15} /> Back to login
          </button>
          <h1 className="mt-4 text-2xl font-extrabold text-[#0A1F44]">Reset Password</h1>
          <p className="mt-1 text-sm text-slate-500">Get an OTP sent to your email.</p>
        </div>

        {error && <ErrorBox message={error} onClose={() => setError("")} />}
        {info && <InfoBox message={info} />}

        {forgotStep === 0 && (
          <form onSubmit={handleForgotSend} className="space-y-4">
            <Field icon={Mail} label="Registered Email" type="email" value={forgotEmail} onChange={(v) => setForgotEmail(v)} placeholder="your@email.com" required />
            <button type="submit" disabled={otpSending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-4 font-bold text-white hover:bg-sky-600 disabled:opacity-60">
              {otpSending ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
              {otpSending ? "Sending OTP…" : "Send OTP"}
            </button>
          </form>
        )}

        {forgotStep === 1 && (
          <form onSubmit={handleForgotVerify} className="space-y-4">
            {devOtp && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-700">Dev OTP: <strong>{devOtp}</strong></div>}
            <Field icon={KeyRound} label="Enter OTP" type="text" value={otp} onChange={setOtp} placeholder="6-digit code" required />
            <Field icon={Lock} label="New Password" type={showPassword ? "text" : "password"} value={newPassword} onChange={setNewPassword} placeholder="Min 8 characters" required trailing={
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-slate-400">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            } />
            <button type="submit" disabled={otpVerifying} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-4 font-bold text-white hover:bg-sky-600 disabled:opacity-60">
              {otpVerifying ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              {otpVerifying ? "Resetting…" : "Reset Password"}
            </button>
          </form>
        )}
      </AuthShell>
    );
  }

  // ── Register UI ─────────────────────────────────────────────────────────
  if (mode === "register") {
    return (
      <AuthShell role="CUSTOMER">
        <div className="mb-6">
          <button onClick={() => { setMode("login"); resetMode(); }} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-700">
            <ChevronLeft size={15} /> Back to login
          </button>
          <h1 className="mt-4 text-2xl font-extrabold text-[#0A1F44]">Create Account</h1>
          <p className="mt-1 text-sm text-slate-500">Verify your email with OTP to register.</p>
        </div>

        {error && <ErrorBox message={error} onClose={() => setError("")} />}
        {info && <InfoBox message={info} />}

        {/* Step 0: Enter details + send OTP */}
        {otpStep === 0 && (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <Field icon={UserRound} label="Full Name" type="text" value={form.name} onChange={(v) => setField("name", v)} placeholder="John Doe" required />
            <Field icon={Mail} label="Email Address" type="email" value={form.email} onChange={(v) => setField("email", v)} placeholder="your@email.com" required />
            <Field icon={Phone} label="Phone (optional)" type="tel" value={form.phone} onChange={(v) => setField("phone", v)} placeholder="9876543210" />
            <Field icon={MapPin} label="Address (optional)" type="text" value={form.address} onChange={(v) => setField("address", v)} placeholder="Your area" />
            <button type="submit" disabled={otpSending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-4 font-bold text-white hover:bg-sky-600 disabled:opacity-60">
              {otpSending ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
              {otpSending ? "Sending OTP…" : "Send OTP to Email"}
            </button>
          </form>
        )}

        {/* Step 1: Enter OTP */}
        {otpStep === 1 && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            {devOtp && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-700">Dev OTP: <strong>{devOtp}</strong></div>}
            <Field icon={KeyRound} label="Enter OTP sent to {form.email}" type="text" value={otp} onChange={setOtp} placeholder="6-digit code" required />
            <button type="submit" disabled={otpVerifying} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-4 font-bold text-white hover:bg-sky-600 disabled:opacity-60">
              {otpVerifying ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              {otpVerifying ? "Verifying…" : "Verify OTP"}
            </button>
          </form>
        )}

        {/* Step 2: Set password + complete */}
        {otpStep === 2 && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700 flex items-center gap-2">
              <CheckCircle2 size={16} /> Email verified!
            </div>
            <Field icon={Lock} label="Set Password" type={showPassword ? "text" : "password"} value={form.password} onChange={(v) => setField("password", v)} placeholder="Min 8 characters" required trailing={
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-slate-400">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            } />
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] py-4 font-bold text-white hover:bg-sky-600 disabled:opacity-60">
              {loading ? <RefreshCw size={16} className="animate-spin" /> : <ArrowRight size={16} />}
              {loading ? "Creating account…" : "Complete Registration"}
            </button>
          </form>
        )}
      </AuthShell>
    );
  }

  // ── Login UI ──────────────────────────────────────────────────────────────
  return (
    <AuthShell role={role}>
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-extrabold text-[#0A1F44]">Welcome Back</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to continue with CanMate.</p>
      </div>

      {/* Account Type */}
      <div className="mb-6">
        <label className="mb-3 block text-sm font-semibold text-slate-700">Select Account Type</label>
        <div className="grid grid-cols-2 gap-3">
          <RoleButton active={role === "CUSTOMER"} onClick={() => setRole("CUSTOMER")} icon={UserRound} label="Customer" />
          <RoleButton active={role === "ADMIN"} onClick={() => setRole("ADMIN")} icon={ShieldCheck} label="Admin" />
        </div>
      </div>

      {error && <ErrorBox message={error} onClose={() => setError("")} />}

      <form onSubmit={handleLogin} className="space-y-5">
        <Field icon={Mail} label="Email Address" type="email" value={form.email} onChange={(v) => setField("email", v)} placeholder="Enter your email" required />
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
          <div className="relative flex items-center gap-3 rounded-xl border border-slate-200 px-4">
            <Lock size={18} className="text-slate-400" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) => setField("password", e.target.value)}
              placeholder="Enter your password"
              className="w-full py-3 outline-none"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-slate-400">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1F44] px-5 py-4 font-bold text-white transition hover:bg-sky-600 disabled:opacity-60">
          {loading ? "Signing in..." : `Login as ${role === "ADMIN" ? "Admin" : "Customer"}`}
          {!loading && <ArrowRight size={18} />}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button onClick={() => { resetMode(); setMode("register"); }} className="font-semibold text-sky-600 hover:underline">Create account</button>
        <button onClick={() => { resetMode(); setMode("forgot"); }} className="font-semibold text-slate-400 hover:text-sky-600">Forgot password?</button>
      </div>

      <p className="mt-7 text-center text-sm text-slate-500">
        <Link to="/" className="font-semibold text-sky-600 hover:underline">Back to CanMate website</Link>
      </p>
    </AuthShell>
  );
}

// ── Shared components ──────────────────────────────────────────────────────
function AuthShell({ children, role }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#E6F7FF] via-white to-[#DDF8FF] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white p-8 shadow-2xl shadow-sky-900/10 sm:p-10">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="rounded-xl bg-[#0A1F44] p-3 text-white"><Droplets size={27} /></span>
          <span className="text-2xl font-extrabold text-[#0A1F44]">CanMate<span className="text-sky-500">.</span></span>
        </Link>
        {children}
      </div>
    </main>
  );
}

function RoleButton({ active, onClick, icon: Icon, label }) {
  return (
    <button type="button" onClick={onClick} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 font-semibold transition ${active ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-500 hover:border-sky-300"}`}>
      <Icon size={19} /> {label}
    </button>
  );
}

function Field({ icon: Icon, label, type, value, onChange, placeholder, required, trailing }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
        <Icon size={18} className="text-slate-400" />
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className="w-full py-3 outline-none" />
        {trailing}
      </div>
    </div>
  );
}

function ErrorBox({ message, onClose }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
      <span>{message}</span>
      <button onClick={onClose}><X size={16} /></button>
    </div>
  );
}

function InfoBox({ message }) {
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
      {message}
    </motion.div>
  );
}
