"use client";

import Link from "next/link";
import {
  FiArrowRight,
  FiArrowUp,
  FiArrowUpRight,
  FiCompass,
  FiFacebook,
  FiInstagram,
  FiLinkedin,
  FiMail,
  FiPhone,
  FiTwitter,
} from "react-icons/fi";

const FOOTER_GROUPS = [
  {
    title: "Explore",
    links: [
      { name: "Explore Colleges", href: "/explore" },
      { name: "Online Colleges", href: "/online-colleges" },
      { name: "Next-Gen Colleges", href: "/new-gen" },
      { name: "Study Abroad", href: "/study-abroad" },
    ],
  },
  {
    title: "Tools & Programs",
    links: [
      { name: "AI College Predictor", href: "/AiCollegePredictor" },
      { name: "Education Loan", href: "/education-loan" },
      { name: "Internships", href: "/internships" },
      { name: "Refer & Earn", href: "/refer-earn" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "Book Consultation", href: "/book-consultation" },
      { name: "Be a Partner", href: "/be-a-partner" },
      { name: "About Us", href: "/about-us" },
      { name: "Contact Us", href: "/contact-us" },
      { name: "Terms & Conditions", href: "/terms-conditions" },
    ],
  },
];

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/finalebeacon",
    icon: FiInstagram,
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/145582324/admin/dashboard/",
    icon: FiLinkedin,
    external: false,
  },
  {
    label: "Twitter",
    href: "/contact-us",
    icon: FiTwitter,
    external: false,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61595554475008",
    icon: FiFacebook,
    external: false,
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-gradient-to-b from-blue-50/80 via-indigo-50/50 to-white pt-16 pb-10 px-6 border-t border-white overflow-hidden">
      {/* Subtle Grid & Ambient Blue Glow */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#2667ff 1px, transparent 1px), linear-gradient(90deg, #2667ff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#2667ff]/10 blur-3xl" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Dark CTA Strip */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#12151C] text-white p-8 md:p-11 mb-10 border border-white/10 shadow-2xl shadow-blue-950/15">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="pointer-events-none absolute -bottom-16 -right-12 w-64 h-64 rounded-full bg-[#2667ff]/30 blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-[0.25em] text-[#3f8efc] mb-4">
                <FiCompass size={12} /> Finale Beacon
              </span>
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter leading-[0.98]">
                Ready to discover your{" "}
                <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent italic pr-2">
                  next campus
                </span>
                ?
              </h3>
              <p className="text-zinc-400 text-sm md:text-base font-medium mt-3 max-w-xl leading-relaxed">
                Explore regular, online, next-gen, and international universities with transparent fees and smart predictions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 bg-[#2667ff] hover:bg-white hover:text-zinc-900 text-white px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-lg shadow-blue-950/30"
              >
                Explore Colleges <FiArrowRight size={14} />
              </Link>
              <Link
                href="/AiCollegePredictor"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95"
              >
                AI Predictor <FiArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Main White Bento Footer Container */}
        <div className="rounded-[2.5rem] bg-white/90 backdrop-blur-md border-2 border-white shadow-xl shadow-blue-900/5 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-6">
              <div>
                <Link href="/" className="inline-block">
                  <img
                    src="/assets/Finale_beacon_logo.png"
                    alt="Finale Beacon"
                    className="h-11 md:h-12 w-auto object-contain mb-5"
                  />
                </Link>
                <p className="text-zinc-500 text-sm font-medium leading-relaxed max-w-xs">
                  Helping students discover verified universities, online degrees, next-gen schools, and global study destinations.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href="tel:+918349277374"
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs font-bold text-zinc-700 hover:border-[#2667ff]/40 hover:text-[#2667ff] transition-colors"
                  >
                    <FiPhone size={14} className="text-[#2667ff]" />
                    +91 83492 77374
                  </a>
                  <a
                    href="mailto:finalebeacon@gmail.com"
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs font-bold text-zinc-700 hover:border-[#2667ff]/40 hover:text-[#2667ff] transition-colors"
                  >
                    <FiMail size={14} className="text-[#2667ff]" />
                    finalebeacon@gmail.com
                  </a>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-3">
                {SOCIALS.map(({ label, href, icon: Icon, external }) =>
                  external ? (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center text-zinc-500 hover:bg-[#2667ff] hover:border-[#2667ff] hover:text-white transition-all duration-300 shadow-sm hover:-translate-y-0.5"
                    >
                      <Icon size={17} />
                    </a>
                  ) : (
                    <Link
                      key={label}
                      href={href}
                      aria-label={label}
                      className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center text-zinc-500 hover:bg-[#2667ff] hover:border-[#2667ff] hover:text-white transition-all duration-300 shadow-sm hover:-translate-y-0.5"
                    >
                      <Icon size={17} />
                    </Link>
                  )
                )}
              </div>
            </div>

            {/* Links Grid */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
              {FOOTER_GROUPS.map((group) => (
                <div key={group.title}>
                  <h4 className="text-[10px] font-black text-zinc-900 mb-5 tracking-[0.25em] uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#2667ff]" />
                    {group.title}
                  </h4>
                  <ul className="space-y-3.5 text-sm font-semibold text-zinc-500">
                    {group.links.map((linkItem) => (
                      <li key={linkItem.href}>
                        <Link
                          href={linkItem.href}
                          className="group inline-flex items-center gap-1.5 hover:text-[#2667ff] transition-colors"
                        >
                          <span className="relative overflow-hidden">
                            <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                              {linkItem.name}
                            </span>
                            <span className="block absolute top-0 left-0 transition-transform duration-300 translate-y-full text-[#2667ff] group-hover:translate-y-0">
                              {linkItem.name}
                            </span>
                          </span>
                          <FiArrowUpRight
                            size={13}
                            className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#2667ff]"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-7 border-t border-zinc-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-zinc-400 text-xs md:text-sm font-semibold">
              © {currentYear} Finale Beacon. All rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[11px] font-bold text-zinc-600">
                <span className="w-2 h-2 rounded-full bg-[#2667ff] animate-pulse" />
                India&apos;s #1 Student Discovery Platform
              </span>

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-[#2667ff] text-white flex items-center justify-center transition-colors shadow-sm active:scale-95"
              >
                <FiArrowUp size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
