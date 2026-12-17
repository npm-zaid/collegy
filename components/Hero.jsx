"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SendHorizontal, Wifi, ArrowRight, Globe2 } from "lucide-react";
import SoundWrapper from "./SoundWrapper";

/* ───────────────────────── Data ───────────────────────── */
const FALLBACK = [
  { id: 1, title: "JEE Main 2025 Registration Open",     date: "26 FEB 2026", tag: "Exam" },
  { id: 2, title: "NEET-UG Admit Card Released",         date: "24 FEB 2026", tag: "Admission" },
  { id: 3, title: "Top 10 Engineering Colleges Updated", date: "22 FEB 2026", tag: "Academics" },
  { id: 4, title: "Scholarship Portal Opens for SC/ST",  date: "20 FEB 2026", tag: "Admission" },
  { id: 5, title: "CUET 2025 Exam Date Announced",       date: "18 FEB 2026", tag: "Exam" },
  { id: 6, title: "IIT Delhi New BTech Program Launched",date: "15 FEB 2026", tag: "Academics" },
];
const TABS = ["All", "Academics", "Exam", "Admission"];
const TAG = {
  Exam:      { wrap: "bg-orange-50 text-orange-600",   badge: "bg-orange-100 text-orange-700" },
  Admission: { wrap: "bg-blue-50 text-blue-600",       badge: "bg-blue-100 text-blue-700" },
  Academics: { wrap: "bg-emerald-50 text-emerald-600", badge: "bg-emerald-100 text-emerald-700" },
};
const PLACEHOLDERS = ["Engineering in Mumbai", "MBA colleges in Delhi", "MBBS with low cutoff", "Law colleges accepting CLAT"];
const STATS = [
  { n: 10000, suffix: "+", label: "Colleges" },
  { n: 500,   suffix: "+", label: "Exams covered" },
  { n: 2,     suffix: "M+", label: "Students helped" },
];

const fmtDate = (n) =>
  n.date ||
  (n.createdAt
    ? new Date(n.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase()
    : "");

const BellIcon = ({ size = 20 }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);
const CloseIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" /></svg>
);

/* A word that slides up from behind a mask */
const Word = ({ children, className = "" }) => (
  <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
    <span className={`h-word inline-block will-change-transform ${className}`}>{children}</span>
  </span>
);

const CORNER_PATH =
  "M32,32C14.355,32,0,17.645,0,0h.985c0,17.102,13.913,31.015,31.015,31.015v.985Z";

