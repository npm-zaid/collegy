"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, ArrowRight, Sparkles, ShieldCheck, BarChart3, MessageCircle,
  MapPin, GraduationCap, Star, ChevronRight, Rocket, Quote,
} from "lucide-react";

// ─── helpers (from design.md §10) ─────────────────────────────────────────────
const API = "https://finale-beacon-backend.vercel.app";
const toSlug = (str) => str?.toLowerCase().replace(/\s+/g, "-") || "";
const formatFee = (val) => {
  if (!val) return "N/A";
  if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
  return `₹${val}`;
};
const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

// Optional: drop your illustration in /public and set the path here.
const HERO_IMAGE = "/pages-assets/new-gen-col%20(1).png";

// Route of the mentors page ("Choose. Connect. Grow.")
const MENTORS_ROUTE = "/mentors";

const FEATURED_LOGOS = [
  { name: "Scaler", sub: "School of Technology", logo: "/assets/new-gen-1.png" },
  { name: "Vedam", sub: "School of Technology", logo: "/assets/new-gen-2.png" },
  { name: "NIAT", sub: "NxtWave Institute of Advanced Technologies" },
  { name: "ALTA", sub: "School of Technology" },
  { name: "Newton", sub: "School of Technology" },
  { name: "Velocity", sub: "Camp" },
];

const FLOATERS = [
  {
    name: "Vedam School of Technology",
    src: "/assets/new-gen-2.png",
    pos: "top-[6%] left-0 lg:left-[-4%]",
    delay: "0s",
    dots: [
      "w-4 h-4 -bottom-2.5 right-7",
      "w-2 h-2 -bottom-5 right-3.5",
    ],
  },
  {
    name: "Scaler School of Technology",
    src: "/assets/new-gen-1.png",
    pos: "bottom-[10%] left-0 lg:left-[-6%]",
    delay: "2.1s",
    dots: [
      "w-4 h-4 -top-2.5 right-7",
      "w-2 h-2 -top-5 right-3.5",
    ],
  },
];

const WHY = [
  { icon: ShieldCheck, title: "Verified student reviews", text: "Every review is checked against enrolment proof, so you hear from real students, not marketing teams." },
  { icon: BarChart3, title: "Real placement data", text: "Packages, recruiters and placement rates sourced and cross-checked, with no cherry-picked highlights." },
  { icon: MessageCircle, title: "Direct access to students", text: "Ask current students and alumni your questions before you commit a rupee or a year." },
];

const REVIEWS = [
  {
    id: "r1", name: "Anonymous Student", anonymous: true, verified: false,
    college: "Vedam School of Technology", batch: "Class of 2029",
    aspect: "Overall Experience", rating: 3,
    tags: ["Campus Life", "High Workload", "Self-starters"],
    text: "Faculty are approachable and doubts do get attention, but the system expects you to stay self-driven. If you need spoon-feeding, this may feel rough.",
  },
  {
    id: "r2", name: "Ishita Sharma", anonymous: false, verified: true,
    college: "Scaler School of Technology", batch: "Class of 2028",
    aspect: "Faculty & Academics", rating: 3,
    tags: ["Medium", "Slack/Discord", "Faculty access"],
    text: "Teaching quality is strong when you use the ecosystem properly, but the workload can get exhausting. It suits students who want structure and pressure.",
  },
  {
    id: "r3", name: "Riya Sharma", anonymous: false, verified: true,
    college: "Newton School of Technology ADYPU", batch: "Class of 2028",
    aspect: "Campus Reality", rating: 4,
    tags: ["Coding culture", "Active peers", "Check stay reality"],
    text: "The coding culture is useful, but the experience is not equally strong across every part. Check campus life and outcome claims before deciding.",
  },
];

