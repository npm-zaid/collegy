"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiArrowRightLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiEyeOffLine,
} from "react-icons/ri";
import { authAPI, saveToken } from "../../../lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const leftTextRef = useRef(null);
  const avatarRef = useRef(null);
  const formPanelRef = useRef(null);
  const innerFormRef = useRef(null);
  const exitVeilRef = useRef(null);

  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  useEffect(() => {
    router.prefetch("/admin/");
  }, [router]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (leftTextRef.current) {
        gsap.fromTo(
          leftTextRef.current,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            force3D: true,
            clearProps: "all",
          }
        );
      }

      if (avatarRef.current) {
        gsap.fromTo(
          avatarRef.current,
          { opacity: 0, y: 26, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            delay: 0.08,
            ease: "power3.out",
            force3D: true,
            clearProps: "all",
          }
        );
      }

      if (formPanelRef.current) {
        gsap.set(formPanelRef.current, {
          x: 240,
          opacity: 0,
          force3D: true,
        });
        gsap.to(formPanelRef.current, {
          x: 0,
          opacity: 1,
          duration: 1.2,
          delay: 0.3,
          ease: "elastic.out(0.85, 0.78)",
          force3D: true,
          clearProps: "all",
        });
      }

      if (innerFormRef.current) {
        gsap.fromTo(
          innerFormRef.current,
          { opacity: 0, x: 28 },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            delay: 0.45,
            ease: "power3.out",
            force3D: true,
            clearProps: "all",
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    if (e) e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    let succeeded = false;
    try {
      const res =
        tab === "login"
          ? await authAPI.login(form.email, form.password)
          : await authAPI.register(form.name, form.email, form.password);

      if (!res.success) {
        setError(res.message);
      } else {
        succeeded = true;
        saveToken(res.data.token);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("admin_cinematic_enter", String(Date.now()));
        }

        const tl = gsap.timeline({
          onComplete: () => {
            router.push("/admin/");
          },
        });

        if (innerFormRef.current) {
          tl.to(
            innerFormRef.current,
            { x: 40, opacity: 0, duration: 0.26, ease: "power2.in", force3D: true },
            0
          );
        }

        if (formPanelRef.current) {
          tl.to(
            formPanelRef.current,
            { x: "110%", duration: 0.62, ease: "power3.inOut", force3D: true },
            0.08
          );
        }

        if (leftTextRef.current) {
          tl.to(
            leftTextRef.current,
            { y: -16, opacity: 0, duration: 0.36, ease: "power2.in", force3D: true },
            0.22
          );
        }

        if (avatarRef.current) {
          tl.to(
            avatarRef.current,
            {
              y: 22,
              scale: 0.94,
              opacity: 0,
              duration: 0.38,
              ease: "power2.in",
              force3D: true,
            },
            0.22
          );
        }

        if (exitVeilRef.current) {
          tl.to(
            exitVeilRef.current,
            { opacity: 1, duration: 0.42, ease: "power2.inOut" },
            0.28
          );
        }
      }
    } catch {
      setError("Network error. Is the server running?");
    } finally {
      if (!succeeded) setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen md:h-screen w-full flex flex-col md:flex-row overflow-x-hidden md:overflow-hidden relative"
      style={{
        background:
          "linear-gradient(145deg, #4B86FF 0%, #2667ff 48%, #1544C0 100%)",
      }}
    >
      {/* Dark #181A1F veil revealed smoothly behind the sliding form on login */}
      <div
        ref={exitVeilRef}
        className="pointer-events-none fixed inset-0 bg-[#181A1F] opacity-0 z-[15]"
      />
      {/* Subtle ambient glow over brand blue gradient */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full opacity-35 blur-3xl"
        style={{ background: "radial-gradient(circle, #79A7FF 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-[10%] w-[420px] h-[240px] rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #0B2575 0%, transparent 70%)" }}
      />

      {/* Left — Brand & Avatars Showcase */}
      <div className="hidden md:flex flex-col justify-between w-[46%] lg:w-[47%] px-10 lg:px-14 pt-9 pb-0 relative z-10 overflow-hidden h-full">
        <div ref={leftTextRef} className="space-y-5 shrink-0">
          {/* Brand Logo Lockup */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-xl border border-white/15 p-1.5 flex items-center justify-center shrink-0 shadow-sm">
              <img
                src="/finale-b-lgo.png"
                alt="FinaleBeacon"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-white font-bold text-[19px] tracking-tight">
              FinaleBeacon
            </span>
          </div>

          {/* Headline + Description */}
          <div className="max-w-lg pt-1">
            <h2 className="text-white font-bold text-[36px] lg:text-[42px] leading-[1.12] tracking-tight mb-3">
              Manage everything from one place
            </h2>
            <p className="text-white/80 text-[15px] leading-relaxed max-w-md">
              Central admin workspace for colleges, mentors, mentorship sessions,
              enquiries, and content.
            </p>
          </div>
        </div>

        {/* Bottom 3D Avatars */}
        <div
          ref={avatarRef}
          className="relative flex-1 min-h-0 flex items-end justify-center mt-2 select-none"
        >
          {/* Soft floor shadow */}
          <div className="absolute bottom-2 w-[82%] h-8 rounded-full bg-[#092166]/35 blur-xl" />
          <img
            src="/student-avatars.png"
            alt="Students and mentors"
            className="relative z-10 w-auto h-[58vh] lg:h-[64vh] max-h-[600px] object-contain object-bottom scale-[1.14] origin-bottom drop-shadow-[0_24px_40px_rgba(9,25,82,0.28)]"
          />
        </div>
      </div>

      {/* Right — Curved White Login Panel (elastic GSAP entrance from right with initial delay) */}
      <div
        ref={formPanelRef}
        className="flex-1 bg-white md:rounded-l-[52px] lg:rounded-l-[60px] md:-mr-20 shadow-[-24px_0_64px_rgba(10,28,92,0.22)] flex items-center justify-center px-6 py-10 sm:px-12 md:pl-14 md:pr-32 relative z-20 min-h-screen md:min-h-0"
      >
        <form ref={innerFormRef} onSubmit={submit} className="w-full max-w-[470px]">
          {/* Mobile Brand Header */}
          <div className="flex md:hidden items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-black rounded-xl p-1.5 flex items-center justify-center">
              <img
                src="/finale-b-lgo.png"
                alt="FinaleBeacon"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-bold text-[17px] text-[#181A1F] block leading-none">
                FinaleBeacon
              </span>
              <span className="text-[12px] font-semibold text-slate-400">
                Admin Workspace
              </span>
            </div>
          </div>

          <h1 className="text-[32px] lg:text-[36px] font-bold text-[#181A1F] tracking-tight mb-2">
            {tab === "login" ? "Welcome back" : "Create admin"}
          </h1>
          <p className="text-[14px] lg:text-[15px] text-slate-500 mb-7">
            {tab === "login"
              ? "Enter your credentials to access your admin dashboard."
              : "One-time setup — register your admin account."}
          </p>

          {/* Login / Register Toggle */}
          <div className="flex bg-[#F3F6FD] rounded-full p-1.5 mb-7">
            {["login", "register"].map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => {
                  setTab(t);
                  setError("");
                }}
                className={`flex-1 py-2.5 rounded-full text-[14px] font-bold capitalize transition-all cursor-pointer ${
                  tab === t
                    ? "bg-[#2667ff] text-white shadow-[0_4px_14px_rgba(38,103,255,0.28)]"
                    : "text-slate-500 hover:text-[#181A1F]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200/80 text-rose-700 text-[13px] font-medium rounded-2xl px-4 py-3.5 mb-5 flex items-center gap-2.5">
              <RiErrorWarningLine size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {tab === "register" && (
            <Field
              label="Full Name"
              name="name"
              type="text"
              placeholder="Admin Name"
              value={form.name}
              onChange={handle}
            />
          )}

          <Field
            label="Email Address"
            name="email"
            type="email"
            placeholder="admin@example.com"
            value={form.email}
            onChange={handle}
          />

          <div className="mb-6">
            <label className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={handle}
                className="w-full h-12 border border-slate-200/80 rounded-2xl pl-4 pr-12 text-[14px] font-medium text-[#181A1F] bg-[#F8FAFF] focus:outline-none focus:border-[#2667ff] focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                {showPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full text-white text-[14px] font-bold mt-2 flex items-center justify-center gap-2 transition-all shadow-[0_8px_22px_rgba(38,103,255,0.3)] hover:shadow-[0_10px_26px_rgba(38,103,255,0.4)] hover:brightness-105 disabled:opacity-60 cursor-pointer"
            style={{
              background: "linear-gradient(90deg, #2667ff 0%, #174BD6 100%)",
            }}
          >
            <span>
              {loading ? "Please wait..." : tab === "login" ? "Sign in" : "Create account"}
            </span>
            {!loading && <RiArrowRightLine size={16} />}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, type, placeholder, value, onChange }) {
  return (
    <div className="mb-5">
      <label className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2">
        {label}
      </label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full h-12 border border-slate-200/80 rounded-2xl px-4 text-[14px] font-medium text-[#181A1F] bg-[#F8FAFF] focus:outline-none focus:border-[#2667ff] focus:bg-white transition-all"
      />
    </div>
  );
}
