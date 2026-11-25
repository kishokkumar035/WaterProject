import { Droplets, MapPin, Phone, Mail, ArrowUp } from "lucide-react";

const quickLinks = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Products", "#products"],
  ["How It Works", "#how-it-works"],
  ["Reviews", "#reviews"],
  ["FAQ", "#faq"],
];

export default function Footer({ siteName = "CanMate", footerText = "CanMate Water Delivery Service" }) {
  return (
    <footer className="relative overflow-hidden bg-[#071831] px-6 pb-8 pt-16 text-white">
      <div className="mx-auto grid max-w-7xl gap-12 pb-12 md:grid-cols-3">
        <div>
          <a href="#home" className="mb-5 inline-flex items-center gap-3">
            <span className="rounded-xl bg-[#00C2FF] p-2 text-[#0A1F44]">
              <Droplets size={25} />
            </span>
            <span className="display-font text-2xl font-bold">
              {siteName}<span className="text-[#00C2FF]">.</span>
            </span>
          </a>
          <p className="max-w-sm leading-7 text-blue-100/70">
            Your convenient water-can delivery service. Freshness, convenience and customer care in every order.
          </p>
        </div>
        <div>
          <h3 className="mb-5 text-lg font-bold">Quick Links</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickLinks.map(([label, href]) => (
              <a key={href} href={href} className="text-sm text-blue-100/70 transition hover:text-[#00C2FF]">{label}</a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-5 text-lg font-bold">Contact</h3>
          <div className="space-y-4 text-sm text-blue-100/70">
            <p className="flex items-center gap-3"><MapPin size={18} className="shrink-0 text-[#00C2FF]" /> Contact us for your delivery area</p>
            <a href="#order" className="flex items-center gap-3 transition hover:text-[#00C2FF]"><Phone size={18} className="text-[#00C2FF]" /> Place an order</a>
            <a href="#order" className="flex items-center gap-3 transition hover:text-[#00C2FF]"><Mail size={18} className="text-[#00C2FF]" /> {siteName}</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-blue-100/50">© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
        <a href="#home" aria-label="Back to top" className="flex items-center gap-2 text-sm font-semibold text-[#00C2FF] transition hover:text-white">
          Back to top <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
