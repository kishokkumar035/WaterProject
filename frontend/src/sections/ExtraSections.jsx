
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Truck,
  Droplets,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Plus,
  Minus,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Place your order",
    description: "Choose your water-can plan and submit your delivery details.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "We prepare it",
    description: "Your order is prepared with care and hygiene checks.",
    icon: Droplets,
  },
  {
    number: "03",
    title: "Fresh delivery",
    description: "Our delivery team brings clean water right to your doorstep.",
    icon: Truck,
  },
];

const processes = [
  ["01", "Sediment Filtration", "Removes visible particles and suspended impurities."],
  ["02", "Activated Carbon", "Helps reduce unwanted taste, odour and chlorine."],
  ["03", "RO Purification", "Reduces dissolved impurities through reverse osmosis."],
  ["04", "UV Treatment", "Uses ultraviolet treatment as an additional purification step."],
  ["05", "Quality Check", "Water is checked before it is prepared for delivery."],
];

const testimonials = [
  {
    name: "Arun Kumar",
    location: "Vallioor",
    quote: "Reliable delivery and convenient ordering. The service has been very helpful for our home.",
  },
  {
    name: "Priya S",
    location: "Tirunelveli",
    quote: "Ordering is simple, and the delivery team is responsive. A useful service for our family.",
  },
  {
    name: "Ramesh",
    location: "Nagercoil",
    quote: "The subscription option makes regular water delivery easier to manage.",
  },
];

const faqs = [
  {
    question: "How can I order a water can?",
    answer: "Use the Order Now button and submit your name, phone number, address and required quantity.",
  },
  {
    question: "Which water-can sizes are available?",
    answer: "CanMate currently displays 20L and 10L water-can options. Confirm availability before ordering.",
  },
  {
    question: "Do you offer monthly subscriptions?",
    answer: "A monthly plan is displayed on the website. Contact CanMate to confirm its terms and availability.",
  },
  {
    question: "Which areas do you deliver to?",
    answer: "Delivery areas depend on service availability. Contact us to confirm whether your location is covered.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 font-bold uppercase tracking-[0.2em] text-sky-500">
            Simple process
          </p>
          <h2 className="display-font text-3xl font-bold text-[#0A1F44] md:text-5xl">
            Fresh water in three steps.
          </h2>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="rounded-3xl border border-sky-100 bg-[#F4FBFF] p-8"
              >
                <div className="mb-7 flex items-center justify-between">
                  <span className="text-4xl font-bold text-sky-200">
                    {step.number}
                  </span>
                  <div className="rounded-2xl bg-white p-4 text-sky-500 shadow-sm">
                    <Icon size={27} />
                  </div>
                </div>
                <h3 className="mb-3 text-xl font-bold text-[#0A1F44]">
                  {step.title}
                </h3>
                <p className="leading-7 text-slate-500">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PurityProcess() {
  return (
    <section id="purity" className="bg-[#F1FAFF] px-6 py-24">
      <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-3 font-bold uppercase tracking-[0.2em] text-sky-500">
            Our process
          </p>
          <h2 className="display-font mb-5 text-3xl font-bold text-[#0A1F44] md:text-5xl">
            Every drop deserves attention.
          </h2>
          <p className="mb-8 leading-8 text-slate-600">
            A multi-stage purification process can help deliver water with
            consistent quality. The actual process and quality checks should
            be verified against CanMate's operating facility.
          </p>
          <div className="flex items-center gap-3 rounded-2xl bg-white p-5">
            <ShieldCheck className="shrink-0 text-sky-500" size={32} />
            <p className="font-semibold text-[#0A1F44]">
              Quality and hygiene should come first.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {processes.map(([number, title, description]) => (
            <div
              key={number}
              className="flex gap-5 rounded-2xl border border-sky-100 bg-white p-5"
            >
              <span className="font-bold text-sky-400">{number}</span>
              <div>
                <h3 className="mb-1 font-bold text-[#0A1F44]">{title}</h3>
                <p className="text-sm leading-6 text-slate-500">{description}</p>
              </div>
              <CheckCircle2 className="ml-auto shrink-0 text-emerald-400" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Stats() {
  const stats = [
    ["20L", "Large water cans"],
    ["10L", "Compact water cans"],
    ["24/7", "Online order access"],
    ["100%", "Focus on customer care"],
  ];

  return (
    <section className="bg-[#0A1F44] px-6 py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 md:grid-cols-4">
        {stats.map(([value, label]) => (
          <div key={label} className="text-center">
            <p className="display-font mb-2 text-4xl font-bold text-[#00C2FF] md:text-5xl">
              {value}
            </p>
            <p className="text-sm text-blue-100">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section id="reviews" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-bold uppercase tracking-[0.2em] text-sky-500">
            Customer feedback
          </p>
          <h2 className="display-font text-3xl font-bold text-[#0A1F44] md:text-5xl">
            What customers say.
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Sample testimonials — replace these with genuine customer reviews.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="rounded-3xl border border-slate-100 p-8 shadow-sm"
            >
              <div className="mb-5 text-2xl tracking-widest text-amber-400">
                ★★★★★
              </div>
              <p className="mb-7 leading-7 text-slate-600">"{item.quote}"</p>
              <div>
                <p className="font-bold text-[#0A1F44]">{item.name}</p>
                <p className="text-sm text-slate-400">{item.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceAreas() {
  const areas = ["Vallioor", "Tirunelveli", "Nagercoil", "Nearby locations"];

  return (
    <section id="areas" className="bg-[#F1FAFF] px-6 py-20">
      <div className="mx-auto max-w-5xl text-center">
        <MapPin className="mx-auto mb-5 text-sky-500" size={38} />
        <h2 className="display-font mb-4 text-3xl font-bold text-[#0A1F44] md:text-4xl">
          Water delivery, closer to home.
        </h2>
        <p className="mb-9 text-slate-500">
          Check delivery availability in your area before placing an order.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {areas.map((area) => (
            <span
              key={area}
              className="rounded-full border border-sky-200 bg-white px-6 py-3 font-semibold text-[#0A1F44]"
            >
              {area}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-bold uppercase tracking-[0.2em] text-sky-500">
            Need to know
          </p>
          <h2 className="display-font text-3xl font-bold text-[#0A1F44] md:text-5xl">
            Frequently asked questions.
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold text-[#0A1F44]"
                >
                  {faq.question}
                  {isOpen ? <Minus size={19} /> : <Plus size={19} />}
                </button>

                {isOpen && (
                  <p className="px-5 pb-5 leading-7 text-slate-500">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
