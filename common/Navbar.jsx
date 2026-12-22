'use client'
import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import Link from "next/link";

const toSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const search = (q) => `/explore?search=${encodeURIComponent(q)}`;

// ─── Data ─────────────────────────────────────────────────────────────────────

const NAV_KEYS = ["colleges", "courses", "exams", "more"];

const RAIL = {
  colleges: { icon: "🎓", desc: "10,000+ colleges to explore" },
  courses:  { icon: "📚", desc: "UG, PG and professional" },
  exams:    { icon: "📝", desc: "Dates, syllabus, results" },
  more:     { icon: "✨", desc: "Tools, loans and support" },
};

const DATA = {
  colleges: {
    viewAll: "View all colleges",
    sections: [
      { title: "Top colleges",           emoji: "🏆", tint: "bg-indigo-50 text-indigo-600", items: ["IIT Bombay","AIIMS","Bennett University","Avantika University","Parul University","Universal AI University","Doon Business School","Pimpri Chinchwad University"] },
      { title: "Popular colleges",       emoji: "⭐", tint: "bg-violet-50 text-violet-600", items: ["IIT Delhi","JKLU, Jaipur","RIIMS, Pune","Thakur Global Business School","BITS, Pilani","SVITS, Indore","ITM, Gwalior"] },
      { title: "Online degrees",         emoji: "💻", tint: "bg-blue-50 text-blue-600",     items: ["Amity University Online","Parul University Online","AISECT Online","NMIMS University Online","Jaipuria University Online","Mangalayatan University Online","Symbiosis University Online"] },
      { title: "Study abroad",           emoji: "✈️", tint: "bg-cyan-50 text-cyan-600",     items: ["UK","USA","UAE","Nepal","Canada","Australia","Germany"] },
    ],
  },
  courses: {
    viewAll: "View all courses",
    sections: [
      { title: "Engineering & IT",  emoji: "💡", tint: "bg-indigo-50 text-indigo-600",   items: ["B.Tech / B.E.","M.Tech / M.E.","B.Arch","B.Sc. IT / CS","BCA","MCA"] },
      { title: "Business & Commerce",emoji: "📊", tint: "bg-emerald-50 text-emerald-600", items: ["MBA","BBA / BBM / BMS","PGDM","CA","B.Com / B.Com (Hons)","M.Com"] },
      { title: "Medical & Health",  emoji: "🩺", tint: "bg-red-50 text-red-600",         items: ["MBBS","BDS","BAMS / BHMS / BUMS","B.Pharma","M.Pharma","B.Sc Nursing","M.Sc Nursing"] },
      { title: "Law & Aviation",    emoji: "⚖️", tint: "bg-amber-50 text-amber-600",     items: ["LLB","BA LLB / BBA LLB","LLM","CPL","AME","BPT"] },
      { title: "Arts, Design & Science", emoji: "🎨", tint: "bg-pink-50 text-pink-600",  items: ["BA","MA","B.Sc","M.Sc","B.Des","M.Des","BJMC","MJMC","BFA","MFA","BHM","MHM","B.Stat / B.Math","M.Stat / M.Math","B.Sc. Hospitality"] },
    ],
  },
  exams: {
    viewAll: "View all exams",
    sections: [
      { title: "Engineering",   emoji: "⚙️", tint: "bg-indigo-50 text-indigo-600",   items: ["JEE Main","JEE Advanced","BITSAT","VITEEE","CUET"] },
      { title: "Medical",       emoji: "🏥", tint: "bg-red-50 text-red-600",         items: ["NEET UG","AIIMS Nursing","NEET PG","INI-CET","FMGE"] },
      { title: "Management",    emoji: "📊", tint: "bg-emerald-50 text-emerald-600", items: ["CAT","XAT","MAT","CMAT","NMAT"] },
      { title: "Law",           emoji: "⚖️", tint: "bg-amber-50 text-amber-600",     items: ["CLAT UG","AILET","CUET LLB","LSAT India"] },
      { title: "Science",       emoji: "🔬", tint: "bg-violet-50 text-violet-600",   items: ["NEST","GATE","IISER","JAM","ISI Admission"] },
      { title: "Commerce",      emoji: "📈", tint: "bg-cyan-50 text-cyan-600",       items: ["JAM","CUET","IPMAT","SET","NMAT"] },
      { title: "Design & Arch", emoji: "🖌️", tint: "bg-pink-50 text-pink-600",       items: ["NID DAT","UCEED","CEED","NIFT","NATA"] },
    ],
  },
  more: {
    featured: [
      { icon: "🚀", label: "Next-Gen Colleges", desc: "Explore AI & tech degrees",    href: "/new-gen" },
      { icon: "💻", label: "Online Colleges",   desc: "UGC-entitled degrees",         href: "/online-colleges" },
      { icon: "✈️", label: "Study Abroad",      desc: "Global universities & visas",  href: "/study-abroad" },
    ],
    links: [
      { icon: "🎯", label: "College Predictor",  desc: "Find your best fit",     href: "/AiCollegePredictor" },
      { icon: "🧑‍💻", label: "Internships",        desc: "Kick-start your career", href: "/internships" },
      { icon: "💳", label: "Education Loan",     desc: "Fund your education",    href: "/education-loan" },
      { icon: "📅", label: "Book Consultation",  desc: "Talk to an expert",      href: "/book-consultation" },
      { icon: "🎁", label: "Refer & Earn",       desc: "Earn rewards",           href: "/refer-earn" },
      { icon: "📬", label: "Contact Us",         desc: "Get in touch",           href: "/contact-us" },
      { icon: "ℹ️", label: "About Us",           desc: "Our story and mission",  href: "/about-us" },
      { icon: "📄", label: "Terms & Conditions", desc: "Policies and rules",     href: "/terms-conditions" },
    ],
  },
};

