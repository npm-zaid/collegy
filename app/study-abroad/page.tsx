"use client";
// Save as app/study-abroad/page.jsx
// Pattern: EDITORIAL chapters (big numerals, eyebrow + italic headline) + BENTO grids inside each chapter
// + NEW: Match quiz (live-scoring) and Compare lab (animated cost bars). Brand blue: #2667ff (design.md §2.1).
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Globe2, Sparkles, ArrowRight, MapPin, Wallet, Plane, Briefcase,
  GraduationCap, ChevronDown, FileText, Landmark,
  Search, RotateCcw, Cpu, TrendingUp, HeartPulse, Palette, Cog, Zap, Trophy,
} from "lucide-react";

// ─── helpers (design.md §10) ──────────────────────────────────────────────────
const API = "https://finale-beacon-backend.vercel.app";
const toSlug = (str) => str?.toLowerCase().replace(/\s+/g, "-") || "";
const imgSrc = (v) => (!v ? null : v.startsWith("http") ? v : `${API}/uploads/colleges/${v}`);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

// ─── content — ALL FIGURES/SCORES ARE INDICATIVE PLACEHOLDERS, verify before publishing ───
// costMin/costMax: approx. total yearly cost (tuition + living) in ₹ lakh
// f = field strength (1–5), p = priority strength (1–5)
const COUNTRIES = [
  { id: "usa", flag: "🇺🇸", name: "USA", costMin: 30, costMax: 65, tuition: "₹20–50L", living: "₹10–15L", pswork: "1–3 yrs (OPT/STEM)", visa: "3–8 wks", intakes: ["Fall", "Spring"], f: { tech: 5, business: 5, health: 5, design: 4, eng: 5 }, p: { cost: 1, work: 4, visa: 2, rank: 5 } },
  { id: "uk", flag: "🇬🇧", name: "UK", costMin: 25, costMax: 50, tuition: "₹15–35L", living: "₹10–15L", pswork: "2 yrs (Graduate Route)", visa: "~3 wks", intakes: ["Sept", "Jan"], f: { tech: 4, business: 5, health: 4, design: 5, eng: 4 }, p: { cost: 2, work: 3, visa: 4, rank: 5 } },
  { id: "canada", flag: "🇨🇦", name: "Canada", costMin: 20, costMax: 40, tuition: "₹12–30L", living: "₹8–12L", pswork: "Up to 3 yrs (PGWP)", visa: "4–12 wks", intakes: ["Fall", "Winter", "Summer"], f: { tech: 5, business: 4, health: 4, design: 3, eng: 4 }, p: { cost: 3, work: 5, visa: 3, rank: 4 } },
  { id: "australia", flag: "🇦🇺", name: "Australia", costMin: 25, costMax: 45, tuition: "₹15–35L", living: "₹10–14L", pswork: "2–4 yrs (Grad visa)", visa: "4–6 wks", intakes: ["Feb", "July"], f: { tech: 4, business: 4, health: 5, design: 3, eng: 4 }, p: { cost: 2, work: 5, visa: 3, rank: 4 } },
  { id: "germany", flag: "🇩🇪", name: "Germany", costMin: 8, costMax: 20, tuition: "₹0–3L", living: "₹8–11L", pswork: "18 months", visa: "6–12 wks", intakes: ["Winter", "Summer"], f: { tech: 4, business: 3, health: 3, design: 3, eng: 5 }, p: { cost: 5, work: 3, visa: 2, rank: 4 } },
  { id: "ireland", flag: "🇮🇪", name: "Ireland", costMin: 20, costMax: 35, tuition: "₹10–25L", living: "₹8–12L", pswork: "1–2 yrs", visa: "4–8 wks", intakes: ["Sept", "Jan"], f: { tech: 5, business: 4, health: 4, design: 3, eng: 3 }, p: { cost: 3, work: 3, visa: 3, rank: 3 } },
  { id: "singapore", flag: "🇸🇬", name: "Singapore", costMin: 25, costMax: 45, tuition: "₹15–30L", living: "₹10–14L", pswork: "Pass-based", visa: "2–4 wks", intakes: ["Aug", "Jan"], f: { tech: 5, business: 5, health: 3, design: 3, eng: 4 }, p: { cost: 2, work: 2, visa: 5, rank: 5 } },
  { id: "netherlands", flag: "🇳🇱", name: "Netherlands", costMin: 15, costMax: 30, tuition: "₹10–20L", living: "₹8–12L", pswork: "1 yr (Orientation)", visa: "4–8 wks", intakes: ["Sept", "Feb"], f: { tech: 4, business: 4, health: 3, design: 4, eng: 5 }, p: { cost: 4, work: 2, visa: 3, rank: 4 } },
];

