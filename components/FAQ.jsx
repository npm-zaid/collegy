"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FiPlus,
  FiMinus,
  FiHelpCircle,
  FiArrowRight,
  FiCpu,
  FiCompass,
} from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

const faqs = [
  {
    id: 1,
    question: "How does the personalized college recommendation work?",
    answer:
      "Our AI-driven engine evaluates your academic profile, exam scores, preferred locations, and budget to match you with universities where you have strong admission fit and career outcomes.",
  },
  {
    id: 2,
    question: "Are the cutoff scores updated for the 2026–27 session?",
    answer:
      "Yes. We track official university portals and NTA announcements closely so cutoff trends, eligibility criteria, and intake schedules reflect the latest 2026–27 cycle.",
  },
  {
    id: 3,
    question: "Can I compare multiple colleges side by side?",
    answer:
      "Yes! Compare fees, accreditation, placement metrics, specializations, and campus modes across regular, online, next-gen, and global universities in one place.",
  },
  {
    id: 4,
    question: "Is exploring colleges on Finale Beacon free?",
    answer:
      "Browsing verified colleges, using the AI College Predictor, exploring scholarships/education loans, and comparing programs is 100% free with zero hidden platform charges.",
  },
  {
    id: 5,
    question: "Does Finale Beacon cover Online and Study Abroad degrees too?",
    answer:
      "Yes. Along with traditional campus universities in India, you can explore UGC-DEB approved online degrees, industry-aligned next-gen schools, and top international destinations.",
  },
];

export default function FAQ() {
  const [openId, setOpenId] = useState(1);
  const sectionRef = useRef(null);
  const contentRefs = useRef([]);

  const toggleFAQ = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".faq-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    faqs.forEach((faq, index) => {
      const element = contentRefs.current[index];
      if (!element) return;

      if (openId === faq.id) {
        gsap.to(element, {
          height: "auto",
          opacity: 1,
          duration: 0.4,
          ease: "power3.out",
          overwrite: true,
        });
      } else {
        gsap.to(element, {
          height: 0,
          opacity: 0,
          duration: 0.3,
          ease: "power3.inOut",
          overwrite: true,
        });
      }
    });
  }, [openId]);

  return (
    <section ref={sectionRef} className="py-20 lg:py-28 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Editorial Sticky Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 faq-reveal">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#2667ff]/20 shadow-sm">
              <FiHelpCircle size={13} className="text-[#2667ff]" />
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#2667ff]">
                Common Queries
              </span>
            </div>

            <div>
              <h2 className="text-4xl md:text-5xl xl:text-6xl font-black tracking-tighter leading-[0.96] text-zinc-900">
                Frequently Asked{" "}
                <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic pr-2">
                  Questions
                </span>
              </h2>
              <p className="text-zinc-500 font-medium text-sm md:text-base leading-relaxed mt-4 max-w-md">
                Clear, honest answers about admissions, fees, college comparisons, and how Finale Beacon helps you decide faster.
              </p>
            </div>

            {/* Dark Bento Callout Card */}
            <div className="relative overflow-hidden rounded-[2.25rem] bg-[#12151C] text-white p-7 border border-white/10 shadow-2xl shadow-blue-950/15">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "radial-gradient(#ffffff 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />
              <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#2667ff]/30 blur-3xl" />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.25em] text-[#3f8efc] mb-2">
                  <FiCompass size={11} /> Quick Tools
                </span>
                <h3 className="text-2xl font-black tracking-tight leading-tight">
                  Still deciding your{" "}
                  <span className="text-[#3f8efc] italic">college shortlist</span>?
                </h3>
                <p className="text-zinc-400 text-xs md:text-sm font-medium mt-2 leading-relaxed">
                  Predict your admission chances in seconds or reach out directly to our admissions team.
                </p>

                <div className="flex flex-wrap gap-3 mt-6">
                  <Link
                    href="/AiCollegePredictor"
                    className="inline-flex items-center gap-2 bg-[#2667ff] hover:bg-white hover:text-zinc-900 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.18em] transition-all active:scale-95"
                  >
                    <FiCpu size={13} /> AI Predictor
                  </Link>
                  <Link
                    href="/contact-us"
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.18em] transition-all active:scale-95"
                  >
                    Contact Us <FiArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Accordion List */}
          <div className="lg:col-span-7 space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`faq-reveal group rounded-[2rem] border-2 transition-all duration-300 ${
                    isOpen
                      ? "bg-white border-[#2667ff]/30 shadow-2xl shadow-blue-900/10"
                      : "bg-white/90 border-white shadow-lg shadow-blue-900/5 hover:border-[#2667ff]/20 hover:bg-white"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFAQ(faq.id)}
                    className="w-full flex items-center justify-between gap-4 p-6 md:p-7 text-left focus:outline-none"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <span
                        className={`text-lg font-black italic tracking-tighter shrink-0 transition-colors ${
                          isOpen ? "text-[#2667ff]" : "text-zinc-300 group-hover:text-[#2667ff]/60"
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span
                        className={`text-base md:text-lg font-black tracking-tight transition-colors ${
                          isOpen ? "text-zinc-900" : "text-zinc-700 group-hover:text-zinc-900"
                        }`}
                      >
                        {faq.question}
                      </span>
                    </div>

                    <div
                      className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? "bg-[#2667ff] text-white shadow-md shadow-blue-200 rotate-180"
                          : "bg-zinc-100 text-zinc-500 group-hover:bg-[#2667ff]/10 group-hover:text-[#2667ff]"
                      }`}
                    >
                      {isOpen ? <FiMinus size={16} /> : <FiPlus size={16} />}
                    </div>
                  </button>

                  {/* GSAP Accordion Body */}
                  <div
                    ref={(el) => {
                      contentRefs.current[index] = el;
                    }}
                    className={`overflow-hidden ${
                      isOpen ? "h-auto opacity-100" : "h-0 opacity-0"
                    }`}
                  >
                    <div className="px-6 md:px-7 pb-7 pl-14 md:pl-16">
                      <div className="h-px w-full bg-zinc-100 mb-4" />
                      <p className="text-zinc-500 font-medium leading-relaxed text-sm md:text-[15px]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
