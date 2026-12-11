"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ArrowRight, ArrowUpRight, Video, Users, Clock, Mic } from "lucide-react";
import { getWebinarsApi } from "../lib/webinarApi";

// ─── Data ────────────────────────────────────────────────────────────────────

const aiMatches = [
  { name: "IIT Bombay",       location: "Mumbai",     score: 98, type: "Engineering" },
  { name: "BITS Pilani",      location: "Rajasthan",  score: 94, type: "Science"     },
  { name: "NIT Trichy",       location: "Tamil Nadu", score: 91, type: "Engineering" },
  { name: "Delhi University", location: "Delhi",      score: 87, type: "Arts"        },
];

const SUGGESTIONS = ["Engineering in Mumbai", "MBBS low cutoff", "MBA in Delhi", "Law via CLAT"];
const RING = 2 * Math.PI * 16;

const FALLBACK_WEBINARS = [
  { _id: "1",  title: "IIT JEE 2025 Strategy",    name: "Dr. Ramesh Kumar",   status: "LIVE",     viewers: "1.2K watching",  time: "Live now",           icon: "🎯", url: "https://collegy.in" },
  { _id: "2",  title: "NEET Prep Masterclass",    name: "Prof. Ananya Singh", status: "UPCOMING", viewers: "850 registered", time: "Today · 5:00 PM",    icon: "🔬", url: "https://collegy.in" },
  { _id: "3",  title: "College Application Tips", name: "Aditi Sharma",       status: "UPCOMING", viewers: "620 registered", time: "Tomorrow · 3:00 PM", icon: "📝", url: "https://collegy.in" },
  { _id: "4",  title: "Scholarship Guide 2025",   name: "Rahul Mehta",        status: "RECORDED", viewers: "3.4K views",     time: "Watch anytime",      icon: "🏆", url: "https://collegy.in" },
  { _id: "5",  title: "Engineering Career Paths", name: "Vikram Nair",        status: "UPCOMING", viewers: "530 registered", time: "Sat · 11:00 AM",     icon: "⚙️", url: "https://collegy.in" },
  { _id: "6",  title: "MBA Admissions 2025",      name: "Priya Khanna",       status: "UPCOMING", viewers: "920 registered", time: "Today · 7:00 PM",    icon: "💼", url: "https://collegy.in" },
  { _id: "7",  title: "CUET Strategy Session",    name: "Dr. Suresh Iyer",    status: "LIVE",     viewers: "2.1K watching",  time: "Live now",           icon: "📚", url: "https://collegy.in" },
  { _id: "8",  title: "Study Abroad 101",         name: "Neha Bose",          status: "RECORDED", viewers: "5.6K views",     time: "Watch anytime",      icon: "✈️", url: "https://collegy.in" },
  { _id: "9",  title: "Financial Aid & Loans",    name: "Arjun Sethi",        status: "UPCOMING", viewers: "410 registered", time: "Sun · 4:00 PM",      icon: "💰", url: "https://collegy.in" },
  { _id: "10", title: "Law School Journey",       name: "Kavya Menon",        status: "UPCOMING", viewers: "340 registered", time: "Mon · 6:00 PM",      icon: "⚖️", url: "https://collegy.in" },
];

const STATUS = {
  LIVE:     { chip: "text-red-600 bg-red-50",           btn: "bg-red-500 hover:bg-red-600",       cta: "Join" },
  UPCOMING: { chip: "text-[#3D6BE8] bg-[#3D6BE8]/10",   btn: "bg-[#3D6BE8] hover:bg-[#2B59D9]",   cta: "Register" },
  RECORDED: { chip: "text-zinc-500 bg-zinc-100",        btn: "bg-zinc-900 hover:bg-zinc-700",     cta: "Watch" },
};

const Dot = () => (
  <span className="relative flex h-1.5 w-1.5">
    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping" />
    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
  </span>
);

// ─── Webinar row ─────────────────────────────────────────────────────────────

