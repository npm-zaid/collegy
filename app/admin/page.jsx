"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiAddLine,
  RiGraduationCapLine,
  RiVideoLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiLoader4Line,
  RiShieldCheckLine,
  RiUserStarLine,
  RiGroupLine,
  RiSparklingLine,
} from "react-icons/ri";
import { getToken } from "../../lib/auth";
import { getWebinarsApi } from "../../lib/webinarApi";

const API = "https://finale-beacon-backend.vercel.app";

const STATUS_PILL = {
  confirmed: { dot: "bg-[#2667ff]", wrap: "bg-[#EEF3FF] text-[#2667ff]", label: "Confirmed" },
  completed: { dot: "bg-emerald-500", wrap: "bg-emerald-50 text-emerald-700", label: "Completed" },
  pending_verification: { dot: "bg-amber-500 animate-pulse", wrap: "bg-amber-50 text-amber-700", label: "Verifying" },
  pending_payment: { dot: "bg-slate-400", wrap: "bg-slate-100 text-slate-600", label: "On Hold" },
  cancelled: { dot: "bg-rose-500", wrap: "bg-rose-50 text-rose-600", label: "Cancelled" },
  rejected: { dot: "bg-rose-500", wrap: "bg-rose-50 text-rose-600", label: "Rejected" },
  expired: { dot: "bg-slate-300", wrap: "bg-slate-100 text-slate-400", label: "Expired" },
  failed: { dot: "bg-rose-400", wrap: "bg-rose-50 text-rose-500", label: "Failed" },
};