// ─── Atoms ────────────────────────────────────────────────────────────────────

const ChevronIcon = ({ open }) => (
  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
    className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

// Text stays aligned with its heading; the hover tint bleeds out via negative margin.
const NavLink = ({ href, children, onClose }) => (
  <Link
    href={href}
    onClick={onClose}
    className="block -mx-2 px-2 py-[5px] rounded-lg text-[0.82rem] leading-snug text-slate-600 transition-colors duration-150 hover:text-[#2667ff] hover:bg-[#2667ff]/[0.07]"
  >
    {children}
  </Link>
);

const SectionLabel = ({ tint, emoji, children }) => (
  <div data-stagger className="flex items-center gap-2 mb-2.5">
    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[12px] ${tint.split(" ")[0]}`}>{emoji}</span>
    <span className="text-[0.82rem] font-bold text-slate-900" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>{children}</span>
  </div>
);

const ViewAllLink = ({ label, onClose }) => (
  <Link
    href="/explore"
    onClick={onClose}
    className="group inline-flex items-center gap-2 text-[0.8rem] font-semibold text-white px-5 py-2.5 rounded-full bg-[#2667ff] shadow-[0_6px_18px_-4px_rgba(38,103,255,0.55)] transition-all duration-200 hover:-translate-y-0.5"
  >
    {label}
    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className="group-hover:translate-x-1 transition-transform">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  </Link>
);

const SectionGrid = ({ sections, cols, hrefFor, onClose }) => (
  <div className="grid gap-x-8 gap-y-7" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
    {sections.map((sec) => (
      <div key={sec.title}>
        <SectionLabel tint={sec.tint} emoji={sec.emoji}>{sec.title}</SectionLabel>
        {sec.items.map((item) => (
          <NavLink key={item} href={hrefFor(item, sec.title)} onClose={onClose}>{item}</NavLink>
        ))}
      </div>
    ))}
  </div>
);

// ─── Desktop mega content ─────────────────────────────────────────────────────

const MegaContent = ({ megaKey, onClose }) => {
  if (megaKey === "more")
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3 pb-4 border-b border-slate-100">
          {DATA.more.featured.map(({ icon, label, desc, href }) => (
            <Link key={label} href={href} onClick={onClose} data-stagger
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#2667ff]/[0.05] border border-[#2667ff]/20 transition-all duration-200 hover:bg-[#2667ff] hover:border-[#2667ff] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20">
              <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-lg shrink-0 shadow-sm">{icon}</span>
              <span className="min-w-0">
                <span className="block text-[0.84rem] font-bold text-slate-900 group-hover:text-white transition-colors leading-tight truncate">{label}</span>
                <span className="block text-[0.7rem] text-slate-500 group-hover:text-blue-100 mt-0.5 truncate transition-colors">{desc}</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {DATA.more.links.map(({ icon, label, desc, href }) => (
            <Link key={label} href={href} onClick={onClose} data-stagger
              className="group flex items-center gap-3.5 px-4 py-3 rounded-2xl border border-slate-100 transition-all duration-200 hover:border-[#2667ff]/30 hover:bg-[#2667ff]/[0.04] hover:-translate-y-0.5">
              <span className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-white flex items-center justify-center text-lg shrink-0 transition-colors">{icon}</span>
              <span>
                <span className="block text-[0.85rem] font-semibold text-slate-800 group-hover:text-[#2667ff] transition-colors leading-tight">{label}</span>
                <span className="block text-[0.72rem] text-slate-400 mt-0.5">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    );

  const cfg = {
    colleges: {
      cols: 4,
      href: (i, secTitle) =>
        secTitle === "Study abroad"
          ? `/explore?category=Abroad&search=${encodeURIComponent(i)}`
          : `/explore/${toSlug(i)}`,
    },
    courses:  { cols: 5, href: search },
    exams:    { cols: 4, href: search },
  }[megaKey];
  return <SectionGrid sections={DATA[megaKey].sections} cols={cfg.cols} hrefFor={cfg.href} onClose={onClose} />;
};

// ─── Mobile content ───────────────────────────────────────────────────────────

const MobileContent = ({ megaKey, onClose }) => {
  if (megaKey === "more")
    return (
      <div className="pb-3 mt-2 space-y-2">
        <div className="grid grid-cols-1 gap-2 pb-2 mb-1 border-b border-slate-100">
          {DATA.more.featured.map(({ icon, label, href }) => (
            <Link key={label} href={href} onClick={onClose}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[0.85rem] font-bold text-[#2667ff] bg-[#2667ff]/[0.07] border border-[#2667ff]/15 hover:bg-[#2667ff] hover:text-white transition-colors">
              <span className="flex items-center gap-2.5"><span>{icon}</span><span>{label}</span></span>
              <span className="text-xs">→</span>
            </Link>
          ))}
        </div>

        {DATA.more.links.map(({ icon, label, href }) => (
          <Link key={label} href={href} onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[0.85rem] font-semibold text-slate-800 hover:bg-indigo-50 transition-colors">
            <span>{icon}</span><span>{label}</span>
          </Link>
        ))}
      </div>
    );
  const href =
    megaKey === "colleges"
      ? (i, secTitle) =>
          secTitle === "Study abroad"
            ? `/explore?category=Abroad&search=${encodeURIComponent(i)}`
            : `/explore/${toSlug(i)}`
      : search;
  return (
    <div className="pb-3 pt-2 space-y-4">
      {DATA[megaKey].sections.map((sec) => (
        <div key={sec.title}>
          <SectionLabel tint={sec.tint} emoji={sec.emoji}>{sec.title}</SectionLabel>
          <div className="grid grid-cols-2 gap-x-4">
            {sec.items.map((item) => <NavLink key={item} href={href(item, sec.title)} onClose={onClose}>{item}</NavLink>)}
          </div>
        </div>
      ))}
    </div>
  );
};

const HamburgerButton = ({ open, onClick }) => (
  <button onClick={onClick} aria-label="Toggle menu" aria-expanded={open}
    className="lg:hidden ml-auto flex flex-col items-center justify-center gap-[5px] w-10 h-10 rounded-xl bg-[#2667ff]/10 cursor-pointer p-2.5">
    {[open ? "rotate-45 translate-y-[7px]" : "", open ? "opacity-0 scale-x-0" : "", open ? "-rotate-45 -translate-y-[7px]" : ""].map((cls, i) => (
      <span key={i} className={`block w-[18px] h-0.5 rounded bg-[#2667ff] transition-all duration-300 ${cls}`} />
    ))}
  </button>
);

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const navRef = useRef(null);
  const logoRef = useRef(null);
  const linksRef = useRef(null);
  const ctaRef = useRef(null);
  const megaRef = useRef(null);
  const contentRef = useRef(null);
  const drawerRef = useRef(null);
  const pillRef = useRef(null);
  const btnRefs = useRef({});
  const closeTimer = useRef(null);

  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpand, setMobileExpand] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mount animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const t = [logoRef.current, linksRef.current, ctaRef.current];
      gsap.fromTo(t, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: "expo.out", delay: 0.1, clearProps: "transform" });
    }, navRef);
    return () => ctx.revert();
  }, []);

  // Sliding pill follows the active nav item
  useEffect(() => {
    const p = pillRef.current;
    if (!p) return;
    const b = activeMega && btnRefs.current[activeMega];
    if (!b) { gsap.to(p, { opacity: 0, duration: 0.2 }); return; }
    const to = { x: b.offsetLeft, width: b.offsetWidth };
    if (gsap.getProperty(p, "opacity") < 0.05) gsap.set(p, to);
    gsap.to(p, { ...to, opacity: 1, duration: 0.4, ease: "expo.out" });
  }, [activeMega]);

  // Panel reveal on first open
  useEffect(() => {
    if (!activeMega || !megaRef.current || megaRef.current.dataset.shown) return;
    megaRef.current.dataset.shown = "1";
    gsap.fromTo(megaRef.current,
      { clipPath: "inset(0 0 100% 0 round 24px)", y: -8 },
      { clipPath: "inset(0 0 0% 0 round 24px)", y: 0, duration: 0.5, ease: "expo.out", clearProps: "clipPath,transform" });
  }, [activeMega]);

  // Content stagger every time the section changes (panel itself stays solid)
  useEffect(() => {
    if (!activeMega || !contentRef.current) return;
    gsap.fromTo(contentRef.current.querySelectorAll("[data-stagger], a"),
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.008, ease: "power2.out", clearProps: "opacity,transform" });
  }, [activeMega]);

  const forceClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    const el = megaRef.current;
    if (!el) return setActiveMega(null);
    gsap.killTweensOf(el);
    gsap.to(el, { clipPath: "inset(0 0 100% 0 round 24px)", duration: 0.22, ease: "power2.in", onComplete: () => setActiveMega(null) });
  }, []);

  const openMega = useCallback((key) => {
    clearTimeout(closeTimer.current);
    if (megaRef.current) {
      gsap.killTweensOf(megaRef.current);
      gsap.set(megaRef.current, { clipPath: "none", y: 0 });
    }
    setActiveMega(key);
  }, []);

  const closeMega = useCallback(() => {
    closeTimer.current = setTimeout(forceClose, 140);
  }, [forceClose]);

  const keepOpen = useCallback(() => {
    clearTimeout(closeTimer.current);
    if (megaRef.current) { gsap.killTweensOf(megaRef.current); gsap.set(megaRef.current, { clipPath: "none", y: 0 }); }
  }, []);

  useEffect(() => {
    const k = (e) => e.key === "Escape" && (forceClose(), setMobileOpen(false));
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [forceClose]);

  // Mobile drawer
  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    if (mobileOpen) {
      el.style.display = "block";
      gsap.fromTo(el, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" });
    } else {
      gsap.to(el, { opacity: 0, y: -8, duration: 0.2, ease: "power2.in", onComplete: () => { el.style.display = "none"; } });
    }
  }, [mobileOpen]);

  const closeMobile = () => { setMobileOpen(false); setMobileExpand(null); };

  return (
    <>
      <style>{`
        @keyframes nav-float { 0%,100% { transform: translateY(0) rotate(-6deg) } 50% { transform: translateY(-4px) rotate(6deg) } }
        .nav-coin { animation: nav-float 3.2s ease-in-out infinite; }
        .nav-coin:hover { animation-duration: 1s; }
        @media (prefers-reduced-motion: reduce) { .nav-coin { animation: none; } }
      `}</style>

      <nav
        ref={navRef}
        className={`sticky top-0 z-50 border-b transition-[background,box-shadow,border-color] duration-300 ${
          scrolled ? "border-slate-200/70 bg-white/85 shadow-[0_8px_30px_-12px_rgba(38,103,255,0.18)]" : "border-transparent bg-white/70"
        }`}
        style={{ backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)" }}
      >
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 flex items-center h-[68px] gap-2">
          <div ref={logoRef}>
            <Link href="/" className="flex items-center mr-4 shrink-0" aria-label="Finale Beacon home">
              <img src="/assets/Finale_beacon_logo.png" alt="Finale Beacon" className="h-10 md:h-11 w-auto" />
            </Link>
          </div>

          {/* Desktop links with sliding pill */}
          <div ref={linksRef} className="hidden lg:flex relative items-center gap-1 flex-1 justify-center">
            <div className="relative flex items-center gap-1" onMouseLeave={closeMega}>
              <span ref={pillRef} className="absolute top-0 left-0 h-full rounded-full bg-[#2667ff]/10 pointer-events-none" style={{ opacity: 0, width: 0 }} />
              {NAV_KEYS.map((key) => {
                const active = activeMega === key;
                return (
                  <button
                    key={key}
                    ref={(el) => { btnRefs.current[key] = el; }}
                    onMouseEnter={() => openMega(key)}
                    onFocus={() => openMega(key)}
                    aria-expanded={active}
                    className={`relative z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[0.88rem] font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 ${
                      active ? "text-[#2667ff]" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {cap(key)}
                    <ChevronIcon open={active} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop CTA */}
          <div ref={ctaRef} className="hidden lg:flex items-center gap-3 ml-auto shrink-0">
            <Link href="/refer-earn" title="Refer & Earn" aria-label="Refer and earn" className="nav-coin w-10 h-10 flex items-center justify-center">
              <img src="/coin.png" width={34} height={34} alt="" />
            </Link>
            <Link
              href="/contact-us"
              className="btn group relative overflow-hidden inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-br from-[#2667ff] to-[#3f8efc] shadow-[0_8px_22px_-6px_rgba(38,103,255,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(38,103,255,0.75)]"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <span className="relative">Join Us Now</span>
            </Link>
          </div>

          <HamburgerButton open={mobileOpen} onClick={() => setMobileOpen((p) => !p)} />
        </div>

        {/* ── Desktop mega panel: left rail + content ── */}
        {activeMega && (
          <div className="hidden lg:block absolute inset-x-0 top-full pt-2 px-10 z-[90]" onMouseEnter={keepOpen} onMouseLeave={closeMega}>
            <div
              ref={megaRef}
              className="max-w-[1240px] mx-auto flex bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-[0_40px_90px_-24px_rgba(15,23,80,0.3)]"
            >
              {/* rail */}
              <div className="w-[250px] shrink-0 bg-slate-50 border-r border-slate-100 p-3 flex flex-col gap-1">
                {NAV_KEYS.map((key) => {
                  const active = activeMega === key;
                  return (
                    <button
                      key={key}
                      onMouseEnter={() => openMega(key)}
                      className={`group text-left flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-200 ${
                        active ? "bg-white shadow-[0_6px_18px_-8px_rgba(38,103,255,0.35)]" : "hover:bg-white/60"
                      }`}
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 transition-colors ${active ? "bg-[#2667ff]/10" : "bg-white"}`}>{RAIL[key].icon}</span>
                      <span className="min-w-0">
                        <span className={`block text-[0.88rem] font-bold leading-tight ${active ? "text-[#2667ff]" : "text-slate-800"}`}>{cap(key)}</span>
                        <span className="block text-[0.7rem] text-slate-400 mt-0.5 truncate">{RAIL[key].desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* content */}
              <div className="flex-1 min-w-0 p-7 flex flex-col">
                <div ref={contentRef} className="flex-1">
                  <MegaContent megaKey={activeMega} onClose={forceClose} />
                </div>
                {DATA[activeMega].viewAll && (
                  <div className="mt-6 pt-5 border-t border-slate-100 flex justify-end">
                    <ViewAllLink label={DATA[activeMega].viewAll} onClose={forceClose} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Mobile drawer ── */}
        <div
          ref={drawerRef}
          style={{ display: "none" }}
          className="lg:hidden absolute top-full inset-x-0 z-[90] bg-white border-b border-slate-100 shadow-[0_20px_40px_-12px_rgba(38,103,255,0.15)] px-5 pb-5 max-h-[75vh] overflow-y-auto"
        >
          <Link href="/" onClick={closeMobile} className="block py-3.5 border-b border-slate-100 text-[0.92rem] font-semibold text-slate-900">Home</Link>
          {NAV_KEYS.map((key) => (
            <div key={key}>
              <button
                onClick={() => setMobileExpand((p) => (p === key ? null : key))}
                className="flex items-center justify-between w-full py-3.5 border-b border-slate-100 text-[0.92rem] font-semibold text-slate-900"
              >
                <span className="flex items-center gap-2.5"><span>{RAIL[key].icon}</span>{cap(key)}</span>
                <ChevronIcon open={mobileExpand === key} />
              </button>
              {mobileExpand === key && <MobileContent megaKey={key} onClose={closeMobile} />}
            </div>
          ))}
          <Link href="/contact-us" onClick={closeMobile}
            className="mt-5 w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#2667ff] to-[#3f8efc] shadow-[0_8px_20px_-6px_rgba(38,103,255,0.6)]">
            Join Us Now
          </Link>
        </div>
      </nav>
    </>
  );
}