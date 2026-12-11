'use client';
import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import {
  ChevronRight, ChevronLeft, ArrowRight, Sparkles, GraduationCap, Plane, Globe,
  ShieldCheck, Zap, BookOpen, Search, Download,
} from 'lucide-react';
import SoundWrapper from './SoundWrapper';
import { useRouter } from 'next/navigation';

const ADMISSION_MODES = [
  { id: 1, title: 'Normal Admission', icon: GraduationCap, desc: 'Normal admission is available for all streams and courses, including both government and private colleges.' },
  { id: 2, title: '100% Scholarship', icon: Zap, desc: 'Available for OBC and SC/ST categories in courses like MBA, B.Tech, M.Tech, MCA, and other regular programs.' },
  { id: 3, title: '0% Attendance Policy', icon: ShieldCheck, desc: 'Flexible learning options for working professionals or those pursuing multiple certifications simultaneously.' },
  { id: 4, title: 'Private Degree', icon: BookOpen, desc: 'Admissions are available for all undergraduate (UG) and postgraduate (PG) courses in private MODE.' },
  { id: 5, title: '100% Placement Guarantee', icon: Sparkles, desc: 'Includes BCA, MBA, MCA, B.Tech, BBA, along with programs associated with Sunstone and HCL Tech.' },
  { id: 6, title: 'Direct Govt. Admission', icon: Search, desc: 'Direct entry into reputed government institutes such as SGSITS (B.Tech, MBA, MCA) and DAVV (IET, IMS).' },
  { id: 7, title: 'Online & Distance Learning', icon: Globe, desc: 'Accredited online and distance education programs designed for modern flexibility.' },
  { id: 8, title: 'Aviation Courses', icon: Plane, desc: 'Premium admissions available for pilot training, ground staff, and aviation management courses.' },
  { id: 9, title: 'Medical / Paramedical', icon: GraduationCap, desc: 'Comprehensive admission support for all medical and paramedical courses across India.' },
  { id: 10, title: 'MBBS Abroad', icon: Globe, desc: 'Global medical pathways with recognized universities in Europe, Asia, and more.' },
];

const pad = (n) => String(n).padStart(2, '0');