export default function DashboardPage() {
  const router = useRouter();
  const rootRef = useRef(null);
  const blueArcRef = useRef(null);
  const darkArcRef = useRef(null);
  const usersNumRef = useRef(null);
  const collegesNumRef = useRef(null);
  const sessionsNumRef = useRef(null);
  const revenueNumRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchData() {
      try {
        const token = getToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const [
          collegesRes,
          usersRes,
          consultRes,
          internRes,
          mentorsRes,
          sessionsRes,
          webinarsData,
        ] = await Promise.all([
          fetch(`${API}/api/admin/colleges`, { headers }).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(`${API}/api/admin/enquiries`, { headers }).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(`${API}/api/consultations`).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(`${API}/api/internships`).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch("/api/mentors", { headers }).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch("/api/sessions", { headers }).then((r) => r.json()).catch(() => ({ data: [] })),
          getWebinarsApi().catch(() => []),
        ]);

        if (!active) return;

        const colleges = collegesRes?.data || [];
        const users = usersRes?.data || [];
        const consults = consultRes?.data || [];
        const interns = internRes?.data || [];
        const mentors = mentorsRes?.data || [];
        const sessions = sessionsRes?.data || [];
        const webinars = Array.isArray(webinarsData) ? webinarsData : [];

        const pendingConsults = consults.filter((c) => c.status === "Pending").length;
        const confirmedOrDone = sessions.filter((s) => s.status === "confirmed" || s.status === "completed");
        const pendingVerify = sessions.filter((s) => s.status === "pending_verification");
        const paidRevenue = confirmedOrDone.reduce((sum, s) => sum + Number(s.price || 0), 0);

        setData({
          collegesCount: colleges.length,
          usersCount: users.length,
          pendingConsults,
          internsCount: interns.length,
          webinarsCount: webinars.length,
          mentors,
          sessions,
          confirmedOrDoneCount: confirmedOrDone.length,
          pendingVerifyCount: pendingVerify.length,
          paidRevenue,
        });
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  // SVG Donut calculations
  const totalSessions = data?.sessions?.length || 0;
  const activeCount = data?.confirmedOrDoneCount || 0;
  const pendingCount = data?.pendingVerifyCount || 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const activePct = totalSessions > 0 ? activeCount / totalSessions : 0.65;
  const pendingPct = totalSessions > 0 ? pendingCount / totalSessions : 0;
  const activeDash = circumference * activePct;
  const pendingDash = circumference * pendingPct;

  useLayoutEffect(() => {
    if (loading || !data || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero cards + right panel entrance
      gsap.fromTo(
        ".dash-card",
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.07,
          duration: 0.48,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );

      // Quick action pills stagger
      gsap.fromTo(
        ".dash-pill",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.045,
          delay: 0.12,
          duration: 0.38,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );

      // Session rows subtle entrance
      gsap.fromTo(
        ".dash-session-row",
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.035,
          delay: 0.18,
          duration: 0.35,
          ease: "power2.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );

      // Mentor rows subtle entrance
      gsap.fromTo(
        ".dash-mentor-row",
        { opacity: 0, x: 10 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.04,
          delay: 0.22,
          duration: 0.35,
          ease: "power2.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );

      // Smooth SVG Donut Arc draw animation
      if (blueArcRef.current) {
        gsap.fromTo(
          blueArcRef.current,
          { strokeDashoffset: activeDash },
          { strokeDashoffset: 0, duration: 1.0, delay: 0.18, ease: "power3.out" }
        );
      }
      if (darkArcRef.current && pendingDash > 0) {
        gsap.fromTo(
          darkArcRef.current,
          { strokeDashoffset: -activeDash + pendingDash },
          { strokeDashoffset: -activeDash, duration: 0.85, delay: 0.28, ease: "power3.out" }
        );
      }

      // Smooth count-up animations
      const animateCount = (el, target, prefix = "", formatLocale = false) => {
        if (!el) return;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 0.9,
          delay: 0.1,
          ease: "power2.out",
          onUpdate: () => {
            const v = Math.round(obj.val);
            el.textContent = `${prefix}${formatLocale ? v.toLocaleString("en-IN") : v}`;
          },
        });
      };

      animateCount(usersNumRef.current, data.usersCount, "", true);
      animateCount(collegesNumRef.current, data.collegesCount);
      animateCount(sessionsNumRef.current, totalSessions);
      animateCount(revenueNumRef.current, data.paidRevenue, "₹", true);
    }, rootRef);

    return () => ctx.revert();
  }, [loading, data, activeDash, pendingDash, totalSessions]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="lg:h-full lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:overflow-hidden">
      {/* ════════ LEFT 8 COLS ════════ */}
      <div className="lg:col-span-8 lg:h-full lg:min-h-0 flex flex-col gap-5 lg:overflow-hidden">
        {/* Top Dual Bento Hero Cards */}
        <section className="shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold tracking-tight text-[#181A1F]">Overview</h2>
            <button
              onClick={() => router.push("/admin/sessions")}
              className="text-xs font-bold text-slate-400 hover:text-[#2667ff] transition-colors cursor-pointer"
            >
              See all
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Hero Card 1: Midnight Obsidian — Registered Users */}
            <div
              onClick={() => router.push("/admin/users")}
              className="dash-card relative overflow-hidden rounded-[24px] p-5 bg-gradient-to-br from-[#1D2028] via-[#14171E] to-[#101624] text-white shadow-[0_14px_34px_rgba(15,23,42,0.14)] cursor-pointer hover:-translate-y-0.5 transition-transform group"
            >
              {/* Ambient Brand Blue Glow */}
              <div
                className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full opacity-35 blur-2xl group-hover:opacity-50 transition-opacity"
                style={{ background: "radial-gradient(circle, #2667ff 0%, transparent 70%)" }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                  backgroundSize: "14px 14px",
                }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-[#79A7FF]">
                    <RiGroupLine size={14} />
                  </span>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">
                    Registered Users
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/10 group-hover:bg-[#2667ff] flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                  <RiArrowRightUpLine size={14} />
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 mt-3">
                <div className="min-w-0">
                  <p className="text-[32px] font-extrabold tracking-tight leading-none tabular-nums">
                    <span ref={usersNumRef}>{data.usersCount.toLocaleString("en-IN")}</span>{" "}
                    <span className="text-sm font-semibold text-zinc-400">Users</span>
                  </p>
                  <p className="text-xs text-zinc-400 font-medium mt-1.5">
                    {data.confirmedOrDoneCount} confirmed sessions · {data.pendingVerifyCount} awaiting UTR
                  </p>
                </div>
                <img
                  src="/user-ava.png"
                  alt="Registered Users"
                  className="w-14 h-14 sm:w-[60px] sm:h-[60px] object-contain shrink-0 drop-shadow-[0_8px_18px_rgba(38,103,255,0.45)] group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="relative z-10 flex items-center justify-between mt-4 pt-3 border-t border-white/10">
                <span className="text-xs font-semibold text-zinc-300">
                  {data.mentors.length} Active Mentors
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#2667ff] text-white px-3 py-1 rounded-full shadow-sm shadow-[#2667ff]/30">
                  View Users
                </span>
              </div>
            </div>

            {/* Hero Card 2: Brand Blue Gradient — Platform Directory */}
            <div
              onClick={() => router.push("/admin/colleges")}
              className="dash-card relative overflow-hidden rounded-[24px] p-5 bg-gradient-to-br from-[#4B86FF] via-[#2667ff] to-[#1544C0] text-white shadow-[0_14px_34px_rgba(38,103,255,0.24)] cursor-pointer hover:-translate-y-0.5 transition-transform group"
            >
              <div
                className="pointer-events-none absolute -bottom-16 -right-12 w-48 h-48 rounded-full opacity-35 blur-2xl"
                style={{ background: "radial-gradient(circle, #0A2066 0%, transparent 70%)" }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                  backgroundSize: "14px 14px",
                }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white">
                    <RiGraduationCapLine size={14} />
                  </span>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                    Platform Directory
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-white group-hover:text-[#2667ff] flex items-center justify-center text-white transition-colors">
                  <RiArrowRightUpLine size={14} />
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 mt-3">
                <div className="min-w-0">
                  <p className="text-[32px] font-extrabold tracking-tight leading-none tabular-nums">
                    <span ref={collegesNumRef}>{data.collegesCount}</span>{" "}
                    <span className="text-sm font-semibold text-white/75">Colleges</span>
                  </p>
                  <p className="text-xs text-white/80 font-medium mt-1.5">
                    {data.usersCount} enquiries · {data.pendingConsults} pending consults
                  </p>
                </div>
                <img
                  src="/col-stat-icon.png"
                  alt="Platform Directory"
                  className="w-14 h-14 sm:w-[60px] sm:h-[60px] object-contain shrink-0 drop-shadow-[0_10px_20px_rgba(9,25,82,0.35)] group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="relative z-10 flex items-center justify-between mt-4 pt-3 border-t border-white/15">
                <span className="text-xs font-semibold text-white/90">
                  {data.internsCount} Internship Requests
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white text-[#2667ff] px-3 py-1 rounded-full shadow-sm">
                  Directory
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Quick Action Pills */}
        <section className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => router.push("/admin/add-mentor")}
            className="dash-pill flex items-center gap-3 rounded-[18px] bg-white border border-slate-200/75 text-[#181A1F] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(15,23,42,0.03)] hover:border-[#2667ff]/40 hover:shadow-[0_10px_24px_rgba(38,103,255,0.08)] transition-all text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#2667ff] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#2667ff]/30 group-hover:scale-105 transition-transform">
              <RiAddLine size={16} />
            </span>
            <span className="text-xs font-bold truncate">Add Mentor</span>
          </button>

          <button
            onClick={() => router.push("/admin/sessions")}
            className="dash-pill flex items-center gap-3 rounded-[18px] bg-white border border-slate-200/75 text-[#181A1F] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(15,23,42,0.03)] hover:border-[#2667ff]/40 hover:shadow-[0_10px_24px_rgba(38,103,255,0.08)] transition-all text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#181A1F] text-white flex items-center justify-center shrink-0 group-hover:bg-[#2667ff] transition-colors">
              <RiShieldCheckLine size={15} />
            </span>
            <span className="text-xs font-bold truncate">
              Verify ({data.pendingVerifyCount})
            </span>
          </button>

          <button
            onClick={() => router.push("/admin/add-college")}
            className="dash-pill flex items-center gap-3 rounded-[18px] bg-white border border-slate-200/75 text-[#181A1F] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(15,23,42,0.03)] hover:border-[#2667ff]/40 hover:shadow-[0_10px_24px_rgba(38,103,255,0.08)] transition-all text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0 group-hover:bg-[#2667ff] group-hover:text-white transition-colors">
              <RiGraduationCapLine size={15} />
            </span>
            <span className="text-xs font-bold truncate">Add College</span>
          </button>

          <button
            onClick={() => router.push("/admin/webinars")}
            className="dash-pill flex items-center gap-3 rounded-[18px] bg-white border border-slate-200/75 text-[#181A1F] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(15,23,42,0.03)] hover:border-[#2667ff]/40 hover:shadow-[0_10px_24px_rgba(38,103,255,0.08)] transition-all text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#181A1F] text-white flex items-center justify-center shrink-0 group-hover:bg-[#2667ff] transition-colors">
              <RiVideoLine size={15} />
            </span>
            <span className="text-xs font-bold truncate">
              Webinars ({data.webinarsCount})
            </span>
          </button>
        </section>

        {/* Recent Sessions Table — internally scrollable on desktop */}
        <section className="dash-card lg:flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden bg-white rounded-[26px] border border-slate-200/75 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold tracking-tight text-[#181A1F]">Recent Sessions</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF3FF] text-[#2667ff] text-[10px] font-bold">
                {data.sessions.length}
              </span>
            </div>
            <button
              onClick={() => router.push("/admin/sessions")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2667ff] hover:underline cursor-pointer"
            >
              Manage all <RiArrowRightLine size={13} />
            </button>
          </div>

          <div className="hidden sm:grid grid-cols-12 px-4 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 shrink-0">
            <span className="col-span-5">Student &amp; Mentor</span>
            <span className="col-span-3">Slot Date</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-2 text-right">Amount</span>
          </div>

          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-2">
            {data.sessions.length === 0 ? (
              <div className="bg-[#F7F8FB] rounded-2xl p-10 text-center text-sm text-slate-400">
                No sessions booked yet.
              </div>
            ) : (
              data.sessions.map((s, idx) => {
                const pill = STATUS_PILL[s.status] || {
                  dot: "bg-slate-400",
                  wrap: "bg-slate-100 text-slate-600",
                  label: s.status,
                };
                const d = new Date(s.slot);
                const dateStr = !isNaN(d.getTime())
                  ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                  : s.slot;
                const initials = (s.studentName || "ST")
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <div
                    key={s._id}
                    onClick={() => router.push("/admin/sessions")}
                    className="dash-session-row grid grid-cols-1 sm:grid-cols-12 items-center gap-3 bg-[#F7F8FB]/75 hover:bg-[#EEF3FF]/55 rounded-2xl px-4 py-3 border border-transparent hover:border-[#2667ff]/20 transition-all cursor-pointer"
                  >
                    <div className="sm:col-span-5 flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          idx % 2 === 0
                            ? "bg-[#2667ff] text-white"
                            : "bg-[#181A1F] text-white"
                        }`}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#181A1F] truncate">
                          {s.studentName || "Checkout hold"}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          with {s.mentorName || s.mentor?.name || "Mentor"}
                          {s.utrNumber ? ` · UTR ${s.utrNumber}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-3 text-xs font-semibold text-slate-500">
                      {dateStr}
                    </div>

                    <div className="sm:col-span-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${pill.wrap}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${pill.dot}`} />
                        {pill.label}
                      </span>
                    </div>

                    <div className="sm:col-span-2 sm:text-right text-[13px] font-extrabold text-[#181A1F] tabular-nums">
                      ₹{s.price}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* ════════ RIGHT 4 COLS: STATISTICS + MENTORS ════════ */}
      <aside className="dash-card lg:col-span-4 lg:h-full lg:min-h-0 flex flex-col bg-white rounded-[26px] border border-slate-200/75 p-5 sm:p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold tracking-tight text-[#181A1F]">Statistics</h2>
           
          </div>
          <span className="text-[11px] font-bold text-slate-500 bg-[#F4F5F8] px-3 py-1 rounded-full">
            All time
          </span>
        </div>

        {/* SVG Gradient Donut Ring */}
        <div className="relative flex items-center justify-center py-3 shrink-0">
          <svg width="168" height="168" viewBox="0 0 160 160" className="-rotate-90 drop-shadow-[0_6px_18px_rgba(38,103,255,0.16)]">
            <defs>
              <linearGradient id="dashBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#5B92FF" />
                <stop offset="55%" stopColor="#2667ff" />
                <stop offset="100%" stopColor="#1444C4" />
              </linearGradient>
            </defs>
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#EEF2F8"
              strokeWidth="17"
            />
            {pendingDash > 0 && (
              <circle
                ref={darkArcRef}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#181A1F"
                strokeWidth="17"
                strokeDasharray={`${pendingDash} ${circumference}`}
                strokeDashoffset={-activeDash}
                strokeLinecap="round"
              />
            )}
            <circle
              ref={blueArcRef}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="url(#dashBlueGrad)"
              strokeWidth="17"
              strokeDasharray={`${activeDash} ${circumference}`}
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-bold text-slate-400">Sessions</span>
            <span ref={sessionsNumRef} className="text-2xl font-extrabold tracking-tight text-[#181A1F] tabular-nums">
              {totalSessions}
            </span>
          </div>

          <div
            ref={revenueNumRef}
            className="absolute right-2 top-5 bg-[#181A1F] text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow-md tabular-nums"
          >
            ₹{data.paidRevenue.toLocaleString("en-IN")}
          </div>
        </div>

        {/* Donut Legend */}
        <div className="flex items-center justify-center gap-5 text-[11px] font-bold text-slate-600 shrink-0 pb-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2667ff]" />
            Confirmed ({activeCount})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#181A1F]" />
            Verifying ({pendingCount})
          </span>
        </div>

        {/* Mentors Activity List — internally scrollable */}
        <div className="pt-4 border-t border-slate-100 lg:flex-1 lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Active Mentors
            </p>
            <button
              onClick={() => router.push("/admin/mentors")}
              className="text-xs font-bold text-[#2667ff] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {data.mentors.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">No mentors added yet.</p>
          ) : (
            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-2">
              {data.mentors.map((m, i) => (
                <div
                  key={m._id}
                  onClick={() => router.push(`/admin/add-mentor?id=${encodeURIComponent(m._id)}`)}
                  className="dash-mentor-row flex items-center justify-between gap-3 rounded-2xl px-3 py-2 bg-[#F7F8FB]/75 hover:bg-[#EEF3FF]/70 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                        i % 2 === 0 ? "bg-[#2667ff]" : "bg-[#181A1F]"
                      }`}
                    >
                      <RiUserStarLine size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#181A1F] group-hover:text-[#2667ff] transition-colors truncate">
                        {m.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {m.college}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#181A1F] bg-white px-2.5 py-1 rounded-full border border-slate-200/70 shrink-0 tabular-nums">
                    ₹{m.price15}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