function ReviewCard({ r }) {
  return (
    <div className="relative bg-white rounded-[2.5rem] border-2 border-[#2667ff]/10 shadow-xl hover:shadow-2xl hover:border-[#2667ff]/30 transition-all p-7 flex flex-col">
      <Quote size={40} className="absolute top-7 right-7 text-[#2667ff]/15" />

      {/* Author */}
      <div className="flex items-start gap-4 mb-7 pr-12">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0 shadow-md ${
            r.anonymous ? "bg-zinc-100 text-zinc-500" : "bg-[#2667ff] text-white"
          }`}
        >
          {r.name.charAt(0)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-black text-zinc-900 tracking-tight">{r.name}</p>
            {r.anonymous ? (
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[9px] font-black uppercase tracking-widest text-zinc-500">
                Anonymous
              </span>
            ) : r.verified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-black uppercase tracking-widest text-emerald-700">
                <ShieldCheck size={10} /> Verified
              </span>
            ) : null}
          </div>
          <p className="text-sm text-zinc-500 font-medium mt-1 leading-snug">{r.college}</p>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-1">{r.batch}</p>
        </div>
      </div>

      {/* Aspect + rating */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <p className="text-sm font-black text-[#2667ff]">{r.aspect}</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={14}
              className={n <= r.rating ? "fill-amber-500 text-amber-500" : "text-amber-500"}
            />
          ))}
          <span className="ml-1.5 text-xs font-black text-amber-700">{r.rating}/5</span>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-6">
        {r.tags.map((t) => (
          <span key={t} className="bg-zinc-50 border border-zinc-100 text-zinc-600 text-xs font-bold px-3.5 py-2 rounded-xl">
            {t}
          </span>
        ))}
      </div>

      {/* Quote */}
      <p className="mt-auto text-zinc-600 text-sm font-medium italic leading-relaxed bg-white rounded-[1.75rem] border border-[#2667ff]/15 p-5">
        {r.text}
      </p>
    </div>
  );
}

const FALLBACK_COLLEGES = [
  { id: "f1", name: "Scaler School of Technology", city: "Bengaluru", state: "Karnataka", fee: "₹4L", seats: 120, rating: "4.6", category: "Next Gen" },
  { id: "f2", name: "Vedam School of Technology", city: "Bhopal", state: "Madhya Pradesh", fee: "₹3.5L", seats: 100, rating: "4.4", category: "Next Gen" },
  { id: "f3", name: "NxtWave Institute of Advanced Technologies", city: "Hyderabad", state: "Telangana", fee: "₹2.8L", seats: 300, rating: "4.3", category: "Next Gen" },
  { id: "f4", name: "Newton School of Technology", city: "Pune", state: "Maharashtra", fee: "₹3L", seats: 150, rating: "4.5", category: "Next Gen" },
];

// ─── atoms (design.md §6.1) ───────────────────────────────────────────────────
function EyebrowBadge({ children, icon: Icon = Sparkles }) {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border w-fit mb-5 bg-[#2667ff]/10 border-[#2667ff]/20 text-[#2667ff]">
      <Icon size={12} />
      <span className="text-[10px] font-black uppercase tracking-[0.3em]">{children}</span>
    </div>
  );
}

function SectionHeader({ eyebrow, title, accent }) {
  return (
    <div className="flex flex-col items-start mb-10">
      <EyebrowBadge>{eyebrow}</EyebrowBadge>
      <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.95]">
        {title}{" "}
        <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent italic">
          {accent}
        </span>
      </h2>
      <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-4" />
    </div>
  );
}

function LogoTile({ name, size = "w-10 h-10", tone = "from-[#2667ff] to-[#3f8efc]" }) {
  return (
    <div className={`${size} rounded-xl bg-gradient-to-br ${tone} flex items-center justify-center text-white font-black text-xs shrink-0 shadow-md`}>
      {initials(name)}
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────
export default function NewGenPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [colleges, setColleges] = useState(FALLBACK_COLLEGES);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${API}/api/colleges?limit=100`);
        const json = await res.json();
        if (!active || !json.success) return;
        const mapped = json.data
          .filter((c) => (c.collegeType || "").toLowerCase().includes("next gen"))
          .map((c) => ({
            id: c._id || c.collegeId,
            name: c.collegeName || "Unknown",
            city: c.location?.city || "Unknown",
            state: c.location?.state || "Unknown",
            fee: c.annualFees ? formatFee(c.annualFees) : formatFee(c.courses?.[0]?.fees?.totalFees),
            seats: c.courses?.reduce((a, b) => a + (b.seatIntake || 0), 0) || 0,
            rating: c.reviews?.length
              ? (c.reviews.reduce((a, r) => a + (r.rating || 0), 0) / c.reviews.length).toFixed(1)
              : null,
            category: c.collegeType || "Next Gen",
          }));
        if (mapped.length > 0) setColleges(mapped);
      } catch (e) {
        console.error("Failed to fetch colleges", e);
      }
    })();
    return () => { active = false; };
  }, []);

  const marquee = useMemo(() => [...FEATURED_LOGOS, ...FEATURED_LOGOS], []);

  const goExplore = (term = query) => {
    const params = new URLSearchParams({ category: "Next Gen" });
    if (term.trim()) params.set("search", term.trim());
    router.push(`/explore?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 selection:bg-[#2667ff]/20 overflow-x-hidden relative">
      <style>{`
        @keyframes float-y { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-14px) rotate(1.5deg); } }
        .float-card { animation: float-y 5s ease-in-out infinite; }
        @keyframes marquee-x { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .marquee-track { animation: marquee-x 26s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }

        .connect-led-root .btn-wrapper {
          --width: 210px;
          --height: 58px;
          --padding: 7px;
          --border-radius: 22px;
          --dot-size: 8px;
          --btn-color: #eef1f7;
          --hue: 142deg;
          --animation-duration: 1.2s;

          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--width);
          height: var(--height);
          border-radius: var(--border-radius);
          border: none;
          background-color: rgba(255, 255, 255, 0.72);
          backdrop-filter: blur(8px);
          box-shadow:
            1px 1px 2px 0 #fffd,
            2px 2px 2px #0001 inset,
            2px 2px 4px #0001 inset,
            2px 2px 8px #0001 inset;
          transition: box-shadow 50ms linear;
          perspective: 150px;
          perspective-origin: center;
          user-select: none;
          z-index: 1;
        }
        .connect-led-root .btn {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 0.25em;
          text-align: left;
          padding: 0 var(--height) 0 calc(var(--padding) * 2.2);
          width: calc(100% - 2 * var(--padding));
          height: calc(100% - 2 * var(--padding));
          border-radius: calc(var(--border-radius) - var(--padding));
          border: none;
          cursor: pointer;
          background: linear-gradient(180deg, rgba(255,255,255,0.6), rgba(0,0,0,0.04)), var(--btn-color);
          box-shadow:
            1px 1px 2px -1px #fff inset,
            0 2px 1px #00000010,
            0 4px 2px #00000010,
            0 8px 4px #00000010,
            0 16px 8px #00000010,
            0 24px 16px #00000010;
          transition:
            transform 0.25s cubic-bezier(0.25, 1.5, 0.5, 2.2),
            box-shadow 0.25s cubic-bezier(0.25, 1.5, 0.5, 1),
            filter 0.3s cubic-bezier(0.25, 1.5, 0.5, 1);
          will-change: transform, filter;
          z-index: 2;
        }
        .connect-led-root .btn-txt {
          display: inline-block;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #181a1f;
          background-image: linear-gradient(#181a1f, #52525b);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 1px 0px #fff);
        }
        .connect-led-root .disclaimer-txt {
          position: absolute;
          left: var(--border-radius);
          bottom: -22px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: rgba(24, 26, 31, 0.6);
          white-space: nowrap;
        }
        .connect-led-root .dot {
          position: absolute;
          top: calc(50% - var(--dot-size) / 2);
          right: calc(var(--height) / 2 - var(--padding) / 2);
          width: var(--dot-size);
          aspect-ratio: 1 / 1;
          border-radius: 50%;
          background-color: hsla(var(--hue), 0%, 50%, 0.1);
          border: 1px solid hsla(var(--hue), 0%, 60%, 0.6);
          box-sizing: border-box;
          box-shadow:
            1px 1px 2px -1px #fffe inset,
            0 2px 1px #00000010,
            0 4px 2px #00000010,
            0 8px 4px #00000010;
          pointer-events: none;
          z-index: 3;
        }
        .connect-led-root .dot::before {
          content: "";
          position: absolute;
          top: calc(var(--padding) / -2);
          left: calc(var(--padding) / -2);
          width: calc(100% + var(--padding));
          height: calc(100% + var(--padding));
          border-radius: inherit;
          background-color: #0004;
          mask-image: radial-gradient(circle at 50% 60%, transparent 50%, black);
          -webkit-mask-image: radial-gradient(circle at 50% 60%, transparent 50%, black);
        }
        .connect-led-root .dot::after {
          content: "";
          position: absolute;
          top: calc(var(--padding) / -2);
          left: calc(var(--padding) / -2);
          width: calc(100% + var(--padding));
          height: calc(100% + var(--padding));
          border-radius: inherit;
          background-color: transparent;
          box-shadow:
            0 0 10px 2px hsla(var(--hue), 80%, 50%, 0.35),
            0 0 20px 10px hsla(var(--hue), 80%, 50%, 0.45),
            0 0 42px 16px hsla(var(--hue), 80%, 50%, 0.4),
            0 0 14px 1px hsla(var(--hue), 100%, 60%, 0.9) inset;
          opacity: 0;
        }
        .connect-led-root .pulse {
          transition: transform 200ms ease-in;
        }
        .connect-led-root .pulse.dot {
          animation: connect-bg-anim var(--animation-duration) ease-in-out infinite;
        }
        .connect-led-root .pulse::after {
          animation: connect-opacity-anim var(--animation-duration) ease-in-out infinite;
        }
        @keyframes connect-bg-anim {
          0%, 100% { background-color: hsla(var(--hue), 50%, 50%, 0); }
          50% { background-color: hsla(var(--hue), 100%, 50%, 1); }
        }
        @keyframes connect-opacity-anim {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
        .connect-led-root .btn:hover,
        .connect-led-root .btn:focus-visible {
          filter: drop-shadow(var(--padding) 0 var(--padding) hsla(var(--hue), 70%, 60%, 0.6));
          transform: translate3d(0, -2px, 2px);
        }
        .connect-led-root .btn:hover .btn-txt,
        .connect-led-root .btn:focus-visible .btn-txt {
          background-color: hsla(var(--hue), 60%, 40%, 1);
          background-image: none;
          -webkit-text-fill-color: hsla(var(--hue), 65%, 38%, 1);
        }
        .connect-led-root .btn:hover .pulse.dot,
        .connect-led-root .btn:focus-visible .pulse.dot {
          animation: none;
          background-color: hsla(var(--hue), 100%, 50%, 1);
        }
        .connect-led-root .btn:hover .pulse::after,
        .connect-led-root .btn:focus-visible .pulse::after {
          animation: none;
          opacity: 1;
        }
        .connect-led-root .btn:focus-visible {
          outline: 2px dashed hsla(var(--hue), 70%, 40%, 1);
          outline-offset: var(--padding);
        }
        .connect-led-root .btn:active {
          filter: drop-shadow(var(--padding) 0 var(--padding) hsla(var(--hue), 100%, 50%, 1));
          transform: translate3d(0, 0, -4px);
        }
        .connect-led-root .btn-wrapper:has(.btn:active) {
          box-shadow:
            1px 1px 2px 0 #fff,
            2px 2px 2px #0001 inset,
            2px 2px 4px #0001 inset,
            2px 2px 8px #0001 inset,
            0 0 32px 2px hsla(var(--hue), 50%, 50%, 0.5) inset;
        }
      `}</style>

      {/* Background glow + grid (design.md §5) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
        <div className="absolute top-[30%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[5%] left-[20%] w-[300px] h-[300px] bg-violet-500/5 blur-[100px] rounded-full" />
      </div>
      <div
        className="absolute top-0 left-0 right-0 h-[100vh] z-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right,#829cec38 1px,transparent 1px),linear-gradient(to bottom,#829cec38 1px,transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">

        {/* ══════════════ HERO ══════════════ */}
        <section className="grid lg:grid-cols-12 gap-8 lg:gap-12 pt-8 sm:pt-12 lg:pt-20 pb-10 items-center">

          {/* Left */}
          <div className="lg:col-span-7 min-w-0">
            <EyebrowBadge icon={Rocket}>New-Gen Colleges</EyebrowBadge>

            <h1 className="text-[2.35rem] sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.98] mb-5 sm:mb-6">
              The honest truth about India&apos;s{" "}
              <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic">
                new-gen colleges
              </span>
            </h1>

            <p className="text-zinc-500 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl mb-7 sm:mb-10 font-medium">
              <span className="text-zinc-900">Verified student reviews, real placement data, and direct access to students</span>
              {" "}— before you commit.
            </p>

            {/* Search (design.md §6.9, hero variant) */}
            <form
              onSubmit={(e) => { e.preventDefault(); goExplore(); }}
              className="flex items-center w-full bg-white rounded-[2rem] pl-4 sm:pl-6 pr-1.5 sm:pr-2 py-1.5 sm:py-2 gap-2 sm:gap-3 max-w-2xl border-2 border-white shadow-xl ring-1 ring-zinc-100 focus-within:ring-[#2667ff]/30 transition-all"
            >
              <Search size={17} className="text-zinc-400 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search colleges, courses, or cities…"
                className="flex-1 bg-transparent outline-none text-sm sm:text-base font-bold text-zinc-900 placeholder:text-zinc-400 min-w-0"
              />
              <button
                type="submit"
                className="group/btn shrink-0 relative flex items-center gap-1.5 sm:gap-2 bg-[#2667ff] hover:bg-zinc-900 overflow-hidden px-4 sm:px-6 py-3 sm:py-4 rounded-full text-[10px] font-black uppercase tracking-[0.18em] sm:tracking-[0.2em] text-white transition-colors active:scale-95 shadow-lg shadow-blue-100"
              >
                Explore <ArrowRight size={14} />
              </button>
            </form>

            {/* Featured marquee */}
            <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-zinc-100 w-full min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-4 sm:mb-5">Featured Colleges</p>
              <div
                className="w-full overflow-hidden max-w-2xl"
                style={{
                  maskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                }}
              >
                <div className="marquee-track flex gap-8 w-max">
                  {marquee.map((l, i) => (
                    <div key={`${l.name}-${i}`} className="flex items-center gap-3 shrink-0 opacity-75 hover:opacity-100 transition-opacity">
                      {l.logo ? (
                        <img src={l.logo} alt={`${l.name} ${l.sub}`} className="h-7 sm:h-8 w-auto object-contain" />
                      ) : (
                        <>
                          <LogoTile name={l.name} size="w-9 h-9" tone="from-zinc-700 to-zinc-500" />
                          <div className="leading-tight">
                            <p className="text-sm font-black text-zinc-800 uppercase tracking-tight">{l.name}</p>
                            <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest max-w-[120px] truncate">{l.sub}</p>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: free-standing 3D illustration stage + stationary Connect CTA */}
          <div className="lg:col-span-5 min-w-0 flex flex-col items-center lg:items-end pt-2 lg:pt-4">
            <div className="relative w-full flex items-end justify-center">
              <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[420px] lg:max-w-[460px] flex items-end justify-center">
                <div className="pointer-events-none absolute top-10 w-[82%] h-[72%] rounded-full bg-[#2667ff]/12 blur-3xl" />
                <div className="pointer-events-none absolute bottom-2 w-[72%] h-7 rounded-full bg-[#2667ff]/15 blur-xl" />
                <img
                  src={HERO_IMAGE}
                  alt="Students exploring new-gen AI and tech colleges"
                  className="relative z-10 w-full h-auto max-h-[340px] sm:max-h-[430px] lg:max-h-[500px] object-contain drop-shadow-[0_24px_40px_rgba(38,103,255,0.16)]"
                />
              </div>

              {FLOATERS.map((f) => (
                <div
                  key={f.name}
                  style={{ animationDelay: f.delay }}
                  className={`float-card absolute ${f.pos} z-20 hidden sm:flex items-center justify-center bg-white/95 backdrop-blur-md rounded-[2.2rem] px-6 py-3.5 border-2 border-white shadow-[0_18px_40px_-10px_rgba(15,23,42,0.16)]`}
                >
                  <img src={f.src} alt={f.name} className="h-9 w-auto max-w-[180px] object-contain" />
                  {f.dots.map((dotClass, idx) => (
                    <span
                      key={idx}
                      className={`pointer-events-none absolute ${dotClass} rounded-full bg-white/95 border border-white shadow-md`}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Stationary Connect CTA aligned right */}
            <div className="mt-4 pb-6 self-center sm:self-end">
              <div className="connect-led-root">
                <div className="btn-wrapper">
                  <button
                    type="button"
                    onClick={() => router.push(MENTORS_ROUTE)}
                    className="btn"
                  >
                    <span className="btn-txt">Connect</span>
                    <div className="dot pulse" aria-hidden="true" />
                  </button>
                  <span className="disclaimer-txt">Talk to a senior mentor</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ NEW-GEN COLLEGES GRID ══════════════ */}
        <section className="mb-24">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <SectionHeader eyebrow="Top Picks" title="Explore" accent="new-gen colleges" />
            <button
              onClick={() => goExplore("")}
              className="mb-10 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#2667ff] hover:text-zinc-900 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {colleges.slice(0, 8).map((c) => (
              <button
                key={c.id}
                onClick={() => router.push(`/explore/${toSlug(c.name)}`)}
                className="group text-left bg-white p-7 rounded-[2.5rem] border-2 border-white shadow-xl hover:shadow-2xl hover:border-[#2667ff]/20 transition-all duration-300 active:scale-95 flex flex-col"
              >
                <div className="flex items-start justify-between mb-5">
                  <LogoTile name={c.name} size="w-12 h-12" />
                  <span className="inline-flex items-center px-3 py-1 rounded-full border text-[8px] font-black uppercase tracking-[0.15em] bg-violet-50 text-violet-700 border-violet-200 shadow-sm shadow-violet-100">
                    {c.category}
                  </span>
                </div>

                <h3 className="text-lg font-black italic uppercase tracking-tight leading-tight text-zinc-900 group-hover:text-[#2667ff] transition-colors line-clamp-2 mb-2">
                  {c.name}
                </h3>
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-zinc-400 flex items-center gap-1 mb-5">
                  <MapPin size={9} /> {c.city}, {c.state}
                </p>

                <div className="grid grid-cols-2 gap-3 mt-auto pt-5 border-t border-zinc-100">
                  <div className="bg-zinc-50 rounded-xl p-3">
                    <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Annual Fee</p>
                    <p className="text-sm font-black text-zinc-800 mt-1">{c.fee}</p>
                  </div>
                  <div className="bg-zinc-50 rounded-xl p-3">
                    <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Seats</p>
                    <p className="text-sm font-black text-zinc-800 mt-1">{c.seats || "—"}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-5">
                  {c.rating ? (
                    <span className="flex items-center gap-1 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-xl text-[10px] font-black text-amber-700">
                      <Star size={10} className="fill-amber-400 text-amber-400" /> {c.rating}/5
                    </span>
                  ) : <span />}
                  <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#2667ff]">
                    Details <ChevronRight size={12} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ══════════════ STUDENT TESTIMONIALS ══════════════ */}
        <section className="mb-24">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border w-fit mb-5 bg-emerald-50 border-emerald-200 text-emerald-700">
                <ShieldCheck size={12} />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Student voices and critiques</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.95]">
                What students{" "}
                <span className="text-[#2667ff] italic underline decoration-[#2667ff]/30 decoration-4 underline-offset-4">
                  actually
                </span>{" "}
                say.
              </h2>
              <p className="text-zinc-500 text-base font-medium leading-relaxed mt-5">
                Honest student experiences with{" "}
                <span className="font-black text-zinc-900">positives</span>,{" "}
                <span className="font-black text-zinc-900">tradeoffs</span>, and{" "}
                <span className="font-black text-zinc-900">critiques</span> shown together.
              </p>
              <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-5" />
            </div>
            <Link
              href="/explore"
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#2667ff] hover:text-zinc-900 transition-colors mb-2"
            >
              Read student reviews <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {REVIEWS.map((r) => (
              <ReviewCard key={r.id} r={r} />
            ))}
          </div>
        </section>

        {/* ══════════════ WHY TRUST US ══════════════ */}
        <section className="mb-24">
          <SectionHeader eyebrow="Why Collegy" title="No fluff." accent="just facts" />
          <div className="grid md:grid-cols-3 gap-6">
            {WHY.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="bg-white p-8 rounded-[2.5rem] border-2 border-white shadow-xl hover:shadow-2xl hover:border-[#2667ff]/20 transition-all"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#2667ff]/10 flex items-center justify-center mb-6">
                  <Icon size={20} className="text-[#2667ff]" />
                </div>
                <h3 className="text-xl font-black uppercase italic tracking-tight text-zinc-900 mb-3">{title}</h3>
                <p className="text-sm text-zinc-500 font-medium leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════ FINAL CTA ══════════════ */}
        <section className="pb-24">
          <div className="bg-[#2667ff]/10 rounded-[3rem] p-10 md:p-14 border-2 border-zinc-100 shadow-2xl shadow-black/10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div>
              <EyebrowBadge>Ready when you are</EyebrowBadge>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.95]">
                Find your <span className="text-[#2667ff] italic">dream</span> college.
              </h2>
              <p className="text-zinc-500 text-sm font-medium mt-4 max-w-md leading-relaxed">
                Compare programs, fees and outcomes side by side, and talk to real students before you decide.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => goExplore("")}
                className="flex items-center gap-2 bg-[#2667ff] hover:bg-zinc-900 text-white px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-lg shadow-blue-100"
              >
                Explore Colleges <ArrowRight size={14} />
              </button>
              <Link
                href="/book-session"
                className="flex items-center gap-2 bg-white border-2 border-white hover:border-[#2667ff]/30 text-zinc-900 px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95"
              >
                Book Session
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}