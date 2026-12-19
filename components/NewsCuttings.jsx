"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import SecIntro from "../common/SecIntro";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  Newspaper,
  Share2,
  X,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const NEWS_CUTTINGS = [
  {
    id: 1,
    source: "Amar Ujala",
    edition: "Indore Edition",
    logo: "https://www.pngkey.com/png/detail/610-6106470_amar-ujala-amar-ujala-logo.png",
    headline: "Special Career & Future-Building Seminar Across Top Indore Campuses",
    date: "14 Oct, 2026",
    tag: "Campus Seminar",
    image: "/news-cuttings/cut-1.jpg",
    rotation: "-1.2deg",
  },
  {
    id: 2,
    source: "Hindustan Times",
    edition: "Indore Bureau",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Hindustan_Times_logo.svg/1280px-Hindustan_Times_logo.svg.png",
    headline: "Rising Awareness Around Online & Flexible Distance Degree Programs",
    date: "07 Dec, 2026",
    tag: "Online Education",
    image: "/news-cuttings/cut-2.jpg",
    rotation: "1.2deg",
  },
  {
    id: 3,
    source: "The Indian Express",
    edition: "Special Report",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/The_Indian_Express_logo.svg/1280px-The_Indian_Express_logo.svg.png",
    headline: "India's First Dedicated Guidance Platform for New-Gen Tech Colleges & 8+ Countries",
    date: "16 Sep, 2026",
    tag: "New-Gen & Abroad",
    image: "/news-cuttings/cut-3.jpg",
    rotation: "-0.8deg",
  },
];

const MEDIA_CHANNELS = [
  {
    name: "The Indian Express",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/The_Indian_Express_logo.svg/1280px-The_Indian_Express_logo.svg.png",
  },
  {
    name: "Amar Ujala",
    logo: "https://www.pngkey.com/png/detail/610-6106470_amar-ujala-amar-ujala-logo.png",
  },
  {
    name: "Dainik Jagran",
    logo: "https://upload.wikimedia.org/wikipedia/en/9/9a/Dainik_Jagran_logo.png",
  },
  {
    name: "Hindustan Times",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Hindustan_Times_logo.svg/1280px-Hindustan_Times_logo.svg.png",
  },
];

function ChannelLogo({ channel }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="group/logo shrink-0 h-16 px-7 rounded-2xl bg-white border border-zinc-100 hover:border-[#2667ff]/35 shadow-sm hover:shadow-[0_12px_28px_-10px_rgba(38,103,255,0.22)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center min-w-[175px]">
      {!imgFailed ? (
        <img
          src={channel.logo}
          alt={channel.name}
          onError={() => setImgFailed(true)}
          className="h-8 w-auto max-w-[155px] object-contain grayscale opacity-75 group-hover/logo:grayscale-0 group-hover/logo:opacity-100 transition-all duration-300"
        />
      ) : (
        <span className="text-sm font-black uppercase tracking-tight text-zinc-700 group-hover/logo:text-[#2667ff] transition-colors">
          {channel.name}
        </span>
      )}
    </div>
  );
}

