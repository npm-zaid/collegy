"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight, Star, ExternalLink, Award, Sparkles } from "lucide-react";

const EXPERTS_REVIEW = [
  {
    id: 1,
    name: "Vikas Bairagi",
    title: "Founder at FinaleBeacon",
    bio: "BCA + MCA & MBA · 8+ Years of Experience in Career Counselling Domain.",
    exp: "8+ Yrs Exp",
    rating: 4.9,
    image: "/assets/vikas.jpeg",
    tag: "Founder",
  },
  {
    id: 2,
    name: "Atul Jain",
    title: "Foreign Education & Counselling",
    bio: "Gold Medallist in MBA from Mumbai University · 20+ years of Experience in coaching, Foreign education and counselling domain.",
    exp: "20+ Yrs Exp",
    rating: 4.9,
    image: "/assets/atul-jain.jpg",
    tag: "Top Rated",
  },
  {
    id: 3,
    name: "Rinki Pardeshi",
    title: "Senior Career Counsellor",
    bio: "MBA - HR & Marketing · Guiding students across admissions, career mapping & interviews.",
    exp: "Senior Counsellor",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600",
    tag: "Expert",
  },
  {
    id: 4,
    name: "Aarav Kulkarni",
    title: "Next-Gen Tech Mentor",
    bio: "B.Tech · 7+ years guiding engineering aspirants into top tech & AI institutions.",
    exp: "7+ Yrs Exp",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600",
    tag: "Popular",
  },
  {
    id: 5,
    name: "Ananya Iyer",
    title: "Global Study Advisor",
    bio: "M.Sc · 7+ years specialising in UK, European & scholarship admissions.",
    exp: "7+ Yrs Exp",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600",
    tag: "Top Rated",
  },
  {
    id: 6,
    name: "Rajeshwar Nair",
    title: "Admissions Head",
    bio: "PhD · 12+ years in higher education counselling, SOP review & university shortlisting.",
    exp: "12+ Yrs Exp",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600",
    tag: "Expert",
  },
  {
    id: 7,
    name: "Priya Deshmukh",
    title: "Scholarship Specialist",
    bio: "MBA · 6+ years helping students secure merit aid and education funding.",
    exp: "6+ Yrs Exp",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1567532939604-b6c5b0ad2e01?q=80&w=600",
    tag: "Popular",
  },
  {
    id: 8,
    name: "Rohan Verma",
    title: "Strategy & Profile Lead",
    bio: "PGDM · 10+ years mentoring UG & PG applicants across India and abroad.",
    exp: "10+ Yrs Exp",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600",
    tag: "Top Rated",
  },
];

const TAG_STYLES = {
  Founder: "bg-[#2667ff]/15 text-[#2667ff] border-[#2667ff]/30",
  "Top Rated": "bg-amber-50 text-amber-700 border-amber-200",
  Popular: "bg-blue-50 text-blue-700 border-blue-200",
  Expert: "bg-violet-50 text-violet-700 border-violet-200",
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function StarRating({ rating }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={11}
          className={
            i < full
              ? "text-amber-400 fill-amber-400"
              : i === full && hasHalf
              ? "text-amber-400 fill-amber-200"
              : "text-slate-200 fill-slate-200"
          }
        />
      ))}
    </div>
  );
}