const WebinarRow = ({ webinar }) => {
  const st = STATUS[webinar.status] ?? STATUS.UPCOMING;
  const open = () => webinar.url && window.open(webinar.url, "_blank", "noopener,noreferrer");
  return (
    <article
      onClick={open}
      className="group flex items-center gap-4 p-4 mb-3 rounded-3xl bg-white border-2 border-[#3D6BE8]/30 cursor-pointer transition-all duration-300 hover:border-[#3D6BE8] hover:translate-x-1 hover:shadow-[0_16px_36px_-18px_rgba(61,107,232,0.6)]"
    >
      <span className="w-14 h-14 shrink-0 rounded-2xl bg-zinc-50 group-hover:bg-[#3D6BE8]/10 flex items-center justify-center text-2xl transition-colors">
        {webinar.icon || "🎯"}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wide rounded-full px-2 py-0.5 ${st.chip}`}>
            {webinar.status === "LIVE" && <Dot />}
            {webinar.status}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-zinc-400 truncate"><Clock size={11} />{webinar.time}</span>
        </div>
        <h4 className="text-[15px] font-bold text-zinc-900 truncate group-hover:text-[#3D6BE8] transition-colors">{webinar.title}</h4>
        <p className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5 truncate">
          <span className="flex items-center gap-1 truncate"><Mic size={11} />{webinar.name || webinar.host || "Expert speaker"}</span>
          <span className="flex items-center gap-1 shrink-0"><Users size={11} />{webinar.viewers}</span>
        </p>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); open(); }}
        className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold text-white transition-colors ${st.btn}`}
      >
        {st.cta}
      </button>
    </article>
  );
};

// ─── Main ────────────────────────────────────────────────────────────────────