export default function NewsCuttings() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  const channelStripRef = useRef(null);
  const [activeCuttingIdx, setActiveCuttingIdx] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const marqueeChannels = useMemo(
    () => [...MEDIA_CHANNELS, ...MEDIA_CHANNELS, ...MEDIA_CHANNELS],
    []
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current.filter(Boolean);
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 44,
          opacity: 0,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });
      }

      if (channelStripRef.current) {
        gsap.from(channelStripRef.current, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: channelStripRef.current,
            start: "top 88%",
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (activeCuttingIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveCuttingIdx(null);
      if (e.key === "ArrowRight") {
        setActiveCuttingIdx((prev) =>
          prev === null ? null : (prev + 1) % NEWS_CUTTINGS.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveCuttingIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + NEWS_CUTTINGS.length) % NEWS_CUTTINGS.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeCuttingIdx]);

  const handleShare = async (e, news) => {
    e.stopPropagation();
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: news.headline,
          text: `${news.source} (${news.date}) — ${news.headline}`,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${news.headline} — ${shareUrl}`);
        setCopiedId(news.id);
        setTimeout(() => setCopiedId(null), 1800);
      }
    } catch {
      // Ignore user cancellation
    }
  };

  const activeCutting =
    activeCuttingIdx !== null ? NEWS_CUTTINGS[activeCuttingIdx] : null;

  return (
    <section ref={sectionRef} className="py-20 sm:py-24 px-4 sm:px-6 overflow-hidden relative">
      <style>{`
        @keyframes news-channel-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.3333%); }
        }
        .news-marquee-track {
          animation: news-channel-marquee 24s linear infinite;
        }
        .news-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        <SecIntro
          badgeText="Press Headlines"
          badgeIcon={<Newspaper size={14} className="text-[#2667ff]" />}
          prefix="FinaleBeacon in"
          highlight="Media"
          suffix=""
        />

        {/* 3 Real Newspaper Cuttings */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-9 mt-12 sm:mt-16">
          {NEWS_CUTTINGS.map((news, idx) => (
            <div
              key={news.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              onClick={() => setActiveCuttingIdx(idx)}
              style={{ "--tilt": news.rotation }}
              className="group relative bg-white/95 backdrop-blur p-5 sm:p-6 rounded-[2rem] border-2 border-white border-b-[6px] border-b-[#2667ff] shadow-[0_18px_42px_-16px_rgba(38,103,255,0.16)] hover:shadow-[0_28px_58px_-14px_rgba(38,103,255,0.28)] hover:border-t-[#2667ff]/25 hover:border-x-[#2667ff]/25 transition-all duration-500 flex flex-col cursor-pointer md:[transform:rotate(var(--tilt))] md:hover:[transform:rotate(0deg)_translateY(-10px)]"
            >
              {/* Newspaper Cutting Preview (compact framing; click to open full cutting) */}
              <div className="relative h-56 sm:h-60 w-full overflow-hidden rounded-[1.4rem] bg-[#f4f6fb] border border-zinc-200/80 mb-4 shadow-inner">
                <img
                  src={news.image}
                  alt={news.headline}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent opacity-60 group-hover:opacity-25 transition-opacity duration-500" />

                {/* Floating edition pill */}
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-zinc-200/80 text-[10px] font-black uppercase tracking-wider text-zinc-800 shadow-sm">
                  {news.edition}
                </span>

                {/* Expand badge */}
                <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-md text-[#2667ff] shadow-lg flex items-center justify-center group-hover:bg-[#2667ff] group-hover:text-white transition-colors duration-300">
                  <Maximize2 size={15} />
                </span>
              </div>

              {/* Meta Row */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="px-3 py-1 rounded-full bg-[#2667ff]/10 border border-[#2667ff]/20 text-[10px] font-black uppercase tracking-[0.16em] text-[#2667ff]">
                  {news.source}
                </span>
                <span className="inline-flex items-center gap-1.5 text-zinc-400 text-[11px] font-bold">
                  <Clock size={12} className="text-[#2667ff]" /> {news.date}
                </span>
              </div>

              {/* English Summary Headline */}
              <h3 className="text-lg font-black text-zinc-900 tracking-tight leading-snug line-clamp-2 mb-5 group-hover:text-[#2667ff] transition-colors">
                {news.headline}
              </h3>

              {/* Card Footer */}
              <div className="mt-auto flex items-center justify-between pt-3.5 border-t border-zinc-100">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#2667ff] animate-pulse" />
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                    {news.tag}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleShare(e, news)}
                    aria-label={`Share ${news.headline}`}
                    className="w-8 h-8 rounded-full bg-zinc-50 hover:bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {copiedId === news.id ? <Check size={14} className="text-emerald-500" /> : <Share2 size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveCuttingIdx(idx);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5F7FF] hover:bg-[#2667ff] text-[#2667ff] hover:text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Read <ArrowUpRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Animated News Channels Strip */}
        <div
          ref={channelStripRef}
          className="mt-16 sm:mt-20 rounded-[2.25rem] bg-white/80 backdrop-blur-md border-2 border-white shadow-[0_16px_44px_-14px_rgba(38,103,255,0.14)] p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2667ff]/10 border border-[#2667ff]/20 text-[#2667ff] w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2667ff]" />
              <span className="text-[10px] font-black uppercase tracking-[0.25em]">
                Featured News Channels
              </span>
            </div>
            <p className="text-xs font-bold text-zinc-400">
              Hover any publication to highlight coverage
            </p>
          </div>

          <div
            className="w-full overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
            }}
          >
            <div className="news-marquee-track flex items-center gap-5 w-max py-1">
              {marqueeChannels.map((channel, i) => (
                <ChannelLogo key={`${channel.name}-${i}`} channel={channel} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Clipping Lightbox Modal */}
      {activeCutting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCutting.headline}
          data-lenis-prevent
          className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6 overscroll-contain"
        >
          <div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setActiveCuttingIdx(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[92vh] flex flex-col rounded-[2rem] bg-white border-2 border-white shadow-2xl overflow-hidden">
            {/* Modal Top Bar */}
            <div className="px-5 sm:px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-3 shrink-0 bg-[#F7F9FF]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#2667ff]">
                    {activeCutting.source}
                  </span>
                  <span className="text-zinc-300">•</span>
                  <span className="text-[11px] font-bold text-zinc-500">
                    {activeCutting.date}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-black text-zinc-900 truncate mt-0.5">
                  {activeCutting.headline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCuttingIdx(null)}
                aria-label="Close press clipping"
                className="w-9 h-9 rounded-xl bg-white text-zinc-500 hover:bg-zinc-900 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Uncropped Cutting */}
            <div
              data-lenis-prevent
              className="p-4 sm:p-6 min-h-0 flex-1 overflow-y-auto overscroll-contain bg-zinc-100/70 flex items-start justify-center"
            >
              <img
                src={activeCutting.image}
                alt={activeCutting.headline}
                className="w-full max-w-lg h-auto rounded-2xl border border-zinc-200 shadow-lg bg-white"
              />
            </div>

            {/* Prev / Next Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-zinc-200 bg-white flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setActiveCuttingIdx(
                    (activeCuttingIdx - 1 + NEWS_CUTTINGS.length) % NEWS_CUTTINGS.length
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-900 text-zinc-700 hover:text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">
                Clipping {activeCuttingIdx + 1} / {NEWS_CUTTINGS.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveCuttingIdx((activeCuttingIdx + 1) % NEWS_CUTTINGS.length)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2667ff] hover:bg-zinc-900 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
