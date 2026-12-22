'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiCpu, FiGlobe, FiShield } from 'react-icons/fi';

gsap.registerPlugin(ScrollTrigger);

const COLLEGES = [
  { name: 'Partner University 1', url: '/assets/partners/artboard-1.webp' },
  { name: 'Partner University 2', url: '/assets/partners/artboard-2.webp' },
  { name: 'Partner University 3', url: '/assets/partners/artboard-3.webp' },
  { name: 'Partner University 4', url: '/assets/partners/artboard-4.webp' },
  { name: 'Partner University 5', url: '/assets/partners/artboard-5.webp' },
  { name: 'Partner University 6', url: '/assets/partners/artboard-6.webp' },
  { name: 'Partner University 7', url: '/assets/partners/artboard-7.webp' },
  { name: 'Partner University 8', url: '/assets/partners/artboard-8.webp' },
  { name: 'Partner University 9', url: '/assets/partners/artboard-9.webp' },
  { name: 'Partner University 10', url: '/assets/partners/artboard-10.webp' },
  { name: 'Partner University 11', url: '/assets/partners/artboard-11.webp' },
  { name: 'Partner University 12', url: '/assets/partners/artboard-12.webp' },
  { name: 'Partner University 13', url: '/assets/partners/artboard-13.webp' },
  { name: 'Partner University 14', url: '/assets/partners/artboard-14.webp' },
  { name: 'Partner University 15', url: '/assets/partners/artboard-15.webp' },
  { name: 'Partner University 16', url: '/assets/partners/artboard-18.webp' },
  { name: 'Partner University 17', url: '/assets/partners/artboard-19.webp' },
  { name: 'Partner University 18', url: '/assets/partners/artboard-20.webp' },
];

const NEW_GEN_COLLEGES = Array.from({ length: 30 }, (_, i) => ({
  name: `New-Gen College ${i + 1}`,
  url: `/new-gen-col/Artboard ${i + 1}.jpg`,
}));

const ROWS = [
  { id: 'r1', items: COLLEGES, degPerSec: -7.5, phase: 0 },
  { id: 'r2', items: NEW_GEN_COLLEGES.slice(0, 18), degPerSec: 6.2, phase: 10 },
  { id: 'r3', items: COLLEGES.slice(4).concat(COLLEGES.slice(0, 4)), degPerSec: -6.8, phase: 5 },
  { id: 'r4', items: NEW_GEN_COLLEGES.slice(12, 30), degPerSec: 7.2, phase: 14 },
];

const CurvedRow = ({ items, degPerSec, phase, stageWidth }) => {
  const rowRef = useRef(null);
  const cardRefs = useRef([]);
  const speedMultRef = useRef({ value: 1 });

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (!cards.length) return;

    const n = items.length;
    const stepDeg = 360 / n;
    const chord = stageWidth < 640 ? 172 : stageWidth < 1024 ? 222 : 264;
    const radius = (n * chord) / (2 * Math.PI);
    const depthOffset = radius * 0.28;

    const state = { offset: phase };

    const layout = () => {
      cards.forEach((card, i) => {
        // Normalize angle cleanly to [-180, 180]
        const raw = ((i * stepDeg + state.offset) % 360 + 540) % 360 - 180;
        const abs = Math.abs(raw);

        if (abs > 74) {
          card.style.visibility = 'hidden';
          card.style.opacity = '0';
          return;
        }

        const rad = (raw * Math.PI) / 180;
        const x = radius * Math.sin(rad);
        // Concave cylindrical wall: center sits deeper, wings wrap forward toward camera
        const z = radius * (1 - Math.cos(rad)) - depthOffset;
        const opacity = abs <= 44 ? 1 : Math.max(0, 1 - (abs - 44) / 28);

        card.style.visibility = 'visible';
        card.style.opacity = opacity.toFixed(3);
        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), -50%, ${z.toFixed(2)}px) rotateY(${(-raw).toFixed(2)}deg)`;
      });
    };

    layout();

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const tick = (_, deltaMs) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      state.offset += degPerSec * speedMultRef.current.value * dt;
      layout();
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [items.length, degPerSec, phase, stageWidth]);

  const setHovered = (hovered) => {
    gsap.to(speedMultRef.current, {
      value: hovered ? 0.15 : 1,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  return (
    <div
      ref={rowRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full h-[86px] sm:h-[108px] lg:h-[122px]"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {items.map((college, index) => (
        <div
          key={`${college.url}-${index}`}
          ref={(el) => {
            cardRefs.current[index] = el;
          }}
          className="group absolute top-1/2 left-1/2 w-[140px] h-[78px] sm:w-[180px] sm:h-[98px] lg:w-[216px] lg:h-[112px] will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
        >
          <div className="w-full h-full flex items-center justify-center p-1 sm:p-1.5 rounded-2xl sm:rounded-3xl overflow-hidden bg-white border-2 border-white shadow-[0_14px_34px_-12px_rgba(38,103,255,0.22)] group-hover:border-[#2667ff]/45 group-hover:shadow-[0_18px_40px_-10px_rgba(38,103,255,0.35)] transition-[border-color,box-shadow,transform] duration-300 group-hover:scale-105">
            <Image
              src={college.url}
              alt={college.name}
              width={220}
              height={220}
              unoptimized
              loading="eager"
              decoding="async"
              className="w-[92%] h-[92%] object-cover select-none pointer-events-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const CollegeShowcase = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [stageWidth, setStageWidth] = React.useState(1200);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => setStageWidth(el.clientWidth || window.innerWidth);
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from('.showcase-reveal', {
        opacity: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.12,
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

  return (
    <section ref={sectionRef} className="w-full py-20 sm:py-28 relative overflow-hidden">
      {/* Subtle architectural background aura behind curved wall */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[420px] rounded-full bg-[#2667ff]/10 blur-[140px]" />

      {/* Section Header */}
      <div className="showcase-reveal max-w-7xl mx-auto px-6 mb-12 sm:mb-16 relative z-20 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#2667ff]/20 shadow-sm mb-4">
          <FiGlobe size={13} className="text-[#2667ff]" />
          <span className="text-[10px] font-black uppercase tracking-[0.28em] text-[#2667ff]">
            Global Reach
          </span>
        </div>

        <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.95] text-zinc-900">
          Strategic{' '}
          <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic pr-2">
            University
          </span>{' '}
          Network
        </h2>
        <p className="text-zinc-500 text-sm sm:text-base font-medium mt-4 max-w-lg">
          Verified institutional partnerships across India and global campuses — hover any wing to slow and inspect.
        </p>
        <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-5" />
      </div>

      {/* 3D Concave Curved Wall Stage */}
      <div
        ref={stageRef}
        className="showcase-reveal relative z-10 max-w-[1440px] mx-auto px-2 sm:px-6 overflow-hidden"
        style={{
          perspective: stageWidth < 640 ? '720px' : '1150px',
          perspectiveOrigin: '50% 50%',
          maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div
          className="relative flex flex-col gap-4 sm:gap-6 lg:gap-7 py-6 sm:py-10"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {ROWS.map((row) => (
            <CurvedRow
              key={row.id}
              items={row.items}
              degPerSec={row.degPerSec}
              phase={row.phase}
              stageWidth={stageWidth}
            />
          ))}
        </div>

        {/* Soft floor reflection beneath the curved wall */}
        <div className="pointer-events-none mx-auto -mt-2 h-8 w-3/4 max-w-2xl rounded-full bg-[#2667ff]/15 blur-2xl" />
      </div>


    
    </section>
  );
};

export default CollegeShowcase;