export default function AdmissionModes() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(ADMISSION_MODES[0]);
  const cardRef = useRef(null);
  const indRef = useRef(null);
  const btnRefs = useRef({});

  const idx = ADMISSION_MODES.findIndex((m) => m.id === activeTab.id);
  const step = (d) => setActiveTab(ADMISSION_MODES[(idx + d + ADMISSION_MODES.length) % ADMISSION_MODES.length]);

  // Sliding highlight behind the active row (desktop)
  useEffect(() => {
    const b = btnRefs.current[activeTab.id];
    const ind = indRef.current;
    if (!b || !ind) return;
    const to = { y: b.offsetTop, height: b.offsetHeight };
    if (!ind.dataset.ready) { gsap.set(ind, to); ind.dataset.ready = '1'; }
    else gsap.to(ind, { ...to, duration: 0.5, ease: 'expo.out' });
  }, [activeTab]);

  // Content transition
  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-a]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: 'power3.out' });
      gsap.fromTo('.mode-icon', { scale: 0.6, rotate: -10 }, { scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(2)' });
      gsap.fromTo('.mode-num', { opacity: 0, x: 50 }, { opacity: 1, x: 0, duration: 0.9, ease: 'expo.out' });
    }, cardRef);
    return () => ctx.revert();
  }, [activeTab]);

  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  };

  const Icon = activeTab.icon;

  return (
    <section className="w-full py-16 md:py-24 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-10 md:mb-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-[#3D6BE8]" />
              <span className="text-sm font-semibold text-[#3D6BE8]">Explore admission pathways</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight text-zinc-900 leading-[1.02]">
              Admission <span className="text-[#3D6BE8]">Modes</span>
            </h2>
          </div>
          <p className="text-sm text-zinc-500 max-w-xs">Pick the route that fits you. Each mode has its own eligibility and process.</p>
        </div>

        {/* Mobile tabs */}
        <div className="lg:hidden mb-6 -mx-2 px-2 flex overflow-x-auto gap-2.5 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ADMISSION_MODES.map((mode) => {
            const on = activeTab.id === mode.id;
            return (
              <SoundWrapper key={mode.id}>
                <button
                  onClick={() => setActiveTab(mode)}
                  className={`shrink-0 flex items-center gap-2.5 px-4 py-3 rounded-full border text-[13px] font-bold whitespace-nowrap transition-all ${
                    on ? 'bg-[#3D6BE8] border-[#3D6BE8] text-white shadow-lg shadow-[#3D6BE8]/30' : 'bg-white border-zinc-200 text-zinc-600'
                  }`}
                >
                  <mode.icon size={16} className={on ? 'text-white' : 'text-zinc-400'} />
                  {mode.title}
                </button>
              </SoundWrapper>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

          {/* Desktop list */}
          <div className="hidden lg:block lg:col-span-4" onKeyDown={onKey} role="tablist" aria-orientation="vertical">
            <div className="relative flex flex-col gap-1.5 p-2 rounded-[2rem] bg-white/70 border border-zinc-100 backdrop-blur">
              <span
                ref={indRef}
                className="absolute left-2 right-2 top-0 rounded-2xl bg-gradient-to-r from-[#3D6BE8] to-[#5B7FEE] shadow-[0_12px_28px_-10px_rgba(61,107,232,0.7)] pointer-events-none"
                style={{ height: 52 }}
              />
              {ADMISSION_MODES.map((mode) => {
                const on = activeTab.id === mode.id;
                return (
                  <SoundWrapper key={mode.id}>
                    <button
                      ref={(el) => { btnRefs.current[mode.id] = el; }}
                      role="tab"
                      aria-selected={on}
                      onClick={() => setActiveTab(mode)}
                      className={`group relative z-10 w-full h-[52px] flex items-center justify-between px-4 rounded-2xl transition-colors duration-300 cursor-pointer ${
                        on ? 'text-white' : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <span className="flex items-center gap-3.5 min-w-0">
                        <span className={`text-[11px] font-black tabular-nums w-5 ${on ? 'text-white/60' : 'text-zinc-300'}`}>{pad(mode.id)}</span>
                        <mode.icon size={18} className={on ? 'text-white' : 'text-zinc-400 group-hover:text-[#3D6BE8]'} />
                        <span className="text-[14px] font-bold truncate">{mode.title}</span>
                      </span>
                      <ChevronRight size={15} className={`shrink-0 transition-all ${on ? 'opacity-100' : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'}`} />
                    </button>
                  </SoundWrapper>
                );
              })}
            </div>
          </div>

          {/* Detail card */}
          <div className="lg:col-span-8 flex min-h-[420px]">
            <div
              ref={cardRef}
              className="relative w-full overflow-hidden flex flex-col justify-between rounded-[2rem] md:rounded-[2.5rem] border border-zinc-100 bg-white p-7 md:p-12 shadow-[0_30px_70px_-30px_rgba(61,107,232,0.3)]"
            >
              {/* decoration */}
              <div className="absolute -top-24 -right-24 w-[360px] h-[360px] rounded-full bg-[#3D6BE8]/10 blur-[90px] pointer-events-none" />
              <span className="mode-num absolute -top-6 right-6 md:right-10 text-[9rem] md:text-[13rem] leading-none font-black text-[#3D6BE8]/[0.07] select-none pointer-events-none tabular-nums">
                {pad(activeTab.id)}
              </span>

              {/* top */}
              <div className="relative flex items-center justify-between gap-4">
                <span className="mode-icon w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br from-[#3D6BE8] to-[#5B7FEE] text-white flex items-center justify-center shadow-[0_16px_34px_-12px_rgba(61,107,232,0.8)]">
                  <Icon size={34} />
                </span>
                <span data-a className="text-xs font-bold text-zinc-500 bg-zinc-50 border border-zinc-100 rounded-full px-3.5 py-1.5">
                  Mode {pad(idx + 1)} of {ADMISSION_MODES.length}
                </span>
              </div>

              {/* middle */}
              <div className="relative my-10 md:my-12">
                <h3 data-a className="text-3xl md:text-5xl font-black tracking-tight text-zinc-900 mb-4 md:mb-5 leading-[1.05]">
                  {activeTab.title}
                </h3>
                <p data-a className="text-base md:text-xl font-medium text-zinc-500 leading-relaxed max-w-2xl">
                  {activeTab.desc}
                </p>
              </div>

              {/* bottom */}
              <div data-a className="relative pt-6 md:pt-8 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => router.push(`/contact-us?mode=${encodeURIComponent(activeTab.title)}`)}
                    className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#3D6BE8] text-white text-sm font-bold shadow-[0_14px_30px_-10px_rgba(61,107,232,0.8)] transition-all hover:bg-zinc-900 hover:-translate-y-0.5 active:scale-95"
                  >
                    Enroll now
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </button>
                  <button className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-zinc-200 text-sm font-bold text-zinc-800 transition-all hover:border-[#3D6BE8]/50 hover:text-[#3D6BE8] hover:bg-[#3D6BE8]/5">
                    <Download size={16} />
                    Download guidelines
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {ADMISSION_MODES.map((m) => (
                      <button
                        key={m.id}
                        aria-label={m.title}
                        onClick={() => setActiveTab(m)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${m.id === activeTab.id ? 'w-6 bg-[#3D6BE8]' : 'w-1.5 bg-zinc-200 hover:bg-zinc-300'}`}
                      />
                    ))}
                  </div>
                  <button onClick={() => step(-1)} aria-label="Previous mode" className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 transition-all hover:bg-[#3D6BE8] hover:border-[#3D6BE8] hover:text-white">
                    <ChevronLeft size={18} />
                  </button>
                  <button onClick={() => step(1)} aria-label="Next mode" className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 transition-all hover:bg-[#3D6BE8] hover:border-[#3D6BE8] hover:text-white">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}