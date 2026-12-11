"use client";

import React, { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { GraduationCap, Quote } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ROW_ONE_REVIEWS = [
  { name: "Rahul Verma", text: "AI predictor nailed my exact cutoff.", college: "IIT Delhi", logo: "R" },
  { name: "Sneha Kapoor", text: "Financial aid guide helped me save ₹3L.", college: "BITS Pilani", logo: "S" },
  { name: "Ishaan Malhotra", text: "Comparing colleges took barely 10 mins.", college: "DU North Campus", logo: "I" },
  { name: "Priya Das", text: "Smooth counselling with zero confusion.", college: "VIT Vellore", logo: "P" },
];

const ROW_TWO_REVIEWS = [
  { name: "Ananya Singh", text: "1:1 senior call cleared all hostel doubts.", college: "SRM University", logo: "A" },
  { name: "Vikram Rathore", text: "Found a scholarship I didn't know existed.", college: "LPU", logo: "V" },
  { name: "Kabir Mehta", text: "Honest placement stats before applying.", college: "MIT Manipal", logo: "K" },
  { name: "Diya Nair", text: "Quick mentor reply right before choice-filling.", college: "DTU Delhi", logo: "D" },
];

const ROWS = [ROW_ONE_REVIEWS, ROW_TWO_REVIEWS];

function ReviewCard({ item, altTone }) {
  return (
    <div className="flex-shrink-0 w-[270px] sm:w-[295px] bg-gradient-to-br from-[#f4f7ff] via-[#e6edff] to-[#d5e1ff] border-2 border-white shadow-[0_14px_28px_-8px_rgba(15,23,42,0.2)] rounded-[22px] p-2 transition-all duration-300 group hover:shadow-[0_18px_36px_-8px_rgba(38,103,255,0.28)] hover:-translate-y-0.5">
      <div className="bg-white/95 rounded-[16px] p-3.5 border border-white/80">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 ${
                altTone ? "bg-[#181A1F]" : "bg-[#2667ff]"
              }`}
            >
              {item.logo}
            </div>
            <div className="min-w-0">
              <h4 className="text-[12px] font-bold text-[#181A1F] leading-tight truncate">
                {item.name}
              </h4>
              <div className="flex items-center gap-1 mt-0.5">
                <GraduationCap size={11} className="text-[#2667ff] shrink-0" />
                <span className="text-[10px] font-semibold text-slate-400 truncate">
                  {item.college}
                </span>
              </div>
            </div>
          </div>

          <div className="w-7 h-7 rounded-full bg-[#EEF3FF] flex items-center justify-center shrink-0 group-hover:bg-[#2667ff] transition-colors duration-300">
            <Quote size={12} className="text-[#2667ff] group-hover:text-white transition-colors" />
          </div>
        </div>

        <p className="text-[13px] font-medium text-slate-600 leading-snug text-wrap">
          &ldquo;{item.text}&rdquo;
        </p>
      </div>
    </div>
  );
}

export default function StudentWallOfProof() {
  const containerRef = useRef(null);
  const rowRefs = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      rowRefs.current.forEach((row, i) => {
        if (!row) return;
        const isEven = i % 2 === 0;

        gsap.fromTo(
          row,
          { xPercent: isEven ? 0 : -26 },
          {
            xPercent: isEven ? -26 : 0,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              scrub: 1.2,
              start: "top bottom",
              end: "bottom top",
            },
          }
        );
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-12 pb-16 overflow-hidden">
      <div className="flex flex-col gap-4">
        {ROWS.map((items, idx) => (
          <div
            key={idx}
            ref={(el) => {
              rowRefs.current[idx] = el;
            }}
            className="flex gap-4 whitespace-nowrap px-6"
            style={{ width: "max-content" }}
          >
            {[...items, ...items, ...items].map((item, i) => (
              <ReviewCard key={`${idx}-${i}`} item={item} altTone={(idx + i) % 2 === 1} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
