"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { Sparkles } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const AWARDS = [
  {
    id: 1,
    title: "Times Education Icons",
    region: "India 2024",
    image: "/awards/times-education-icons.png",
    dividerColor: "linear-gradient(90deg, #c8960a, #f0c030, #c8960a)",
    regionColor: "#f0c030",
    ambientColor: "rgba(212, 160, 32, 0.38)",
    ringTint: "rgba(240, 192, 48, 0.3)",
  },
  {
    id: 2,
    title: "Great Place To Work",
    region: "Certified 2024–25",
    image: "/awards/great-place-to-work.png",
    dividerColor: "linear-gradient(90deg, #c81e1e, #f87171, #c81e1e)",
    regionColor: "#f87171",
    ambientColor: "rgba(220, 38, 38, 0.36)",
    ringTint: "rgba(248, 113, 113, 0.28)",
  },
  {
    id: 3,
    title: "Global Education Award",
    region: "Winner 2024",
    image: "/awards/global-education-award.png",
    dividerColor: "linear-gradient(90deg, #2667ff, #f97316, #2667ff)",
    regionColor: "#fb923c",
    ambientColor: "rgba(249, 115, 22, 0.34)",
    ringTint: "rgba(251, 146, 60, 0.28)",
  },
  {
    id: 4,
    title: "ICEF Accredited",
    region: "Trusted Agency #6245",
    image: "/awards/icef-accredited.png",
    dividerColor: "linear-gradient(90deg, #2667ff, #60a5fa, #2667ff)",
    regionColor: "#60a5fa",
    ambientColor: "rgba(38, 103, 255, 0.42)",
    ringTint: "rgba(96, 165, 250, 0.32)",
  },
];

export default function AwardsSection() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  const badgesRef = useRef([]);

  useEffect(() => {
    const cleanups = [];
    const ctx = gsap.context(() => {
      const cards = cardsRef.current.filter(Boolean);
      if (cards.length > 0) {
        gsap.from(cards, {
          opacity: 0,
          y: 34,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }

      badgesRef.current.forEach((badge, i) => {
        if (!badge) return;
        gsap.to(badge, {
          y: -6,
          duration: 2.3 + i * 0.28,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.35,
        });
      });

      cardsRef.current.forEach((card) => {
        if (!card) return;
        const inner = card.querySelector(".award-card-inner");
        const shine = card.querySelector(".card-shine");

        const onMove = (e) => {
          if (!inner) return;
          const rect = inner.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

          gsap.to(card, {
            rotateX: -ny * 7,
            rotateY: nx * 7,
            transformPerspective: 850,
            duration: 0.25,
            ease: "power2.out",
          });

          if (shine) {
            const px = Math.round(((e.clientX - rect.left) / rect.width) * 100);
            const py = Math.round(((e.clientY - rect.top) / rect.height) * 100);
            shine.style.setProperty("--mx", `${px}%`);
            shine.style.setProperty("--my", `${py}%`);
            shine.style.opacity = "1";
          }
        };

        const onLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.6,
            ease: "elastic.out(1, 0.7)",
          });
          if (shine) shine.style.opacity = "0";
        };

        card.addEventListener("mousemove", onMove);
        card.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          card.removeEventListener("mousemove", onMove);
          card.removeEventListener("mouseleave", onLeave);
        });
      });
    }, sectionRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 overflow-hidden bg-zinc-950">
      <div className="relative z-10 max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="relative mb-16 flex flex-col items-center">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#2667ff]/10 border border-[#2667ff]/20 mb-4">
            <Sparkles size={14} className="text-[#2667ff]" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#2667ff]">
              Recognized Excellence
            </span>
          </div>
          <h2 className="sm:text-6xl text-4xl font-black tracking-tighter text-center leading-[1.2] mb-4">
            <span className="text-zinc-200">Our </span>
            <span className="bg-gradient-to-r from-[#2667ff] via-[#818CF8] to-[#2667ff] bg-clip-text text-transparent italic pr-3">
              Global Awards
            </span>
          </h2>
          <div className="w-36 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-2" />
        </div>

        {/* Awards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {AWARDS.map((award, index) => (
            <div
              key={award.id}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className="award-card relative cursor-pointer [transform-style:preserve-3d]"
            >
              {/* Ambient floor glow */}
              <div
                className="card-ambient pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 w-[72%] h-14 rounded-full blur-2xl opacity-0 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle, ${award.ambientColor}, transparent)`,
                }}
              />

              <div className="award-card-inner relative rounded-3xl overflow-hidden bg-zinc-900/90 border border-white/10 px-5 pt-7 pb-6 flex flex-col items-center gap-5 transition-colors duration-300 shadow-2xl">
                {/* Cursor shine */}
                <div
                  className="card-shine pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 z-[5]"
                  style={{
                    background:
                      "radial-gradient(ellipse at var(--mx,50%) var(--my,30%), rgba(255,255,255,0.08) 0%, transparent 62%)",
                  }}
                />

                {/* Badge pedestal */}
                <div
                  ref={(el) => {
                    badgesRef.current[index] = el;
                  }}
                  className="relative flex items-center justify-center shrink-0"
                >
                  <div
                    className="pointer-events-none absolute -inset-2 rounded-full blur-xl opacity-55"
                    style={{ background: award.ambientColor }}
                  />
                  <div
                    className="relative w-32 h-32 rounded-[1.75rem] bg-gradient-to-b from-white via-zinc-50 to-zinc-100 p-3 flex items-center justify-center shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                    style={{ boxShadow: `0 14px 32px rgba(0,0,0,0.5), 0 0 0 1px ${award.ringTint}` }}
                  >
                    <img
                      src={award.image}
                      alt={award.title}
                      className="award-badge-img w-full h-full object-contain drop-shadow-sm transition-transform duration-300"
                    />
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div className="text-center">
                  <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-zinc-200 leading-snug">
                    {award.title}
                  </div>
                  <div
                    className="award-divider h-[2px] w-0 mx-auto my-2 rounded-full transition-all duration-500 ease-out"
                    style={{ background: award.dividerColor }}
                  />
                  <div
                    className="text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: award.regionColor }}
                  >
                    {award.region}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom decorative rule */}
        <div className="mt-16 flex items-center justify-center gap-4">
          <div
            style={{
              height: 1,
              width: 100,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)",
            }}
          />
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.12)",
              }}
            />
          ))}
          <div
            style={{
              height: 1,
              width: 100,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)",
            }}
          />
        </div>
      </div>

      <style>{`
        .award-card:hover .award-card-inner { border-color: rgba(255,255,255,0.22); }
        .award-card:hover .award-divider { width: 32px; }
        .award-card:hover .award-badge-img { transform: scale(1.07); }
        .award-card:hover .card-ambient { opacity: 0.75; }
      `}</style>
    </section>
  );
}