const FIELDS = [
  { id: "tech", label: "Tech & Data", icon: Cpu },
  { id: "business", label: "Business", icon: TrendingUp },
  { id: "eng", label: "Engineering", icon: Cog },
  { id: "health", label: "Health", icon: HeartPulse },
  { id: "design", label: "Design & Arts", icon: Palette },
];
const PRIORITIES = [
  { id: "cost", label: "Low cost", icon: Wallet },
  { id: "work", label: "Work rights", icon: Briefcase },
  { id: "visa", label: "Fast visa", icon: Zap },
  { id: "rank", label: "Top ranked", icon: Trophy },
];

const ROADMAP = [
  { icon: Search, title: "Research", text: "Pick a country, a course and a realistic budget. Shortlist 8–10 universities across safe, target and reach." },
  { icon: FileText, title: "Entrance & language exams", text: "IELTS / TOEFL / PTE for English, plus GRE, GMAT or SAT where required. Book slots early." },
  { icon: GraduationCap, title: "Apply", text: "Statement of purpose, recommendation letters, transcripts and portfolio. Track every deadline." },
  { icon: Landmark, title: "Funding", text: "Scholarships, education loans and proof of funds. Compare interest rates and moratorium periods." },
  { icon: Plane, title: "Visa", text: "Offer letter, financial documents, biometrics and interview preparation." },
  { icon: Globe2, title: "Fly out", text: "Housing, forex, insurance and a pre-departure plan so day one isn't a scramble." },
];

