'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheckCircle,
  FiCompass,
  FiGlobe,
  FiMapPin,
} from 'react-icons/fi';

gsap.registerPlugin(ScrollTrigger);

const COUNTRY_DATA = [
  {
    id: 'usa',
    label: 'USA',
    flag: '🇺🇸',
    title: 'Study in USA',
    image:
      'https://images.pexels.com/photos/64271/queen-of-liberty-statue-of-liberty-new-york-liberty-statue-64271.jpeg',
    benefits: [
      'Study in top USA universities with flexible course choices',
      'Wide range of merit scholarships and assistantships',
      'Strong STEM career outcomes and global industry exposure',
      'Post-study work options up to 3 years (OPT/STEM)',
    ],
  },
  {
    id: 'uk',
    label: 'UK',
    flag: '🇬🇧',
    title: 'United Kingdom',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800',
    benefits: [
      'Home to globally top-ranked universities and research hubs',
      'Accelerated 1-year Master’s degrees that save tuition & living costs',
      'MOI / flexible English waiver options at select universities',
      '2-year Graduate Route post-study work visa',
    ],
  },
  {
    id: 'ireland',
    label: 'Ireland',
    flag: '🇮🇪',
    title: 'Study in Ireland',
    image: 'https://images.pexels.com/photos/13352084/pexels-photo-13352084.jpeg',
    benefits: [
      'European tech & pharma headquarters hub for top global firms',
      'Globally ranked universities with competitive tuition fees',
      'Merit scholarships available across UG & PG programs',
      'Up to 2 years post-study stay back for graduates',
    ],
  },
  {
    id: 'canada',
    label: 'Canada',
    flag: '🇨🇦',
    title: 'Study in Canada',
    image: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=800',
    benefits: [
      'Internationally recognized degrees with practical co-op programs',
      'Affordable tuition compared to many English-speaking hubs',
      'Up to 3-year Post-Graduation Work Permit (PGWP)',
      'Welcoming multicultural campuses and strong career pathways',
    ],
  },
  {
    id: 'australia',
    label: 'Australia',
    flag: '🇦🇺',
    title: 'Study in Australia',
    image: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=800',
    benefits: [
      'World top-100 universities known for engineering, health & business',
      'High student quality of life across safe metropolitan hubs',
      'Generous post-study work rights (2–4 years)',
      'Part-time work opportunities while completing your degree',
    ],
  },
  {
    id: 'germany',
    label: 'Germany',
    flag: '🇩🇪',
    title: 'Study in Germany',
    image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=800',
    benefits: [
      'Low to zero tuition fees at public German universities',
      'World-class engineering, automotive, and deep-tech programs',
      'Strong European economy with high skilled demand',
      '18-month job-seeker residence permit after graduation',
    ],
  },
  {
    id: 'new_zealand',
    label: 'New Zealand',
    flag: '🇳🇿',
    title: 'Study in New Zealand',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=80&w=800',
    benefits: [
      'All public universities rank in the top 3% worldwide',
      'Safe, supportive campuses with applied research focus',
      'Up to 3-year post-study work visa pathways',
      'Clean environment with balanced student-life culture',
    ],
  },
  {
    id: 'france',
    label: 'France',
    flag: '🇫🇷',
    title: 'Study in France',
    image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?q=80&w=800&auto=format&fit=crop',
    benefits: [
      'Subsidized public tuition and top Grande École business schools',
      'Hundreds of English-taught Master’s and MBA programs',
      'Central European gateway for global mobility',
      '2-year post-study work visa for Master’s graduates',
    ],
  },
  {
    id: 'italy',
    label: 'Italy',
    flag: '🇮🇹',
    title: 'Study in Italy',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Colosseum,_Rome,_Italy.jpg?width=800',
    benefits: [
      'Prestigious historic universities with modern English tracks',
      'Affordable tuition and regional need-based scholarships',
      'Global leader in design, architecture, fashion, and arts',
      'Vibrant Mediterranean student cities across Europe',
    ],
  },
  {
    id: 'singapore',
    label: 'Singapore',
    flag: '🇸🇬',
    title: 'Study in Singapore',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=800',
    benefits: [
      'Asia’s leading hub for finance, AI, and global business',
      'Top global universities like NUS & NTU close to home',
      'Safe, ultra-connected, English-speaking campus environment',
      'High graduate employability across regional tech HQs',
    ],
  },
];