function FloatingActionBtn({
  href,
  onClick,
  ariaLabel,
  label,
  topText,
  bottomText,
  icon,
  badgeCount,
  variant = "blue",
}) {
  const inner = (
    <span className="flex items-center gap-2.5">
      <span className="relative w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0">
        {icon}
        {typeof badgeCount === "number" && (
          <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 bg-rose-500 rounded-full border-[1.5px] border-white text-[8px] font-black text-white flex items-center justify-center shadow-sm">
            {badgeCount}
          </span>
        )}
      </span>
      <span className="fb-btn-text font-sans text-[14px] font-bold tracking-tight whitespace-nowrap pr-1">
        {label}
      </span>
    </span>
  );

  return (
    <div className={`fb-float-btn ${variant === "green" ? "fb-float-btn--green" : ""} inline-block`}>
      <div className="fb-btn-container relative flex items-center justify-center">
        {/* Top Drawer */}
        <div
          aria-hidden="true"
          className="fb-btn-drawer fb-drawer-top pointer-events-none absolute top-0 left-3 flex h-8 items-start justify-center rounded-t-[12px] px-3 pt-1 font-mono text-[10px] font-bold tracking-wider uppercase whitespace-nowrap opacity-0"
        >
          {topText}
        </div>

        {/* Bottom Drawer */}
        <div
          aria-hidden="true"
          className="fb-btn-drawer fb-drawer-bottom pointer-events-none absolute bottom-0 right-3 flex h-8 items-end justify-center rounded-b-[12px] px-3 pb-1 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap opacity-0"
        >
          {bottomText}
        </div>

        {/* Main Tactile Brand Button */}
        {href ? (
          <Link
            href={href}
            aria-label={ariaLabel || label}
            className="fb-btn relative z-10 inline-flex items-center justify-center min-w-[188px] h-[50px] rounded-full px-3.5 py-2 border-0 cursor-pointer select-none"
          >
            {inner}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel || label}
            className="fb-btn relative z-10 inline-flex items-center justify-center min-w-[188px] h-[50px] rounded-full px-3.5 py-2 border-0 cursor-pointer select-none"
          >
            {inner}
          </button>
        )}

        {/* 4 Curved Corner Echoes */}
        {[1, 2, 3, 4].map((idx) => (
          <svg
            key={idx}
            className={`fb-btn-corner fb-corner-${idx} pointer-events-none absolute w-7 h-7 fill-none`}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="-1 1 32 32"
            aria-hidden="true"
          >
            <path d={CORNER_PATH} />
          </svg>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Component ───────────────────────── */
export default function Hero() {
  const router = useRouter();
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const subRef = useRef(null);
  const searchRef = useRef(null);
  const statsRef = useRef(null);
  const sidebarRef = useRef(null);
  const overlayRef = useRef(null);
  const floatRefs = useRef([]);

  const [query, setQuery] = useState("");
  const [phIdx, setPhIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiNotifications, setApiNotifications] = useState(null);
  const [selected, setSelected] = useState(null);
  const API = "https://finale-beacon-backend.vercel.app";

  /* fetch live notices */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/api/notifications`);
        if (res.ok) setApiNotifications((await res.json()).data);
      } catch (e) {
        console.error("Failed to fetch notifications:", e);
      }
    })();
  }, []);

  /* rotating placeholder */
  useEffect(() => {
    if (query) return;
    const t = setInterval(() => setPhIdx((i) => (i + 1) % PLACEHOLDERS.length), 2600);
    return () => clearInterval(t);
  }, [query]);

  /* ── Entrance: headline words rise, rest follows, stats count up ── */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const floating = floatRefs.current.filter(Boolean);
      const rest = [subRef.current, searchRef.current, statsRef.current];

      if (reduce) return;

      gsap.set(".h-word", { yPercent: 115 });
      gsap.set(rest, { opacity: 0, y: 28 });
      gsap.set(floating, { opacity: 0, scale: 0.55, y: 24 });

      gsap.timeline({ delay: 0.1 })
        .to(".h-word", { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 })
        .to(subRef.current, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.7")
        .to(searchRef.current, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
        .to(statsRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
        .to(floating, { opacity: 1, scale: 1, y: 0, duration: 1, ease: "elastic.out(1, 0.68)", stagger: 0.1 }, "-=0.8");

      statsRef.current.querySelectorAll("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, {
          v: end, duration: 2, delay: 1.1, ease: "power2.out",
          onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("en-IN"); },
        });
      });

      floating.forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 ? 11 : -13,
          rotation: i % 2 ? 1.8 : -1.8,
          duration: 2.5 + i * 0.28,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 0.9 + i * 0.22,
        });
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  /* ── Cursor spotlight on the grid + gentle parallax on floating pieces ── */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    const depth = [0.018, 0.03, 0.022, 0.035];
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (glowRef.current) {
        glowRef.current.style.setProperty("--mx", `${x}px`);
        glowRef.current.style.setProperty("--my", `${y}px`);
      }
      const cx = x - r.width / 2;
      floatRefs.current.forEach((f, i) => f && gsap.to(f, { x: cx * -depth[i % 4], duration: 0.9, ease: "power3.out", overwrite: "auto" }));
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  /* ── Scroll lock while sidebar / modal is open ── */
  useEffect(() => {
    const open = sidebarOpen || !!selected;
    const b = document.body.style;
    const release = () => {
      const y = Math.abs(parseInt(b.top || "0", 10));
      b.position = b.top = b.left = b.right = b.overflow = "";
      if (y) window.scrollTo(0, y);
    };
    if (open) {
      b.top = `-${window.scrollY}px`;
      b.position = "fixed"; b.left = "0"; b.right = "0"; b.overflow = "hidden";
    } else release();
    return release;
  }, [sidebarOpen, selected]);

  /* Esc closes whatever is open */
  useEffect(() => {
    const k = (e) => e.key === "Escape" && (setSelected(null), setSidebarOpen(false));
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  /* ── Sidebar slide animation ── */
  useEffect(() => {
    const s = sidebarRef.current, o = overlayRef.current;
    if (!s || !o) return;
    if (sidebarOpen) {
      s.style.display = "flex"; o.style.display = "block";
      gsap.fromTo(s, { x: "100%" }, { x: "0%", duration: 0.5, ease: "expo.out" });
      gsap.fromTo(s.querySelectorAll("[data-item]"), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.05, delay: 0.15, ease: "power3.out" });
      gsap.fromTo(o, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    } else {
      gsap.to(s, { x: "100%", duration: 0.35, ease: "power2.in", onComplete: () => (s.style.display = "none") });
      gsap.to(o, { opacity: 0, duration: 0.25, onComplete: () => (o.style.display = "none") });
    }
  }, [sidebarOpen, activeTab]);

  const all = apiNotifications ?? FALLBACK;
  const notifications = activeTab === "All" ? all : all.filter((n) => (n.category || n.tag) === activeTab);
  const go = (q) => router.push(q ? `/explore?search=${encodeURIComponent(q)}` : "/explore");

  return (
    <>
      <style>{`
        .pulse-ring { animation: pulse-ring 1.8s ease-out infinite; }
        @keyframes pulse-ring { 0% { transform: scale(1); opacity: .7 } 100% { transform: scale(2.6); opacity: 0 } }
        @keyframes shimmer { to { background-position: 200% center } }
        .shimmer-text { background-size: 200% auto; animation: shimmer 5s linear infinite; }
        @keyframes drift-a { 50% { transform: translate(60px, 40px) scale(1.15) } }
        @keyframes drift-b { 50% { transform: translate(-50px, 60px) scale(.9) } }
        .no-scrollbar::-webkit-scrollbar { display: none } .no-scrollbar { scrollbar-width: none }
        @keyframes modal-bg { from { opacity: 0 } to { opacity: 1 } }
        @keyframes modal-in { from { opacity: 0; transform: scale(.94) translateY(14px) } to { opacity: 1; transform: none } }
        .animate-modal-bg { animation: modal-bg .3s ease-out forwards }
        .animate-modal-content { animation: modal-in .45s cubic-bezier(.16,1,.3,1) forwards }
        .search-shell:focus-within { box-shadow: 0 0 0 4px rgba(38,103,255,.14), 0 20px 60px -12px rgba(38,103,255,.35); border-color: #93b4ff }
        .fb-float-btn .fb-btn-container {
          --btn-color: #2667ff;
          --corner-color: rgba(38, 103, 255, 0.45);
          --timing-function: cubic-bezier(0, 0, 0, 3);
          --duration: 260ms;
        }
        .fb-float-btn .fb-btn {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(0, 0, 0, 0.08)), var(--btn-color);
          box-shadow:
            1px 1px 2px -1px rgba(255, 255, 255, 0.75) inset,
            0 2px 2px rgba(38, 103, 255, 0.14),
            0 6px 10px rgba(38, 103, 255, 0.18),
            0 14px 24px -6px rgba(38, 103, 255, 0.35);
          transition: transform var(--duration) var(--timing-function), filter var(--duration) var(--timing-function), box-shadow var(--duration) ease;
        }
        .fb-float-btn .fb-btn-text {
          background-image: linear-gradient(180deg, #ffffff, rgba(255, 255, 255, 0.88));
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.35)) drop-shadow(0 -1px 0 rgba(0, 20, 90, 0.35));
          transition: transform var(--duration) var(--timing-function), filter var(--duration) var(--timing-function);
        }
        .fb-float-btn .fb-btn-drawer {
          z-index: 0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(238, 243, 255, 0.94));
          border: 1px solid rgba(38, 103, 255, 0.24);
          color: #1e293b;
          box-shadow: 0 8px 20px -4px rgba(38, 103, 255, 0.24);
          filter: blur(2px);
          transition: transform calc(0.6 * var(--duration)) ease, filter var(--duration) ease, opacity calc(0.6 * var(--duration)) ease;
        }
        .fb-float-btn .fb-btn-corner {
          stroke: var(--corner-color);
          stroke-width: 1.4;
          transition: transform var(--duration) var(--timing-function), filter var(--duration) var(--timing-function);
        }
        .fb-float-btn .fb-corner-1 { top: -8px; left: -8px; transform: rotate(90deg); }
        .fb-float-btn .fb-corner-2 { top: -8px; right: -8px; transform: rotate(180deg); }
        .fb-float-btn .fb-corner-3 { bottom: -8px; right: -8px; transform: rotate(-90deg); }
        .fb-float-btn .fb-corner-4 { bottom: -8px; left: -8px; transform: rotate(0deg); }

        .fb-float-btn .fb-btn-container:hover,
        .fb-float-btn .fb-btn-container:focus-within {
          --corner-color: rgba(38, 103, 255, 0.55);
        }
        .fb-float-btn .fb-btn-container:hover .fb-btn,
        .fb-float-btn .fb-btn-container:focus-within .fb-btn {
          transform: scale(1.05);
          filter: drop-shadow(0 16px 20px rgba(38, 103, 255, 0.28));
        }
        .fb-float-btn .fb-btn-container:hover .fb-btn-text,
        .fb-float-btn .fb-btn-container:focus-within .fb-btn-text {
          transform: scale(1.03);
          filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.45)) drop-shadow(0 4px 6px rgba(0, 20, 90, 0.35));
        }
        .fb-float-btn .fb-btn-container:hover .fb-drawer-top,
        .fb-float-btn .fb-btn-container:focus-within .fb-drawer-top {
          transform: translateY(-25px);
          filter: blur(0px);
          opacity: 1;
        }
        .fb-float-btn .fb-btn-container:hover .fb-drawer-bottom,
        .fb-float-btn .fb-btn-container:focus-within .fb-drawer-bottom {
          transform: translateY(25px);
          filter: blur(0px);
          opacity: 1;
          color: #2667ff;
        }
        .fb-float-btn .fb-btn-container:hover .fb-corner-1,
        .fb-float-btn .fb-btn-container:focus-within .fb-corner-1 {
          transform: translate(-9px, -9px) rotate(90deg);
          filter: drop-shadow(-9px 9px 1px var(--corner-color)) drop-shadow(-18px 18px 1.5px var(--corner-color));
        }
        .fb-float-btn .fb-btn-container:hover .fb-corner-2,
        .fb-float-btn .fb-btn-container:focus-within .fb-corner-2 {
          transform: translate(9px, -9px) rotate(180deg);
          filter: drop-shadow(-9px 9px 1px var(--corner-color)) drop-shadow(-18px 18px 1.5px var(--corner-color));
        }
        .fb-float-btn .fb-btn-container:hover .fb-corner-3,
        .fb-float-btn .fb-btn-container:focus-within .fb-corner-3 {
          transform: translate(9px, 9px) rotate(-90deg);
          filter: drop-shadow(-9px 9px 1px var(--corner-color)) drop-shadow(-18px 18px 1.5px var(--corner-color));
        }
        .fb-float-btn .fb-btn-container:hover .fb-corner-4,
        .fb-float-btn .fb-btn-container:focus-within .fb-corner-4 {
          transform: translate(-9px, 9px) rotate(0deg);
          filter: drop-shadow(-9px 9px 1px var(--corner-color)) drop-shadow(-18px 18px 1.5px var(--corner-color));
        }
        .fb-float-btn .fb-btn-container:active .fb-btn {
          transform: scale(0.96);
        }
        .fb-float-btn .fb-btn-container:active .fb-drawer-top,
        .fb-float-btn .fb-btn-container:active .fb-drawer-bottom {
          transform: translateY(0px) scale(0.75);
        }
        .fb-float-btn--green .fb-btn-container {
          --btn-color: #10b981;
          --corner-color: rgba(16, 185, 129, 0.48);
        }
        .fb-float-btn--green .fb-btn {
          background: linear-gradient(135deg, #22c55e, #059669);
          box-shadow:
            1px 1px 2px -1px rgba(255, 255, 255, 0.75) inset,
            0 2px 2px rgba(16, 185, 129, 0.16),
            0 6px 10px rgba(16, 185, 129, 0.2),
            0 14px 24px -6px rgba(5, 150, 105, 0.38);
        }
        .fb-float-btn--green .fb-btn-drawer {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(236, 253, 245, 0.94));
          border-color: rgba(16, 185, 129, 0.26);
          box-shadow: 0 8px 20px -4px rgba(16, 185, 129, 0.24);
        }
        .fb-float-btn--green .fb-btn-container:hover,
        .fb-float-btn--green .fb-btn-container:focus-within {
          --corner-color: rgba(16, 185, 129, 0.6);
        }
        .fb-float-btn--green .fb-btn-container:hover .fb-btn,
        .fb-float-btn--green .fb-btn-container:focus-within .fb-btn {
          filter: drop-shadow(0 16px 20px rgba(16, 185, 129, 0.3));
        }
        .fb-float-btn--green .fb-btn-container:hover .fb-drawer-bottom,
        .fb-float-btn--green .fb-btn-container:focus-within .fb-drawer-bottom {
          color: #059669;
        }
        @media (prefers-reduced-motion: reduce) {
          .shimmer-text, .pulse-ring, [class*="drift"] { animation: none !important }
          .fb-float-btn * { transition: none !important; }
        }
      `}</style>

      <section ref={heroRef} className="relative min-h-[calc(100svh-68px)] lg:min-h-screen w-full overflow-hidden flex items-center justify-center px-4 sm:px-6 pt-10 pb-14 lg:py-24">
        {/* Aurora */}
        <div className="absolute -top-40 -left-40 w-[620px] h-[620px] rounded-full bg-[#2667ff]/20 blur-[170px] pointer-events-none" style={{ animation: "drift-a 18s ease-in-out infinite" }} />
        <div className="absolute hidden sm:block top-20 -right-40 w-[560px] h-[560px] rounded-full bg-[#2667ff]/20 blur-[170px] pointer-events-none" style={{ animation: "drift-b 22s ease-in-out infinite" }} />

        {/* Base grid */}
        <div
          className="absolute inset-x-0 top-0 h-screen pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(to right,#829cec30 1px,transparent 1px),linear-gradient(to bottom,#829cec30 1px,transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse 75% 65% at 50% 0%,#000 55%,transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 0%,#000 55%,transparent 100%)",
          }}
        />
        {/* Cursor-lit grid */}
        <div
          ref={glowRef}
          className="absolute inset-x-0 top-0 h-screen pointer-events-none hidden md:block"
          style={{
            "--mx": "50%", "--my": "30%",
            backgroundImage: "linear-gradient(to right,#2667ff90 1px,transparent 1px),linear-gradient(to bottom,#2667ff90 1px,transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(260px circle at var(--mx) var(--my),#000,transparent 70%)",
            WebkitMaskImage: "radial-gradient(260px circle at var(--mx) var(--my),#000,transparent 70%)",
          }}
        />

        {/* ── Floating pieces ── */}
        <div ref={(el) => (floatRefs.current[0] = el)} className="absolute hidden lg:block z-20 top-[20%] left-[4%] -rotate-2 hover:z-30">
          <SoundWrapper>
            <FloatingActionBtn
              href="/new-gen"
              label="Next-Gen Colleges"
              topText="AI & Tech Degrees"
              bottomText="Explore Now →"
              icon={
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M12 2l2.4 6.9 6.9 2.4-6.9 2.4-2.4 6.9-2.4-6.9-6.9-2.4 6.9-2.4z" />
                </svg>
              }
            />
          </SoundWrapper>
        </div>

        <div ref={(el) => (floatRefs.current[1] = el)} className="absolute hidden lg:block z-20 bottom-[22%] left-[4.5%] rotate-2 hover:z-30">
          <SoundWrapper>
            <FloatingActionBtn
              href="/online-colleges"
              label="Online Colleges"
              topText="UGC-Entitled"
              bottomText="View Degrees →"
              icon={<Wifi size={16} />}
            />
          </SoundWrapper>
        </div>

        <div ref={(el) => (floatRefs.current[2] = el)} className="hidden lg:block absolute z-20 top-[20%] right-[4%] rotate-2 hover:z-30">
          <SoundWrapper>
            <FloatingActionBtn
              href="/study-abroad"
              label="Study Abroad"
              topText="Global Universities"
              bottomText="Explore Abroad →"
              icon={<Globe2 size={16} />}
            />
          </SoundWrapper>
        </div>

        <SoundWrapper>
          <div ref={(el) => (floatRefs.current[3] = el)} className="hidden lg:block absolute z-20 -rotate-2 bottom-[22%] right-[4.5%] hover:z-30">
            <FloatingActionBtn
              variant="green"
              onClick={() => setSidebarOpen((p) => !p)}
              ariaLabel="Open live updates"
              label="Live Updates"
              topText={`${all.length} New Notices`}
              bottomText="Open Alerts →"
              icon={<BellIcon size={16} />}
              badgeCount={all.length}
            />
          </div>
        </SoundWrapper>

        {/* ── Centre ── */}
        <div className="relative z-20 text-center max-w-[760px] w-full mx-auto">
          {/* Mobile Live Updates Pill */}
          <div className="lg:hidden flex justify-center mb-5">
            <button
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Open live updates"
              className="inline-flex items-center gap-2.5 text-white rounded-full pl-2 pr-3.5 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 border border-white/30 shadow-[0_10px_25px_-6px_rgba(16,185,129,0.55)] active:scale-95 transition-transform"
            >
              <span className="relative w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <BellIcon size={13} />
                <span className="absolute -top-0.5 -right-0.5 min-w-3.5 h-3.5 px-1 bg-rose-500 rounded-full border border-white text-[8px] font-bold flex items-center justify-center">{all.length}</span>
              </span>
              <span className="text-[11px] font-extrabold tracking-tight">Live Updates · {all.length} new</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <h1 className="font-extrabold leading-[1.06] tracking-[-0.035em] text-indigo-950 mb-4 lg:mb-5 text-[2.35rem] sm:text-5xl lg:text-[clamp(2.6rem,6.4vw,5rem)]">
            <Word>Find</Word> <Word>Your</Word> <Word>Perfect</Word>
            <br />
            <Word className="shimmer-text bg-gradient-to-r from-[#2667ff] via-[#7aa5ff] to-[#2667ff] bg-clip-text text-transparent">College</Word>{" "}
            <Word>Journey</Word>
          </h1>

          <p ref={subRef} className="text-gray-500 max-w-[560px] mx-auto mb-7 lg:mb-10 text-sm sm:text-base lg:text-lg leading-relaxed px-2 sm:px-0">
            Explore thousands of colleges, compare programs, check cutoffs and get personalised recommendations in one place.
          </p>

          {/* Search */}
          <div
            ref={searchRef}
            className="search-shell flex items-center bg-white rounded-full pl-4 sm:pl-6 pr-1.5 sm:pr-2 py-1.5 sm:py-2 gap-2.5 sm:gap-3 max-w-[560px] mx-auto border border-indigo-100 shadow-[0_10px_40px_-10px_rgba(38,103,255,0.3)] transition-all duration-300"
          >
            <svg className="shrink-0 text-[#2667ff]" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
            <input
              type="text"
              aria-label="Search colleges"
              placeholder={`e.g. ${PLACEHOLDERS[phIdx]}`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go(query.trim())}
              className="flex-1 min-w-0 bg-transparent outline-none text-sm sm:text-base text-gray-900 placeholder:text-gray-400"
            />
            <button
              onClick={() => go(query.trim())}
              aria-label="Search"
              className="btn relative overflow-hidden group bg-gradient-to-r from-[#2667ff] to-[#3f8efc] text-white font-semibold text-[0.95rem] rounded-full px-4 sm:px-7 py-2.5 sm:py-3 whitespace-nowrap shadow-[0_8px_20px_-4px_rgba(38,103,255,0.5)] transition-transform duration-200 active:scale-95"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <span className="relative hidden lg:block">Find Colleges</span>
              <SendHorizontal size={18} className="relative lg:hidden" />
            </button>
          </div>

          {/* Stats */}
          <div ref={statsRef} className="grid grid-cols-3 items-start max-w-md sm:max-w-xl mx-auto mt-9 lg:mt-12 divide-x divide-indigo-100">
            {STATS.map((s) => (
              <div key={s.label} className="px-2 sm:px-8 text-center">
                <div className="font-extrabold text-[#2667ff] text-xl sm:text-2xl tracking-tight tabular-nums leading-none">
                  <span data-count={s.n}>0</span>{s.suffix}
                </div>
                <div className="text-gray-500 text-[11px] sm:text-xs mt-1.5 leading-tight">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Mobile Quick Pathway Pills */}
          <div className="lg:hidden mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/new-gen"
              className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white shadow-[0_10px_24px_-6px_rgba(38,103,255,0.45)] rounded-[14px] px-3.5 py-2 text-[11px] font-bold active:scale-95 transition-transform"
            >
              Next-Gen Colleges
            </Link>
            <Link
              href="/online-colleges"
              className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white shadow-[0_10px_24px_-6px_rgba(38,103,255,0.45)] rounded-[14px] px-3.5 py-2 text-[11px] font-bold active:scale-95 transition-transform"
            >
              <Wifi size={12} />
              Online Colleges
            </Link>
            <Link
              href="/study-abroad"
              className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white shadow-[0_10px_24px_-6px_rgba(38,103,255,0.45)] rounded-[14px] px-3.5 py-2 text-[11px] font-bold active:scale-95 transition-transform"
            >
              <Globe2 size={12} />
              Study Abroad
            </Link>
          </div>
        </div>

        {/* ═════════ Notification sidebar ═════════ */}
        <div ref={overlayRef} onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[3px]" style={{ display: "none" }} />

        <aside
          ref={sidebarRef}
          className="fixed top-0 right-0 h-full z-50 flex-col bg-white shadow-[-10px_0_60px_rgba(38,103,255,0.16)] w-[min(420px,92vw)]"
          style={{ display: "none", borderRadius: "28px 0 0 28px" }}
        >
          <div className="px-6 pt-7 pb-5 border-b border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2667ff] to-[#3f8efc] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(38,103,255,0.35)]">
                  <BellIcon size={18} />
                </div>
                <div>
                  <h2 className="font-bold text-[1.1rem] text-gray-900 leading-tight">Live Updates</h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Exam and college notices as they happen</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} aria-label="Close" className="w-8 h-8 rounded-xl flex items-center justify-center bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="flex gap-2 px-5 py-3 overflow-x-auto no-scrollbar border-b border-gray-100">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 ${
                  activeTab === tab ? "bg-[#2667ff] text-white shadow-[0_4px_12px_rgba(38,103,255,0.35)]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 overscroll-contain">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-300 gap-3">
                <BellIcon size={40} />
                <span className="text-sm text-gray-400">No {activeTab.toLowerCase()} notices right now</span>
              </div>
            ) : (
              notifications.map((n) => {
                const tag = n.category || n.tag;
                const ts = TAG[tag] ?? TAG.Academics;
                return (
                  <button
                    data-item
                    key={n._id || n.id}
                    onClick={() => { setSelected(n); setSidebarOpen(false); }}
                    className="group w-full text-left flex items-start gap-3 p-4 rounded-2xl border border-gray-100 transition-all duration-200 hover:border-[#2667ff]/30 hover:bg-[#2667ff]/[0.04] hover:translate-x-1"
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-[11px] font-bold ${ts.wrap}`}>{(tag || "N")[0]}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13px] font-semibold text-gray-800 leading-snug group-hover:text-[#2667ff] transition-colors">{n.title}</span>
                      <span className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="text-[11px] text-gray-400">{fmtDate(n)}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ts.badge}`}>{tag}</span>
                      </span>
                    </span>
                    <svg className="shrink-0 mt-1 text-gray-300 group-hover:text-[#2667ff] group-hover:translate-x-0.5 transition-all" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
                  </button>
                );
              })
            )}
          </div>

          <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/60">
            <Link href="/explore" onClick={() => setSidebarOpen(false)} className="block text-center w-full py-3 rounded-2xl text-white font-bold text-[13px] bg-gradient-to-r from-[#2667ff] to-[#3f8efc] shadow-[0_6px_18px_rgba(38,103,255,0.3)] transition-all hover:-translate-y-0.5 active:scale-[0.98]">
              Open full portal
            </Link>
          </div>
        </aside>

        {/* ═════════ Detail modal ═════════ */}
        {selected && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-modal-bg cursor-pointer" onClick={() => setSelected(null)} />
            <div className="relative bg-white rounded-[28px] w-full max-w-[500px] shadow-2xl p-7 sm:p-8 animate-modal-content">
              <button onClick={() => setSelected(null)} aria-label="Close" className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                <CloseIcon />
              </button>

              <div className="flex items-center gap-3 mb-5">
                <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${(TAG[selected.category || selected.tag] ?? TAG.Academics).badge}`}>
                  {selected.category || selected.tag}
                </span>
                <span className="text-[13px] text-gray-400 font-medium">{fmtDate(selected)}</span>
              </div>

              <h3 className="text-[1.4rem] font-bold text-gray-900 mb-4 leading-[1.3] pr-8">{selected.title}</h3>

              {selected.summary || selected.fullDetail ? (
                <div className="text-[15px] text-gray-600 space-y-3 mb-7 max-h-[40vh] overflow-y-auto no-scrollbar pr-2">
                  {selected.summary && <p className="font-medium text-gray-800">{selected.summary}</p>}
                  {selected.fullDetail && <p className="whitespace-pre-wrap leading-relaxed">{selected.fullDetail}</p>}
                </div>
              ) : (
                <p className="text-[15px] text-gray-500 mb-7">No further details are available for this notice yet.</p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button onClick={() => setSelected(null)} className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors text-sm">Close</button>
                {selected.url && (
                  <a href={selected.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2667ff] to-[#3f8efc] text-white px-5 py-2.5 rounded-xl font-semibold shadow-[0_6px_18px_rgba(38,103,255,0.35)] hover:-translate-y-0.5 transition-all text-sm">
                    Read more
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}