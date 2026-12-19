"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FiArrowRight,
  FiCheckCircle,
  FiCompass,
  FiCpu,
  FiMapPin,
  FiShield,
  FiStar,
} from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS = [
  { text: "Finale", accent: true },
  { text: "Beacon", accent: true },
  { text: "is" },
  { text: "where" },
  { text: "students" },
  { text: "discover" },
  { text: "their" },
  { text: "perfect", italic: true },
  { text: "college", italic: true },
  { text: "—" },
  { text: "powered" },
  { text: "by" },
  { text: "AI", accent: true },
  { text: "matching,", accent: true },
  { text: "verified" },
  { text: "campus" },
  { text: "data," },
  { text: "and" },
  { text: "real" },
  { text: "guidance" },
  { text: "at" },
  { text: "every" },
  { text: "step." },
];

const HIGHLIGHTS = [
  { icon: FiCpu, label: "AI-Matched Fit" },
  { icon: FiShield, label: "Verified Data" },
  { icon: FiCompass, label: "Clear Pathways" },
];

const Mission = () => {
  const containerRef = useRef(null);
  const leftCardRef = useRef(null);
  const rightCardRef = useRef(null);
  const badgeRefs = useRef([]);
  const whatsappBtnRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const btn = whatsappBtnRef.current;

    const ctx = gsap.context(() => {
      if (!reduce) {
        // Section header + visual cards entrance (opacity 0 -> 1)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 78%",
            once: true,
          },
        });

        tl.from(".mission-header", {
          opacity: 0,
          y: 26,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
        })
          .from(
            [leftCardRef.current, rightCardRef.current],
            {
              opacity: 0,
              y: 36,
              scale: 0.96,
              duration: 0.8,
              stagger: 0.14,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.4"
          )
          .from(
            ".mission-word",
            {
              opacity: 0,
              y: 14,
              duration: 0.45,
              stagger: 0.032,
              ease: "power2.out",
              clearProps: "transform",
            },
            "-=0.55"
          )
          .from(
            ".mission-meta",
            {
              opacity: 0,
              y: 18,
              duration: 0.55,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.35"
          );

        // Ambient float on badges
        badgeRefs.current.filter(Boolean).forEach((badge, index) => {
          gsap.to(badge, {
            y: index % 2 === 0 ? -12 : 12,
            duration: 2.8 + index * 0.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.4,
          });
        });
      }

      // WhatsApp floating CTA ScrollTrigger
      if (btn) {
        gsap.set(btn, { autoAlpha: 0, x: 80, scale: 0.75 });
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: "top 80%",
          end: "bottom 10%",
          onEnter: () =>
            gsap.to(btn, { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" }),
          onLeave: () =>
            gsap.to(btn, { autoAlpha: 0, x: 80, scale: 0.75, duration: 0.35, ease: "power2.in" }),
          onEnterBack: () =>
            gsap.to(btn, { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" }),
          onLeaveBack: () =>
            gsap.to(btn, { autoAlpha: 0, x: 80, scale: 0.75, duration: 0.35, ease: "power2.in" }),
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const addToRefs = (el) => {
    if (el && !badgeRefs.current.includes(el)) {
      badgeRefs.current.push(el);
    }
  };

  return (
    <section
      ref={containerRef}
      className="relative py-16 sm:py-24 px-5 sm:px-8 lg:px-16 overflow-hidden"
    >
      {/* Subtle Ambient Brand Glow */}
      <div className="pointer-events-none absolute top-1/3 left-[-8%] w-[420px] h-[420px] rounded-full bg-[#2667ff]/10 blur-[120px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Header ── */}
        <div className="mission-header flex flex-col items-center text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#2667ff]/20 shadow-sm mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2667ff] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.28em] text-[#2667ff]">
              Students · Colleges · Clarity
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.95] text-zinc-900">
            Our{" "}
            <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic pr-2">
              Mission
            </span>
          </h2>
          <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-4" />
        </div>

        {/* ── Content Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* ══ LEFT: LAYERED EDITORIAL MEDIA STACK ══ */}
          <div className="lg:col-span-6 relative flex items-end gap-4 sm:gap-6 h-[380px] sm:h-[470px] lg:h-[540px]">
            {/* Primary Student Card */}
            <div
              ref={leftCardRef}
              className="relative flex-1 h-full rounded-[2.25rem] sm:rounded-[2.75rem] border-[3px] border-white shadow-[0_24px_60px_-15px_rgba(38,103,255,0.22)] overflow-visible bg-white"
            >
              <div className="relative w-full h-full rounded-[2.1rem] sm:rounded-[2.6rem] overflow-hidden">
                <img
                  src="/assets/vikas.jpeg"
                  className="w-full h-full object-cover"
                  alt="Student speaker on stage"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <div className="absolute bottom-5 sm:bottom-7 left-4 sm:left-6 flex items-center gap-2.5">
                  <img
                    src="/assets/vikas.jpeg"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white object-cover shadow-md"
                    alt="Vikas"
                  />
                  <div className="leading-tight">
                    <span className="text-white text-sm sm:text-base font-bold flex items-center gap-1.5">
                      Vikas
                      <FiCheckCircle size={14} className="text-[#3f8efc]" />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                      Student Community
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Pill — AI Match */}
              <div
                ref={addToRefs}
                className="hidden sm:flex absolute top-[18%] -right-6 lg:-right-8 bg-white/95 backdrop-blur-xl border-2 border-white px-4 py-2.5 rounded-2xl shadow-[0_14px_30px_-8px_rgba(38,103,255,0.28)] items-center gap-2 z-20"
              >
                <span className="w-7 h-7 rounded-lg bg-[#2667ff] text-white flex items-center justify-center">
                  <FiStar size={13} />
                </span>
                <span className="text-zinc-900 font-extrabold text-xs tracking-tight whitespace-nowrap">
                  98% AI Match
                </span>
              </div>

              {/* Floating Pill — Colleges */}
              <div
                ref={addToRefs}
                className="hidden sm:flex absolute bottom-[22%] -left-4 lg:-left-6 bg-white/95 backdrop-blur-xl border-2 border-white px-4 py-2.5 rounded-2xl shadow-[0_14px_30px_-8px_rgba(15,23,42,0.16)] items-center gap-2 z-20"
              >
                <span className="w-7 h-7 rounded-lg bg-blue-50 text-[#2667ff] flex items-center justify-center">
                  <HiAcademicCap size={15} />
                </span>
                <span className="text-zinc-900 font-extrabold text-xs tracking-tight whitespace-nowrap">
                  10,000+ Colleges
                </span>
              </div>
            </div>

            {/* Secondary Campus Card */}
            <div
              ref={rightCardRef}
              className="relative w-[44%] h-[78%] rounded-[2.25rem] sm:rounded-[2.75rem] border-[3px] border-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] overflow-visible bg-white"
            >
              <div className="relative w-full h-full rounded-[2.1rem] sm:rounded-[2.6rem] overflow-hidden">
                <img
                  src="https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg"
                  className="w-full h-full object-cover"
                  alt="Graduating college students"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <div className="absolute bottom-5 sm:bottom-6 left-4 sm:left-5 flex items-center gap-2">
                  <img
                    src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=80&h=80&fit=crop"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white object-cover shadow-md"
                    alt="Campus"
                  />
                  <span className="text-white text-xs sm:text-sm font-bold flex items-center gap-1 truncate">
                    IIT Bombay
                    <FiCheckCircle size={13} className="text-[#3f8efc] shrink-0" />
                  </span>
                </div>
              </div>

              {/* Floating Pill — Cities */}
              <div
                ref={addToRefs}
                className="hidden sm:flex absolute top-[28%] -right-4 lg:-right-6 bg-white/95 backdrop-blur-xl border-2 border-white px-4 py-2.5 rounded-2xl shadow-[0_14px_30px_-8px_rgba(15,23,42,0.16)] items-center gap-2 z-20"
              >
                <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FiMapPin size={13} />
                </span>
                <span className="text-zinc-900 font-extrabold text-xs tracking-tight whitespace-nowrap">
                  500+ Cities
                </span>
              </div>
            </div>
          </div>

          {/* ══ RIGHT: EDITORIAL COPY + ACTIONS ══ */}
          <div className="lg:col-span-6 flex flex-col items-start lg:pl-6">
            <h3 className="text-2xl sm:text-3xl md:text-[2.15rem] lg:text-[2.35rem] font-extrabold text-zinc-900 leading-[1.18] tracking-tight mb-7">
              {STATEMENT_WORDS.map((word, idx) => (
                <span
                  key={idx}
                  className={`mission-word inline-block mr-[0.26em] ${
                    word.accent
                      ? "bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent font-black"
                      : word.italic
                      ? "italic font-black text-[#2667ff] underline decoration-[#2667ff]/25 decoration-4 underline-offset-4"
                      : ""
                  }`}
                >
                  {word.text}
                </span>
              ))}
            </h3>

            {/* Micro Trust Highlights */}
            <div className="mission-meta flex flex-wrap gap-2.5 mb-8">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/90 border border-white shadow-sm text-xs font-bold text-zinc-700"
                >
                  <Icon size={14} className="text-[#2667ff]" />
                  {label}
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="mission-meta flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <Link
                href="/explore"
                className="group inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#2667ff] to-[#3f8efc] hover:brightness-105 text-white px-7 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.18em] shadow-[0_14px_30px_-8px_rgba(38,103,255,0.5)] transition-all active:scale-95 flex-1 sm:flex-initial"
              >
                Find my college
                <FiArrowRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
              <Link
                href="/AiCollegePredictor"
                className="inline-flex items-center justify-center gap-2 bg-white hover:border-[#2667ff]/30 text-zinc-900 border-2 border-white px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.18em] shadow-lg shadow-blue-900/5 transition-all active:scale-95 flex-1 sm:flex-initial"
              >
                <FiCpu size={14} className="text-[#2667ff]" /> AI Predictor
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp floating button — fixed, appears on Mission scroll */}
      <a
        ref={whatsappBtnRef}
        href="https://wa.me/918349277374?text=Hi%2C%20I%20want%20to%20know%20more%20about%20Finale%20Beacon!"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        style={{
          position: "fixed",
          right: "-4px",
          bottom: "20px",
          zIndex: 9999,
          visibility: "hidden",
        }}
        className="group flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-4 py-3 rounded-l-full shadow-[0_6px_30px_rgba(37,211,102,0.45)] hover:shadow-[0_8px_40px_rgba(37,211,102,0.65)] transition-all duration-300"
      >
        <FaWhatsapp size={20} className="shrink-0" />
        <span className="hidden sm:inline">Chat with us</span>
      </a>
    </section>
  );
};

export default Mission;