function ExpertCard({ expert, index }) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const ctaRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  const onEnter = useCallback(() => {
    gsap.to(cardRef.current, { y: -10, scale: 1.02, duration: 0.4, ease: "power3.out" });
    if (imgRef.current) {
      gsap.to(imgRef.current, { scale: 1.08, duration: 0.6, ease: "power2.out" });
    }
    gsap.to(ctaRef.current, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.5)" });
  }, []);

  const onLeave = useCallback(() => {
    gsap.to(cardRef.current, { y: 0, scale: 1, duration: 0.35, ease: "power2.out" });
    if (imgRef.current) {
      gsap.to(imgRef.current, { scale: 1, duration: 0.5, ease: "power2.out" });
    }
    gsap.to(ctaRef.current, { opacity: 0, y: 16, duration: 0.25, ease: "power2.in" });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="h-full flex flex-col bg-white rounded-[28px] overflow-hidden border border-slate-100 will-change-transform cursor-pointer"
      style={{
        boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Photo */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-[#2667ff] to-[#12151C] shrink-0">
        {!imgFailed && expert.image ? (
          <img
            ref={imgRef}
            src={expert.image}
            alt={expert.name}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/40 text-5xl font-black tracking-tighter select-none">
            {getInitials(expert.name)}
          </div>
        )}

        {/* Dark gradient base */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

        {/* Tag pill — top left */}
        <div
          className={`absolute top-4 left-4 text-[10px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-sm bg-white/90 ${
            TAG_STYLES[expert.tag] || TAG_STYLES.Expert
          }`}
        >
          {expert.tag}
        </div>

        {/* Rating — top right */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-2xl shadow-sm">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          <span className="text-[12px] font-black text-slate-900">{expert.rating}</span>
        </div>

        {/* CTA overlay — slides up on hover */}
        <div
          ref={ctaRef}
          className="absolute bottom-5 left-0 right-0 flex justify-center opacity-0"
          style={{ transform: "translateY(16px)" }}
        >
          <Link
            href="/book-consultation"
            className="flex items-center gap-2 bg-[#2667ff] text-white px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-[0_8px_24px_rgba(38,103,255,0.5)] hover:bg-[#1a56e8] transition-colors"
          >
            Consult Now <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      {/* Info */}
      <div className="px-5 py-4 flex-1 flex flex-col justify-between gap-2.5 bg-white">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-[15px] font-black text-slate-900 leading-tight">{expert.name}</h4>
            <Award size={14} className="text-[#2667ff] shrink-0 mt-0.5 opacity-70" />
          </div>
          <p className="text-[11px] font-bold text-[#2667ff] uppercase tracking-wider mb-1.5">
            {expert.title}
          </p>
          <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-3">
            {expert.bio}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <StarRating rating={expert.rating} />
          <span className="text-[10px] text-slate-500 font-bold">{expert.exp}</span>
        </div>
      </div>
    </div>
  );
}

export default function ExpertsReview() {
  const [startIndex, setStartIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const gridRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setVisibleCount(1);
      else if (w < 900) setVisibleCount(2);
      else if (w < 1200) setVisibleCount(3);
      else setVisibleCount(4);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const maxIndex = EXPERTS_REVIEW.length - visibleCount;

  const animateSlide = useCallback(
    (direction, newIndex) => {
      if (isAnimating || !gridRef.current) return;
      setIsAnimating(true);

      const xOut = direction === "next" ? -40 : 40;
      const cards = gridRef.current.querySelectorAll("[data-card]");

      gsap.to(cards, {
        x: xOut,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        stagger: 0.04,
        onComplete: () => {
          setStartIndex(newIndex);
          requestAnimationFrame(() => {
            const newCards = gridRef.current?.querySelectorAll("[data-card]");
            if (!newCards) return;
            gsap.fromTo(
              newCards,
              { x: -xOut, opacity: 0, scale: 0.95 },
              {
                x: 0,
                opacity: 1,
                scale: 1,
                duration: 0.38,
                ease: "expo.out",
                stagger: 0.06,
                onComplete: () => setIsAnimating(false),
              }
            );
          });
        },
      });
    },
    [isAnimating]
  );

  const handleNext = () => {
    if (isAnimating) return;
    const next = startIndex >= maxIndex ? 0 : startIndex + 1;
    animateSlide("next", next);
  };

  const handlePrev = () => {
    if (isAnimating) return;
    const prev = startIndex <= 0 ? maxIndex : startIndex - 1;
    animateSlide("prev", prev);
  };

  const handleDot = (i) => {
    if (isAnimating || i === startIndex) return;
    animateSlide(i > startIndex ? "next" : "prev", i);
  };

  const visible = EXPERTS_REVIEW.slice(startIndex, startIndex + visibleCount);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#2667ff]/8 border border-[#2667ff]/20 rounded-full px-4 py-1.5 mb-4">
              <Sparkles size={13} className="text-[#2667ff]" />
              <span className="text-[#2667ff] font-bold uppercase tracking-[0.2em] text-[10px]">
                Academic Council
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.1]">
              Right Guidance from{" "}
              <span className="relative inline-block">
                <span className="text-[#2667ff]">Experts</span>
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  height="6"
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,3 Q25,0 50,3 Q75,6 100,3"
                    stroke="#2667ff"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    opacity="0.4"
                  />
                </svg>
              </span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base mt-3 max-w-md">
              Connect with India&apos;s top education mentors who&apos;ve helped 2M+ students find their perfect college.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-bold text-slate-400 tabular-nums mr-1">
              {String(startIndex + 1).padStart(2, "0")} / {String(maxIndex + 1).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              disabled={isAnimating}
              aria-label="Previous experts"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:border-[#2667ff] hover:text-[#2667ff] hover:bg-[#2667ff]/5 transition-all duration-200 active:scale-90 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isAnimating}
              aria-label="Next experts"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#2667ff] flex items-center justify-center text-white hover:bg-[#1a56e8] hover:shadow-[0_8px_24px_rgba(38,103,255,0.45)] transition-all duration-200 active:scale-90 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div
          ref={gridRef}
          className="grid gap-5 sm:gap-6"
          style={{ gridTemplateColumns: `repeat(${visibleCount}, minmax(0, 1fr))` }}
        >
          {visible.map((expert, i) => (
            <div key={`${expert.id}-${startIndex}`} data-card="1" className="h-full">
              <ExpertCard expert={expert} index={i} />
            </div>
          ))}
        </div>

        {/* Dot pagination */}
        <div className="mt-10 sm:mt-14 flex items-center justify-center gap-2">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleDot(i)}
              aria-label={`Show experts group ${i + 1}`}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                i === startIndex
                  ? "w-7 h-2 bg-[#2667ff]"
                  : "w-2 h-2 bg-slate-200 hover:bg-slate-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