const StudyAbroad = () => {
  const [activeTab, setActiveTab] = useState(COUNTRY_DATA[0]);
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from('.abroad-reveal', {
        opacity: 0,
        y: 26,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', clearProps: 'transform' }
    );
  }, [activeTab]);

  return (
    <section
      ref={sectionRef}
      className="w-full py-20 sm:py-28 px-4 sm:px-6 lg:px-16 relative overflow-hidden"
    >
      {/* Subtle Brand Glow */}
      <div className="pointer-events-none absolute top-12 right-[-6%] w-[420px] h-[420px] bg-[#2667ff]/10 blur-[120px] rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Editorial Header + Study Abroad Page Redirect Button ── */}
        <div className="abroad-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#2667ff]/20 shadow-sm mb-4">
              <FiGlobe size={13} className="text-[#2667ff]" />
              <span className="text-[10px] font-black uppercase tracking-[0.28em] text-[#2667ff]">
                Explore the World
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.95] text-zinc-900">
              Global{' '}
              <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic pr-2">
                Education
              </span>{' '}
              Hubs
            </h2>
            <p className="text-zinc-500 text-sm sm:text-base font-medium mt-3 max-w-xl">
              Compare top international destinations, work permits, and university opportunities at a glance.
            </p>
            <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-4" />
          </div>

          <Link
            href="/study-abroad"
            className="group self-start md:self-auto inline-flex items-center gap-2.5 bg-[#2667ff] hover:bg-zinc-900 text-white px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_14px_30px_-8px_rgba(38,103,255,0.45)] transition-all active:scale-95 shrink-0"
          >
            <FiCompass size={14} />
            Explore Study Abroad
            <FiArrowRight
              size={14}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </Link>
        </div>

        {/* ── Mobile Destination Pill Strip ── */}
        <div className="abroad-reveal lg:hidden flex gap-2.5 overflow-x-auto pb-3 mb-5 no-scrollbar">
          {COUNTRY_DATA.map((country) => {
            const active = activeTab.id === country.id;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => setActiveTab(country)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 text-xs font-black transition-all ${
                  active
                    ? 'bg-[#2667ff] border-[#2667ff] text-white shadow-lg shadow-blue-500/25'
                    : 'bg-white/95 border-white text-zinc-700 shadow-sm'
                }`}
              >
                <span className="text-2xl leading-none">{country.flag}</span>
                <span>{country.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Main Bento Grid ── */}
        <div className="abroad-reveal grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Active Country Showcase Card */}
          <div className="lg:col-span-8 min-w-0">
            <div className="relative h-full bg-white rounded-[2.5rem] border-2 border-white shadow-[0_24px_60px_-15px_rgba(38,103,255,0.16)] overflow-hidden p-6 sm:p-10 lg:p-12 flex items-center">
              {/* Soft Corner Halo */}
              <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-[#2667ff]/10 blur-3xl" />

              <div
                ref={contentRef}
                className="relative z-10 w-full grid md:grid-cols-12 gap-8 lg:gap-10 items-center"
              >
                {/* Copy + CTAs */}
                <div className="md:col-span-7 min-w-0">
                  <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#2667ff]/[0.08] border border-[#2667ff]/20 mb-4">
                    <span className="text-xl leading-none">{activeTab.flag}</span>
                    <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#2667ff]">
                      {activeTab.label} Destination
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tighter leading-[0.98] text-zinc-900 mb-6">
                    {activeTab.title}
                  </h3>

                  <ul className="space-y-3.5 mb-8">
                    {activeTab.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-[#2667ff]/10 text-[#2667ff] flex items-center justify-center shrink-0 mt-0.5">
                          <FiCheckCircle size={13} />
                        </span>
                        <span className="text-zinc-600 font-semibold text-sm leading-relaxed">
                          {benefit}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/study-abroad"
                      className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2667ff] to-[#3f8efc] hover:brightness-105 text-white px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_12px_28px_-6px_rgba(38,103,255,0.48)] transition-all active:scale-95"
                    >
                      Go to Study Abroad
                      <FiArrowRight
                        size={14}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </Link>
                    <Link
                      href={`/explore?category=Abroad&search=${encodeURIComponent(activeTab.label)}`}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#F7F8FB] hover:bg-white border border-zinc-200/80 hover:border-[#2667ff]/35 text-zinc-800 px-5 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.18em] transition-all active:scale-95"
                    >
                      {activeTab.label} Universities
                      <FiArrowUpRight size={13} className="text-[#2667ff]" />
                    </Link>
                  </div>
                </div>

                {/* Destination Photo Card */}
                <div className="md:col-span-5 min-w-0">
                  <div className="relative aspect-[4/4.2] w-full rounded-[2rem] overflow-hidden border-[3px] border-white shadow-xl bg-zinc-100">
                    <img
                      src={activeTab.image}
                      alt={activeTab.title}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-white font-black text-base tracking-tight leading-none">
                          {activeTab.label}
                        </p>
                        <p className="text-white/75 text-[10px] font-bold uppercase tracking-widest mt-1 flex items-center gap-1">
                          <FiMapPin size={10} className="text-[#3f8efc]" />
                          Verified Campuses
                        </p>
                      </div>
                      <span className="w-11 h-11 rounded-2xl bg-white/95 border border-white shadow-lg flex items-center justify-center text-3xl leading-none shrink-0">
                        {activeTab.flag}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Desktop 2-Col Country Selector + Study Abroad Redirect Card */}
          <div className="lg:col-span-4 min-w-0 flex flex-col justify-between gap-4">
            <div className="hidden lg:block bg-white/85 backdrop-blur-md rounded-[2.25rem] border-2 border-white shadow-xl shadow-blue-900/5 p-5">
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400">
                  Choose Destination
                </span>
                <span className="text-[10px] font-black text-[#2667ff]">
                  {COUNTRY_DATA.length} Hubs
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {COUNTRY_DATA.map((country) => {
                  const active = activeTab.id === country.id;
                  return (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => setActiveTab(country)}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-2xl border text-left transition-all duration-200 active:scale-95 ${
                        active
                          ? 'bg-[#2667ff] border-[#2667ff] text-white shadow-lg shadow-blue-500/25'
                          : 'bg-[#F7F8FB] border-zinc-100 text-zinc-700 hover:bg-white hover:border-[#2667ff]/30'
                      }`}
                    >
                      <span className="text-3xl leading-none shrink-0">{country.flag}</span>
                      <span className="text-xs font-extrabold tracking-tight truncate">
                        {country.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Dark Study Abroad Hub Redirect Card */}
            <Link
              href="/study-abroad"
              className="group relative overflow-hidden rounded-[2.25rem] bg-[#12151C] text-white p-6 border border-white/10 shadow-2xl shadow-blue-950/15 flex items-center justify-between gap-4 hover:border-[#2667ff]/40 transition-colors"
            >
              <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#2667ff]/30 blur-2xl" />
              <div className="relative z-10">
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#3f8efc] mb-1">
                  Country Match &amp; Roadmap
                </p>
                <p className="text-lg font-black tracking-tight leading-tight">
                  Open Study Abroad Guide
                </p>
              </div>
              <span className="relative z-10 w-11 h-11 rounded-2xl bg-[#2667ff] group-hover:bg-white group-hover:text-zinc-900 text-white flex items-center justify-center shrink-0 transition-colors">
                <FiArrowRight
                  size={17}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudyAbroad;
