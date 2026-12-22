'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import {
  FiX,
  FiPhone,
  FiUser,
  FiMail,
  FiBookOpen,
  FiCheckCircle,
  FiArrowRight,
  FiZap,
} from 'react-icons/fi';

const API = 'https://finale-beacon-backend.vercel.app';

export default function LeadCaptureModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', course: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const modalRef = useRef(null);
  const overlayRef = useRef(null);
  const closingRef = useRef(false);

  // Open after 120s — use setTimeout not setInterval
  useEffect(() => {
    const t = setTimeout(() => {
      closingRef.current = false;
      setIsOpen(true);
    }, 120000);
    return () => clearTimeout(t);
  }, []);

  const closeModal = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    if (!modalRef.current || !overlayRef.current) {
      setIsOpen(false);
      closingRef.current = false;
      return;
    }

    gsap.killTweensOf([modalRef.current, overlayRef.current]);
    gsap.to(modalRef.current, {
      scale: 0.94,
      opacity: 0,
      y: 16,
      duration: 0.2,
      ease: 'power2.in',
      overwrite: true,
    });
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => {
        setIsOpen(false);
        closingRef.current = false;
        setForm({ name: '', phone: '', email: '', course: '' });
        setSubmitted(false);
        setError('');
      },
    });
  }, []);

  // Animate in
  useEffect(() => {
    if (!isOpen) return;
    const ctx = gsap.context(() => {
      gsap.set(overlayRef.current, { opacity: 0 });
      gsap.set(modalRef.current, { scale: 0.9, opacity: 0, y: 28 });

      gsap
        .timeline()
        .to(overlayRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' })
        .to(
          modalRef.current,
          { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.45)' },
          '-=0.14'
        )
        .from(
          '.lead-stagger',
          { y: 10, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' },
          '-=0.25'
        );
    });

    return () => ctx.revert();
  }, [isOpen]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeModal]);

  const set = (key) => (e) => {
    const val = key === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value;
    setForm((p) => ({ ...p, [key]: val }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const course = form.course.trim();

    if (!name) {
      setError('Your name is required.');
      return;
    }
    if (name.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!phone) {
      setError('Mobile number is required.');
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!email) {
      setError('Email address is required.');
      return;
    }
    if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, course }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.errors?.join(', ') || data.message || 'Something went wrong.');
        return;
      }

      setSubmitted(true);
      setTimeout(() => closeModal(), 2400);
    } catch {
      setError('Network error — please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      data-lenis-prevent
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overscroll-contain"
    >
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-md cursor-pointer"
        onClick={closeModal}
      />

      {/* Light Editorial Bento Modal */}
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[430px] max-h-[92vh] overflow-hidden flex flex-col bg-white border-2 border-white rounded-[2.25rem] shadow-[0_32px_90px_-15px_rgba(38,103,255,0.38)]"
      >
        {/* Soft Blue Editorial Header Strip */}
        <div className="relative bg-gradient-to-br from-indigo-50/90 via-blue-50/70 to-white px-6 sm:px-7 pt-7 pb-5 border-b border-zinc-100 shrink-0 overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(#2667ff 1px, transparent 1px), linear-gradient(90deg, #2667ff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="pointer-events-none absolute -top-12 -right-10 w-36 h-36 rounded-full bg-[#2667ff]/15 blur-2xl" />

          {/* Close */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            aria-label="Close popup"
            className="absolute top-4 right-4 z-30 w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-600 hover:bg-zinc-900 hover:border-zinc-900 hover:text-white active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <FiX size={18} />
          </button>

          {!submitted && (
            <div className="relative z-10 pr-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200/80 shadow-sm text-emerald-700 text-[10px] font-black uppercase tracking-[0.2em] mb-3.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                250+ Experts Online
              </div>
              <h2
                id="lead-modal-title"
                className="text-2xl sm:text-[1.75rem] font-black text-zinc-900 tracking-tighter leading-[1.04]"
              >
                Do you want{' '}
                <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent italic pr-1">
                  us to help you?
                </span>
              </h2>
              <p className="text-zinc-500 text-xs sm:text-[13px] font-medium mt-2 leading-relaxed">
                Get quick guidance on admissions, scholarships, SOPs, and visas.
              </p>
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-5">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shadow-sm">
                <FiCheckCircle size={30} className="text-emerald-600" />
              </div>
              <h3 className="text-xl font-black text-zinc-900 tracking-tight">
                We&apos;ll call you soon!
              </h3>
              <p className="text-zinc-500 text-sm font-medium max-w-xs leading-relaxed">
                Our admissions team received your details and will reach out within 24 hours.
              </p>
            </div>
          ) : (
            <form className="space-y-3" onSubmit={handleSubmit}>
              {/* Name */}
              <div className="lead-stagger relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#2667ff]/10 text-[#2667ff] flex items-center justify-center pointer-events-none group-focus-within:bg-[#2667ff] group-focus-within:text-white transition-colors">
                  <FiUser size={15} />
                </div>
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={set('name')}
                  className="w-full bg-[#F7F8FB] border border-zinc-200/80 rounded-2xl py-3.5 pl-14 pr-4 text-zinc-900 text-sm font-semibold placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#2667ff] focus:ring-4 focus:ring-[#2667ff]/10 transition-all"
                />
              </div>

              {/* Phone */}
              <div className="lead-stagger relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#2667ff]/10 text-[#2667ff] flex items-center justify-center pointer-events-none group-focus-within:bg-[#2667ff] group-focus-within:text-white transition-colors">
                  <FiPhone size={15} />
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Mobile Number *"
                  value={form.phone}
                  onChange={set('phone')}
                  maxLength={10}
                  className="w-full bg-[#F7F8FB] border border-zinc-200/80 rounded-2xl py-3.5 pl-14 pr-4 text-zinc-900 text-sm font-semibold placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#2667ff] focus:ring-4 focus:ring-[#2667ff]/10 transition-all"
                />
              </div>

              {/* Email */}
              <div className="lead-stagger relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#2667ff]/10 text-[#2667ff] flex items-center justify-center pointer-events-none group-focus-within:bg-[#2667ff] group-focus-within:text-white transition-colors">
                  <FiMail size={15} />
                </div>
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={set('email')}
                  className="w-full bg-[#F7F8FB] border border-zinc-200/80 rounded-2xl py-3.5 pl-14 pr-4 text-zinc-900 text-sm font-semibold placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#2667ff] focus:ring-4 focus:ring-[#2667ff]/10 transition-all"
                />
              </div>

              {/* Course */}
              <div className="lead-stagger relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#2667ff]/10 text-[#2667ff] flex items-center justify-center pointer-events-none group-focus-within:bg-[#2667ff] group-focus-within:text-white transition-colors">
                  <FiBookOpen size={15} />
                </div>
                <input
                  type="text"
                  placeholder="Target Course (Optional)"
                  value={form.course}
                  onChange={set('course')}
                  className="w-full bg-[#F7F8FB] border border-zinc-200/80 rounded-2xl py-3.5 pl-14 pr-4 text-zinc-900 text-sm font-semibold placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#2667ff] focus:ring-4 focus:ring-[#2667ff]/10 transition-all"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-600 text-xs font-bold text-center">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="lead-stagger w-full bg-gradient-to-r from-[#2667ff] to-[#3f8efc] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] transition-all flex items-center justify-center gap-2 shadow-[0_12px_28px_-6px_rgba(38,103,255,0.5)] mt-1"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Submitting…
                  </span>
                ) : (
                  <>
                    <FiZap size={14} /> Request Callback <FiArrowRight size={14} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer Trust Strip */}
        <div className="bg-blue-50/60 px-6 sm:px-7 py-3.5 flex items-center justify-center gap-3 border-t border-zinc-100 shrink-0">
          <div className="flex -space-x-2">
            {[
              { letter: 'A', bg: 'bg-[#2667ff]' },
              { letter: 'R', bg: 'bg-indigo-600' },
              { letter: 'K', bg: 'bg-sky-500' },
            ].map((item) => (
              <div
                key={item.letter}
                className={`w-7 h-7 rounded-full border-2 border-white ${item.bg} text-white text-[10px] font-black flex items-center justify-center shadow-sm`}
              >
                {item.letter}
              </div>
            ))}
          </div>
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
            Joined by 12k+ students this month
          </p>
        </div>
      </div>
    </div>
  );
}