const FAQS = [
  { q: "When should I start preparing?", a: "Ideally 12–18 months before your intake. That leaves time for exams, shortlisting, applications, funding and the visa." },
  { q: "How much does it really cost?", a: "Tuition plus living costs vary widely by country and city. Use the country match tool for a rough idea, then check each university's official fee page." },
  { q: "Can I work while studying?", a: "Most destinations allow limited part-time work during term and more during breaks, but hours differ per country and visa. Check the official immigration site." },
  { q: "Do I need an education loan?", a: "Many students combine savings, scholarships and a loan. Compare interest rates, collateral rules and moratorium periods before choosing." },
  { q: "Is an agent necessary?", a: "No. You can apply directly. If you use a consultant, verify credentials and never pay for guaranteed admission." },
];
const FALLBACK_UNIS = [
  { id: "u1", name: "University of Toronto", where: "Toronto, Canada", flag: "🇨🇦", image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=1000&auto=format&fit=crop" },
  { id: "u2", name: "University of Melbourne", where: "Melbourne, Australia", flag: "🇦🇺", image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=1000&auto=format&fit=crop" },
  { id: "u3", name: "Technical University of Munich", where: "Munich, Germany", flag: "🇩🇪", image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=1000&auto=format&fit=crop" },
  { id: "u4", name: "National University of Singapore", where: "Singapore", flag: "🇸🇬", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=1000&auto=format&fit=crop" },
];

// ─── atoms (design.md §6) ─────────────────────────────────────────────────────
function Eyebrow({ children, icon: Icon = null }) {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border w-fit mb-5 bg-[#2667ff]/10 border-[#2667ff]/20 text-[#2667ff]">
      {Icon ? <Icon size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-[#2667ff]" />}
      <span className="text-[10px] font-black uppercase tracking-[0.3em]">{children}</span>
    </div>
  );
}

function Chapter({ n, eyebrow, title, accent, sub = undefined, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <span className="absolute -top-10 -left-2 text-[9rem] leading-none font-black italic tracking-tighter text-[#2667ff]/[0.07] select-none pointer-events-none">{n}</span>
      <div className="relative">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-[0.92]">
          {title}{" "}
          <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent italic">{accent}</span>
        </h2>
        {sub && <p className="text-zinc-500 text-base font-medium leading-relaxed mt-5 max-w-lg">{sub}</p>}
        <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-5" />
      </div>
    </div>
  );
}

const White = "bg-white rounded-[3rem] border-2 border-white shadow-xl hover:shadow-2xl transition-shadow";
const Dark = "bg-zinc-900 rounded-[3rem] border-2 border-[#2667ff]/30 text-white relative overflow-hidden";
const Dots = () => (
  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(#2667ff 0.5px, transparent 0.5px)", backgroundSize: "20px 20px" }} />
);

// ─── page ─────────────────────────────────────────────────────────────────────
export default function StudyAbroadPage() {
  const router = useRouter();
  const [unis, setUnis] = useState(FALLBACK_UNIS);
  const [openFaq, setOpenFaq] = useState(0);

  // quiz
  const [field, setField] = useState(null);
  const [priority, setPriority] = useState(null);
  const [budget, setBudget] = useState(30);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch(`${API}/api/colleges?limit=100`);
        const json = await res.json();
        if (!live || !json.success) return;
        const mapped = json.data
          .filter((c) => (c.collegeType || "").toLowerCase().includes("abroad"))
          .map((c, i) => ({
            id: c._id || c.collegeId,
            name: c.collegeName || "Unknown",
            where: [c.location?.city, c.location?.state].filter(Boolean).join(", ") || "Abroad",
            flag: "🌍",
            image: imgSrc(c.media?.images?.[0]?.filename) || FALLBACK_UNIS[i % FALLBACK_UNIS.length].image,
          }));
        if (mapped.length > 0) setUnis(mapped);
      } catch (e) {
        console.error("Failed to fetch colleges", e);
      }
    })();
    return () => { live = false; };
  }, []);

  // quiz scoring
  const ranked = useMemo(() => {
    const MAX = 24;
    return COUNTRIES.map((c) => {
      let s = 0;
      if (field) s += c.f[field] * 2; else s += 6;
      if (priority) s += c.p[priority] * 2; else s += 6;
      s += c.costMin <= budget ? (c.costMax <= budget ? 4 : 3) : -((c.costMin - budget) / 5);
      return { ...c, match: clamp(Math.round((s / MAX) * 100), 12, 99) };
    }).sort((a, b) => b.match - a.match);
  }, [field, priority, budget]);
  const answered = [field, priority].filter(Boolean).length;
  const resetQuiz = () => { setField(null); setPriority(null); setBudget(30); };

  const goExplore = (term = "") => {
    const p = new URLSearchParams({ category: "Abroad" });
    if (term) p.set("search", term);
    router.push(`/explore?${p.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 selection:bg-[#2667ff]/20 overflow-x-hidden relative">
      <style>{`
        @keyframes float-y { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-12px) rotate(1.5deg); } }
        .float-card { animation: float-y 5s ease-in-out infinite; }
        @keyframes grow-x { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .bar { transform-origin: left; animation: grow-x .7s cubic-bezier(.16,1,.3,1) both; }
        .rng::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 9999px; background: #2667ff; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(38,103,255,.5); cursor: pointer; }
        .rng::-moz-range-thumb { width: 18px; height: 18px; border-radius: 9999px; background: #2667ff; border: 3px solid #fff; cursor: pointer; }
      `}</style>

      {/* ambient glow + grid (design.md §5) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
        <div className="absolute top-[35%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[5%] left-[20%] w-[300px] h-[300px] bg-amber-400/5 blur-[100px] rounded-full" />
      </div>
      <div className="absolute top-0 left-0 right-0 h-[100vh] z-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(to right,#829cec38 1px,transparent 1px),linear-gradient(to bottom,#829cec38 1px,transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
        }} />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">

        {/* ══════════ HERO: editorial copy + bento mosaic ══════════ */}
        <section className="grid lg:grid-cols-12 gap-8 lg:gap-12 pt-8 sm:pt-14 lg:pt-24 pb-14 lg:pb-24 items-center">
          <div className="lg:col-span-7 min-w-0">
            <Eyebrow icon={Globe2}>Study Abroad</Eyebrow>
            <h1 className="text-[2.35rem] sm:text-5xl md:text-6xl xl:text-7xl font-black tracking-tighter leading-[0.98] mb-5 sm:mb-6">
              Your degree,{" "}
              <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic">without borders</span>
            </h1>
            <p className="text-zinc-500 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl mb-7 sm:mb-10 font-medium">
              <span className="text-zinc-900">Find the country that fits your field, budget and priorities</span>{" "}
              — explore top global universities and follow a clear roadmap to the visa.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <a href="#match" className="group/btn relative flex items-center justify-center gap-2 bg-[#2667ff] overflow-hidden px-6 sm:px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-200/70 active:scale-95 transition-transform">
                <span className="absolute inset-0 w-0 bg-zinc-900 transition-all duration-500 group-hover/btn:w-full" />
                <span className="relative z-10 flex items-center gap-2"><Sparkles size={14} /> Find my match</span>
              </a>
              <button onClick={() => goExplore()} className="flex items-center justify-center gap-2 bg-white border-2 border-white shadow-xl hover:border-[#2667ff]/30 text-zinc-900 px-6 sm:px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95">
                <GraduationCap size={14} className="text-[#2667ff]" /> Explore universities
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-7 sm:mt-8">
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mr-1">Destinations:</span>
              {COUNTRIES.map((c) => (
                <button key={c.id} onClick={() => goExplore(c.name)} title={c.name}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-zinc-100 shadow-sm text-base sm:text-lg hover:border-[#2667ff]/40 hover:shadow-md transition-all active:scale-95">{c.flag}</button>
              ))}
            </div>
          </div>

          {/* Right: free-standing 3D illustration stage */}
          <div className="lg:col-span-5 min-w-0 relative flex items-end justify-center pt-2 lg:pt-4">
            <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[430px] lg:max-w-[470px] flex items-end justify-center">
              <div className="pointer-events-none absolute top-8 w-[82%] h-[72%] rounded-full bg-[#2667ff]/12 blur-3xl" />
              <div className="pointer-events-none absolute bottom-2 w-[76%] h-7 rounded-full bg-[#2667ff]/15 blur-xl" />
              <img
                src="/pages-assets/study-abroad%20(1).png"
                alt="Study abroad destinations, passport and globe"
                className="relative z-10 w-full h-auto max-h-[340px] sm:max-h-[430px] lg:max-h-[510px] object-contain drop-shadow-[0_24px_40px_rgba(38,103,255,0.16)]"
              />
            </div>

            <div style={{ animationDelay: "0s" }} className="float-card absolute top-[8%] left-0 lg:left-[-2%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white"><GraduationCap size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic">Global Degrees</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Top universities</p>
              </div>
            </div>

            <div style={{ animationDelay: "1.1s" }} className="float-card absolute bottom-[12%] left-0 lg:left-[-3%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white"><Briefcase size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic">Post-Study Work</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Career pathways</p>
              </div>
            </div>

            <div style={{ animationDelay: "2s" }} className="float-card absolute top-[46%] right-0 lg:right-[-3%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-[#2667ff] flex items-center justify-center text-white"><Plane size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic">Visa &amp; Roadmap</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Clear admission steps</p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ 01 · MATCH QUIZ (editorial header + bento body) ══════════ */}
        <section id="match" className="mb-20 lg:mb-32 scroll-mt-24">
          <Chapter n="01" eyebrow="Match" title="Find your" accent="country" sub="Answer two quick questions and set a budget. Results update live as you go." className="mb-10 lg:mb-14" />
          <div className="grid lg:grid-cols-12 gap-6">
            {/* questions */}
            <div className={`lg:col-span-7 min-w-0 ${White} p-6 sm:p-8 md:p-10 space-y-8 sm:space-y-9`}>
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-4">1 · What will you study?</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {FIELDS.map(({ id, label, icon: Icon }) => {
                    const on = field === id;
                    return (
                      <button key={id} onClick={() => setField(on ? null : id)}
                        className={`flex items-center gap-3 px-4 py-4 rounded-2xl border-2 text-left text-xs font-black transition-all active:scale-95 ${on ? "border-[#2667ff] bg-[#2667ff]/5 text-[#2667ff] shadow-lg shadow-blue-100" : "border-zinc-100 bg-zinc-50 text-zinc-700 hover:border-[#2667ff]/30"}`}>
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${on ? "bg-[#2667ff] text-white" : "bg-white text-[#2667ff]"}`}><Icon size={16} /></span>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-4">2 · What matters most?</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PRIORITIES.map(({ id, label, icon: Icon }) => {
                    const on = priority === id;
                    return (
                      <button key={id} onClick={() => setPriority(on ? null : id)}
                        className={`flex flex-col items-start gap-3 px-4 py-4 rounded-2xl border-2 text-xs font-black transition-all active:scale-95 ${on ? "border-[#2667ff] bg-[#2667ff]/5 text-[#2667ff] shadow-lg shadow-blue-100" : "border-zinc-100 bg-zinc-50 text-zinc-700 hover:border-[#2667ff]/30"}`}>
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${on ? "bg-[#2667ff] text-white" : "bg-white text-[#2667ff]"}`}><Icon size={16} /></span>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="flex items-end justify-between mb-4">
                  <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400">3 · Yearly budget</p>
                  <span className="text-4xl font-black italic tracking-tighter text-[#2667ff] leading-none">₹{budget}L</span>
                </div>
                <input type="range" min={5} max={70} step={1} value={budget} onChange={(e) => setBudget(Number(e.target.value))}
                  className="rng w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #2667ff ${((budget - 5) / 65) * 100}%, #e4e4e7 ${((budget - 5) / 65) * 100}%)` }} />
                <div className="flex justify-between text-[8px] font-black text-zinc-400 uppercase tracking-widest mt-2"><span>₹5L</span><span>₹70L</span></div>
              </div>
              <button onClick={resetQuiz} className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-[#2667ff] transition-colors">
                <RotateCcw size={12} /> Reset answers
              </button>
            </div>

            {/* live results */}
            <div className={`lg:col-span-5 min-w-0 ${Dark} p-6 sm:p-8 md:p-10`}>
              <Dots />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-7">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#2667ff]">Your top matches</p>
                    <p className="text-[9px] font-bold text-zinc-500 mt-1">{answered}/2 answered · budget set</p>
                  </div>
                  <Trophy size={18} className="text-[#2667ff]" />
                </div>
                <div className="space-y-4">
                  {ranked.slice(0, 3).map((c, i) => (
                    <button key={c.id} onClick={() => goExplore(c.name)}
                      className="w-full text-left bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/15 rounded-2xl p-4 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{c.flag}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black">{i === 0 && <span className="text-[#2667ff] mr-1">#1</span>}{c.name}</p>
                          <p className="text-[10px] text-white/40">₹{c.costMin}–{c.costMax}L / yr · visa {c.visa}</p>
                        </div>
                        <span className="text-xl font-black italic text-[#2667ff]">{c.match}%</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div key={`${c.id}-${c.match}`} className="bar h-full bg-gradient-to-r from-[#2667ff] to-[#3f8efc] rounded-full" style={{ width: `${c.match}%` }} />
                      </div>
                    </button>
                  ))}
                </div>
                <button onClick={() => goExplore(ranked[0]?.name || "")}
                  className="mt-7 w-full flex items-center justify-center gap-2 bg-[#2667ff] hover:bg-white hover:text-zinc-900 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95">
                  Explore {ranked[0]?.name || "universities"} <ArrowRight size={14} />
                </button>
                <p className="text-[9px] text-zinc-500 font-medium mt-4 leading-relaxed">Indicative scoring on general trends. Always verify with official sources.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ 02 · UNIVERSITIES (bento mosaic) ══════════ */}
        <section className="mb-20 lg:mb-32">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-10 lg:mb-14">
            <Chapter n="02" eyebrow="Universities" title="Where you'll" accent="study" sub="Explore global campuses and verified programs." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[215px] gap-5">
            {unis.slice(0, 4).map((u, i) => (
              <button key={u.id} onClick={() => goExplore(u.name)}
                className={`group relative rounded-[2.25rem] overflow-hidden text-left border-2 border-white shadow-xl hover:shadow-2xl transition-all duration-300 ${i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}`}>
                <img
                  src={u.image || FALLBACK_UNIS[i % FALLBACK_UNIS.length].image}
                  alt={u.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 group-hover:from-black/90 transition-colors" />
                <span className="absolute top-5 right-5 bg-white/95 backdrop-blur-md text-zinc-900 border border-white text-[9px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                  <span>{u.flag}</span> Abroad
                </span>
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-7">
                  <p className={`font-black italic uppercase tracking-tight text-white leading-tight drop-shadow-sm ${i === 0 ? "text-2xl md:text-3xl" : "text-base md:text-lg"}`}>{u.name}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/75 mt-2 flex items-center gap-1.5"><MapPin size={10} className="text-[#3f8efc]" /> {u.where}</p>
                </div>
              </button>
            ))}
            <button onClick={() => goExplore()} className={`group ${Dark} p-7 flex flex-col justify-between text-left hover:border-[#2667ff]/40`}>
              <Dots />
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-[#2667ff] flex items-center justify-center shadow-lg shadow-blue-900/40"><GraduationCap size={20} /></div>
              <div className="relative z-10">
                <p className="text-2xl font-black italic tracking-tighter leading-none">View all<br />universities</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#3f8efc] group-hover:gap-2.5 transition-all">Explore <ArrowRight size={12} /></span>
              </div>
            </button>
          </div>
        </section>

        {/* ══════════ 03 · ROADMAP (editorial sticky + stacked steps) ══════════ */}
        <section className="mb-20 lg:mb-32">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-28 h-fit">
              <Chapter n="03" eyebrow="Roadmap" title="Six steps to" accent="takeoff" sub="From first idea to landing day, in order." />
            </div>
            <div className="lg:col-span-8 min-w-0 space-y-4 sm:space-y-5">
              {ROADMAP.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className="group bg-white rounded-[2rem] sm:rounded-[2.5rem] border-2 border-white shadow-xl hover:shadow-2xl hover:border-[#2667ff]/20 transition-all p-5 sm:p-7 md:p-8 flex items-start gap-4 sm:gap-6">
                  <span className="text-4xl sm:text-6xl font-black italic tracking-tighter text-[#2667ff]/20 group-hover:text-[#2667ff] transition-colors leading-none w-11 sm:w-16 shrink-0">0{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-xl bg-[#2667ff]/10 flex items-center justify-center shrink-0"><Icon size={16} className="text-[#2667ff]" /></div>
                      <h3 className="text-lg sm:text-xl font-black uppercase italic tracking-tight">{title}</h3>
                    </div>
                    <p className="text-sm text-zinc-500 font-medium leading-relaxed">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ 04 · FAQ ══════════ */}
        <section className="pb-20 lg:pb-28">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-28 h-fit">
              <Chapter n="04" eyebrow="FAQ" title="Quick" accent="answers" sub="Essential details on timelines, fees, and applications." />
            </div>
            <div className="lg:col-span-8 min-w-0 space-y-4">
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className={`bg-white rounded-[2rem] border-2 shadow-md transition-all ${open ? "border-[#2667ff]/30 shadow-xl" : "border-white hover:border-[#2667ff]/20"}`}>
                    <button onClick={() => setOpenFaq(open ? -1 : i)} className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-7 py-4 sm:py-5">
                      <span className="text-sm md:text-base font-black text-zinc-900 tracking-tight">{f.q}</span>
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${open ? "bg-[#2667ff] text-white rotate-180" : "bg-zinc-100 text-zinc-400"}`}><ChevronDown size={15} /></span>
                    </button>
                    {open && <p className="px-5 sm:px-7 pb-5 sm:pb-6 -mt-1 text-sm text-zinc-500 font-medium leading-relaxed">{f.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}