export default function CollegyDashboard() {
  const router = useRouter();
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const tween = useRef(null);

  const [webinars, setWebinars] = useState(FALLBACK_WEBINARS);
  const [query, setQuery] = useState("");
  const go = (q) => router.push(q ? `/AiCollegePredictor?q=${encodeURIComponent(q)}` : "/AiCollegePredictor");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getWebinarsApi();
        if (active && data?.length) setWebinars(data);
      } catch (err) {
        console.error("Error loading webinars from backend:", err);
      }
    })();
    return () => { active = false; };
  }, []);

  const liveCount = webinars.filter((w) => w.status === "LIVE").length;
  const feed = webinars.length < 5 ? [...webinars, ...webinars, ...webinars, ...webinars] : [...webinars, ...webinars];

  // Scan line + card reveal (AI card contents stay exactly as designed)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray(".match-tile");
      const rings = gsap.utils.toArray(".ring-fg");
      const fillRings = () => rings.forEach((r, i) => {
        const c = Number(r.dataset.c), sc = Number(r.dataset.score);
        gsap.fromTo(r, { strokeDashoffset: c }, { strokeDashoffset: c * (1 - sc / 100), duration: 1.4, delay: 0.4 + i * 0.12, ease: "expo.out" });
      });
      if (reduce) return;

      // "AI is scanning" spotlight moves tile to tile
      const tl = gsap.timeline({ repeat: -1, delay: 2.4 });
      tiles.forEach((t) => {
        tl.to(t, { borderColor: "#3D6BE8", boxShadow: "0 14px 30px -12px rgba(61,107,232,0.55)", duration: 0.35 })
          .to(t, { borderColor: "#e4e4e7", boxShadow: "0 0 0 rgba(0,0,0,0)", duration: 0.35 }, "+=0.9");
      });
      const cards = gsap.utils.toArray("[data-card]");
      gsap.set(cards, { opacity: 0, y: 48 });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          gsap.to(en.target, { opacity: 1, y: 0, duration: 1, ease: "expo.out", delay: en.target.dataset.card === "feed" ? 0.15 : 0 });
          if (en.target.dataset.card === "ai") fillRings();
          io.unobserve(en.target);
        });
      }, { threshold: 0.12 });
      cards.forEach((c) => io.observe(c));
      return () => io.disconnect();
    }, rootRef);
    return () => ctx.revert();
  }, []);

  // Vertical webinar feed
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      tween.current = gsap.to(el, { y: -el.scrollHeight / 2, duration: webinars.length * 5, ease: "none", repeat: -1 });
    }, rootRef);
    return () => ctx.revert();
  }, [webinars.length]);

  const speed = (s) => tween.current && gsap.to(tween.current, { timeScale: s, duration: 0.5, overwrite: true });

  return (
    <section ref={rootRef} className="relative px-5 lg:px-16 py-20 text-zinc-900 selection:bg-[#3D6BE8]/30 overflow-x-hidden">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* ══════════ LEFT · AI COLLEGE SEARCH ══════════ */}
        <div
          data-card="ai"
          className="lg:col-span-7 relative overflow-hidden rounded-[3rem] p-8 sm:p-10 border-2 border-white bg-gradient-to-br from-[#f4f7ff] via-[#e6edff] to-[#d5e1ff] shadow-2xl shadow-[#3D6BE8]/20"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#3D6BE833 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(ellipse 60% 55% at 100% 0%, #000, transparent)",
              WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 100% 0%, #000, transparent)",
            }}
          />

          <div className="relative">
            {/* Title row */}
            <div className="flex items-center justify-between gap-4 mb-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-zinc-900 rounded-2xl">
                  <Search size={20} className="text-[#3D6BE8]" />
                </div>
                <div>
                  <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400">Match-Engine v2</h2>
                  <p className="text-xl font-bold">AI College Search</p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-2 text-[11px] font-bold text-[#3D6BE8] bg-white/80 border border-[#3D6BE8]/20 rounded-full px-3 py-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#3D6BE8] opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#3D6BE8]" />
                </span>
                AI optimised
              </span>
            </div>

            {/* Headline */}
            <h3 className="text-4xl sm:text-5xl font-black tracking-tighter leading-[1.04] mb-8">
              Find your{" "}
              <span className="relative inline-block italic text-zinc-500">
                random
                <span className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#3D6BE8]" />
              </span>
              <br />
              <span className="text-[#3D6BE8]">dream</span> college.
            </h3>

            {/* Search */}
            <div className="flex items-center gap-2 bg-white border border-zinc-100 p-2 rounded-[2rem] shadow-[0_14px_34px_-16px_rgba(61,107,232,0.5)] focus-within:border-[#3D6BE8] transition-all">
              <div className="bg-[#3D6BE8] p-3.5 rounded-full shadow-sm text-white shrink-0">
                <Sparkles size={20} />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && go(query.trim())}
                aria-label="Describe your ideal college"
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-zinc-800 font-medium placeholder:text-zinc-400 px-2"
                placeholder="e.g. Engineering in Mumbai…"
              />
              <button
                onClick={() => go(query.trim())}
                className="group inline-flex items-center gap-2 shrink-0 px-5 py-3 rounded-full bg-zinc-900 text-white text-sm font-bold transition-all hover:bg-black active:scale-95"
              >
                Match me
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => go(q)}
                  className="text-xs font-medium text-zinc-600 bg-white/70 border border-white rounded-full px-3 py-1.5 transition-all hover:text-[#3D6BE8] hover:border-[#3D6BE8]/40 hover:-translate-y-0.5"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Matches */}
            <div className="mt-9">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Sample matches</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {aiMatches.map((c) => (
                  <div key={c.name} className="match-tile flex items-center gap-3 p-3.5 rounded-2xl bg-white/90 border border-zinc-200">
                    <div className="w-11 h-11 rounded-xl bg-zinc-900 flex items-center justify-center text-[#3D6BE8] font-black text-xs shrink-0">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-zinc-900 truncate">{c.name}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{c.location} · {c.type}</p>
                    </div>
                    <div className="relative w-11 h-11 shrink-0" title={`${c.score}% match`}>
                      <svg viewBox="0 0 40 40" className="w-full h-full -rotate-90">
                        <circle cx="20" cy="20" r="16" fill="none" stroke="#e4e4e7" strokeWidth="4" />
                        <circle
                          className="ring-fg" cx="20" cy="20" r="16" fill="none" stroke="#3D6BE8" strokeWidth="4" strokeLinecap="round"
                          strokeDasharray={RING} data-c={RING} data-score={c.score}
                          style={{ strokeDashoffset: RING * (1 - c.score / 100) }}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-[#3D6BE8]">{c.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══════════ RIGHT · WEBINARS ══════════ */}
        <div
          data-card="feed"
          className="lg:col-span-5 flex flex-col bg-[#3D6BE8]/10 rounded-[3rem] p-8 border-2 border-zinc-100 shadow-2xl shadow-black/20 overflow-hidden min-h-[560px]"
        >
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center shadow-lg shrink-0">
                <Video size={20} className="text-[#3D6BE8]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black tracking-tighter text-zinc-900">
                    Live <span className="italic text-[#3D6BE8]">Webinars</span>
                  </h3>
                  {liveCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-red-600 bg-white ring-1 ring-red-100 rounded-full px-2 py-1">
                      <Dot />{liveCount} live
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-semibold text-[#3D6BE8] uppercase">Expert sessions for your college journey</p>
              </div>
            </div>
            <button className="flex items-center gap-1 text-xs font-bold text-[#3D6BE8] hover:underline shrink-0">
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="relative flex-1 min-h-[400px]" onMouseEnter={() => speed(0)} onMouseLeave={() => speed(1)}>
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                maskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)",
              }}
            >
              <div ref={trackRef}>
                {feed.map((w, i) => <WebinarRow key={`${w._id || w.id || i}-${i}`} webinar={w} />)}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}