import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Droplets } from "lucide-react";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Why Us", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Products", href: "#products" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar({ siteName = "CanMate" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() { setMenuOpen(false); }

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/60 bg-white/85 px-5 py-3 shadow-lg shadow-sky-100/40 backdrop-blur-xl md:px-7">
        <a href="#home" onClick={closeMenu} className="flex items-center gap-2">
          <span className="rounded-xl bg-[#0A1F44] p-2 text-white">
            <Droplets size={23} />
          </span>
          <span className="display-font text-xl font-bold text-[#0A1F44]">
            {siteName}<span className="text-sky-500">.</span>
          </span>
        </a>

        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-semibold text-slate-600 transition hover:text-sky-500">
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="rounded-xl border border-[#0A1F44]/15 px-5 py-3 text-sm font-bold text-[#0A1F44] transition hover:bg-sky-50">
            Login
          </Link>
          <a href="#order" className="rounded-xl bg-[#0A1F44] px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-600">
            Order Now
          </a>
        </div>

        <button type="button" aria-label={menuOpen ? "Close" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded-xl p-2 text-[#0A1F44] hover:bg-sky-50 lg:hidden">
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-sky-100 bg-white p-4 shadow-xl lg:hidden">
          <div className="flex flex-col">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu} className="rounded-xl px-4 py-3 font-semibold text-[#0A1F44] transition hover:bg-sky-50 hover:text-sky-600">
                {link.label}
              </a>
            ))}
            <Link to="/login" onClick={closeMenu} className="mt-3 rounded-xl border border-[#0A1F44]/15 px-4 py-3 text-center font-bold text-[#0A1F44]">Login</Link>
            <a href="#order" onClick={closeMenu} className="mt-3 rounded-xl bg-[#0A1F44] px-4 py-3 text-center font-bold text-white">Order Now</a>
          </div>
        </div>
      )}
    </header>
  );
}
