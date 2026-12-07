"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BadgeCheck, MapPin, Lightbulb,
  GraduationCap, CalendarDays, Clock, Video, ChevronLeft, ChevronRight,
  Lock, Loader2, ShieldCheck,
} from "lucide-react";
import { fetchMentorById, initials } from "../../../lib/mentorsData";

const BOOK_ROUTE = "/book-session";

// ─── Date/time picker helpers ─────────────────────────────────────────────────
const HOURS = Array.from({ length: 13 }, (_, i) => i + 9); // 9 AM – 9 PM

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isoOf(date: Date, hour: number) {
  const d = new Date(date);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function next14() {
  const days: Date[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = 1; i <= 14; i++) days.push(addDays(base, i));
  return days;
}

function groupSlots(slots: string[] = []) {
  const map = new Map<string, { date: Date; items: { iso: string; d: Date }[] }>();
  slots.forEach((s) => {
    const d = new Date(s);
    if (isNaN(d.getTime())) return;
    const key = d.toDateString();
    if (!map.has(key)) map.set(key, { date: d, items: [] });
    map.get(key)!.items.push({ iso: s, d });
  });
  return Array.from(map.values()).sort((a, b) => +a.date - +b.date);
}

function Avatar({ name, photo, size = "w-16 h-16", text = "text-xl" }: any) {
  return (
    <div className={`${size} rounded-full bg-white p-1 shadow-lg shrink-0`}>
      {photo ? (
        <img src={photo} alt={name} className="w-full h-full rounded-full object-cover" />
      ) : (
        <div className={`w-full h-full rounded-full bg-zinc-100 flex items-center justify-center font-black text-zinc-400 ${text}`}>
          {initials(name)}
        </div>
      )}
    </div>
  );
}

function Tag({ children }: any) {
  return (
    <span className="bg-zinc-50 border border-zinc-200 text-zinc-700 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full">
      {children}
    </span>
  );
}

export default function MentorDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [mentor, setMentor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState(15);
  const [slot, setSlot] = useState<string | null>(null);
  const [locking, setLocking] = useState(false);
  const [lockError, setLockError] = useState("");

  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [lockedSlots, setLockedSlots] = useState<{ slot: string; expiresAt: string }[]>([]);

  const days14 = useMemo(() => next14(), []);
  const [calPage, setCalPage] = useState(0);
  const [pickedDay, setPickedDay] = useState<Date | null>(days14[0]);
  const [pickedHour, setPickedHour] = useState<number | null>(null);

  const refreshAvailability = useCallback(async (mentorId: string) => {
    try {
      const res = await fetch(`/api/sessions/availability?mentorId=${encodeURIComponent(mentorId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setBookedSlots(json.data.bookedSlots || []);
          setLockedSlots(json.data.lockedSlots || []);
        }
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const m = await fetchMentorById(id as string);
        if (!active) return;
        setMentor(m);
        if (m) {
          setBookedSlots(m.bookedSlots || []);
          setLockedSlots(m.lockedSlots || []);
        }
      } catch (e) {
        console.error("Failed to load mentor", e);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  // Normalize timestamps so matching works across timezone formats
  const unavailableSet = useMemo(() => {
    const bookedMs = new Set(bookedSlots.map((s) => new Date(s).getTime()).filter((t) => !isNaN(t)));
    const lockedMs = new Set(lockedSlots.map((l) => new Date(l.slot).getTime()).filter((t) => !isNaN(t)));
    return { bookedMs, lockedMs };
  }, [bookedSlots, lockedSlots]);

  const getSlotState = (iso: string) => {
    const ms = new Date(iso).getTime();
    if (unavailableSet.bookedMs.has(ms)) return "booked";
    if (unavailableSet.lockedMs.has(ms)) return "locked";
    return "open";
  };

  const adminDays = useMemo(() => groupSlots(mentor?.slots), [mentor]);
  const hasAdminSlots = adminDays.length > 0;
  const price = mentor ? (duration === 15 ? mentor.price15 : mentor.price30) : 0;

  const effectiveSlot = hasAdminSlots
    ? slot
    : pickedDay && pickedHour !== null
      ? isoOf(pickedDay, pickedHour)
      : null;

  const handleBook = async () => {
    if (!mentor || !effectiveSlot || locking) return;
    setLockError("");
    setLocking(true);

    try {
      const existingToken = typeof window !== "undefined"
        ? sessionStorage.getItem(`lock_${mentor.id}_${effectiveSlot}`) || ""
        : "";

      const res = await fetch("/api/sessions/lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: mentor.id,
          slot: effectiveSlot,
          duration,
          lockToken: existingToken,
        }),
      });
      const json = await res.json();

      if (res.ok && json.success && json.data) {
        const { sessionId, lockToken, lockExpiresAt } = json.data;
        if (typeof window !== "undefined") {
          sessionStorage.setItem(`lock_${mentor.id}_${effectiveSlot}`, lockToken);
        }
        const qs = new URLSearchParams({
          mentor: mentor.id,
          duration: String(duration),
          slot: effectiveSlot,
          sessionId,
          lockToken,
          expiresAt: lockExpiresAt,
        });
        router.push(`${BOOK_ROUTE}?${qs.toString()}`);
        return;
      }

      // Handle slot conflict or backend unavailable fallback
      if (res.status === 409) {
        setLockError(json.message || "Slot was just taken. Please pick another time.");
        await refreshAvailability(mentor.id);
        setSlot(null);
        setPickedHour(null);
      } else {
        setLockError(json.message || "Could not reserve slot. Please try again.");
      }
    } catch (err: any) {
      setLockError("Network error while locking slot. Please try again.");
    } finally {
      setLocking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFDFD]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#2667ff]/10 flex items-center justify-center animate-pulse">
            <GraduationCap size={20} className="text-[#2667ff]" />
          </div>
          <p className="text-zinc-400 text-xs font-black uppercase tracking-widest">Loading…</p>
        </div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FDFDFD]">
        <p className="text-6xl font-black text-zinc-100 italic uppercase">404</p>
        <p className="text-zinc-500 font-bold">Mentor not found</p>
        <button
          onClick={() => router.push("/mentors")}
          className="mt-2 flex items-center gap-2 bg-[#2667ff] text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest"
        >
          <ArrowLeft size={13} /> Back to Mentors
        </button>
      </div>
    );
  }

  const visibleDays = days14.slice(calPage * 7, calPage * 7 + 7);

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 pb-24 overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[400px] h-[400px] bg-[#2667ff]/8 blur-[120px] rounded-full" />
        <div className="absolute bottom-[5%] right-[-10%] w-[350px] h-[350px] bg-[#2667ff]/8 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-[1100px] mx-auto px-5 lg:px-10 pt-24 relative z-10">
        <button
          onClick={() => router.push("/mentors")}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-[#2667ff] transition-colors mb-6 group"
        >
          <div className="w-6 h-6 rounded-lg bg-zinc-100 flex items-center justify-center group-hover:bg-[#2667ff]/10 transition-colors">
            <ArrowLeft size={12} />
          </div>
          Back to mentors
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ══════ LEFT ══════ */}
          <div className="lg:col-span-7 space-y-5">
            <section className="bg-white rounded-3xl shadow-md border border-zinc-100 overflow-hidden">
              <div className="relative h-28">
                {mentor.cover ? (
                  <img src={mentor.cover} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${mentor.tone}`}>
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{ backgroundImage: "radial-gradient(#fff 0.5px,transparent 0.5px)", backgroundSize: "16px 16px" }}
                    />
                  </div>
                )}
                <span className="absolute top-3 right-3 bg-white/95 text-zinc-600 text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full shadow-sm">
                  Verified Mentor
                </span>
              </div>

              <div className="relative px-6 pb-6">
                <div className="flex items-end justify-between -mt-8 mb-4">
                  <Avatar name={mentor.name} photo={mentor.photo} size="w-16 h-16" text="text-lg" />
                  {mentor.logo ? (
                    <div className="w-12 h-12 rounded-2xl bg-white shadow border border-zinc-100 flex items-center justify-center overflow-hidden">
                      <img src={mentor.logo} alt={mentor.college} className="w-3/4 h-3/4 object-contain" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[#2667ff]/10 flex items-center justify-center">
                      <span className="text-xs font-black text-[#2667ff]">{initials(mentor.college)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h1 className="text-2xl font-black tracking-tight text-zinc-900">{mentor.name}</h1>
                  <BadgeCheck size={20} className="text-[#2667ff]" />
                </div>

                {mentor.languages?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {mentor.languages.map((l: string) => (
                      <Tag key={l}>{l}</Tag>
                    ))}
                  </div>
                )}

                <p className="font-black text-zinc-800 text-sm">{mentor.college}</p>
                <p className="flex items-center gap-1 text-zinc-500 text-xs font-medium mt-0.5">
                  <MapPin size={11} className="text-zinc-400" /> {mentor.campus}
                </p>

                {mentor.year && (
                  <span className="inline-block mt-3 bg-[#2667ff]/10 border border-[#2667ff]/20 text-[#2667ff] text-xs font-black px-3.5 py-1.5 rounded-xl">
                    {mentor.year}
                  </span>
                )}

                {mentor.expertise?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {mentor.expertise.map((e: string) => (
                      <span key={e} className="bg-zinc-50 border border-zinc-200 text-zinc-700 text-[10px] font-bold px-3 py-1.5 rounded-full">
                        {e}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="bg-white rounded-3xl shadow-md border border-zinc-100 p-6">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#2667ff] mb-3">About</p>
              <p className="text-zinc-600 leading-relaxed text-sm">{mentor.about}</p>

              {mentor.quote && (
                <div className="flex items-start gap-3 bg-zinc-50 border border-zinc-100 rounded-2xl px-4 py-4 mt-5">
                  <Lightbulb size={16} className="text-[#2667ff] shrink-0 mt-0.5" />
                  <p className="text-zinc-700 text-sm font-medium italic">&ldquo;{mentor.quote}&rdquo;</p>
                </div>
              )}
            </section>

            <section className="bg-white rounded-3xl shadow-md border border-zinc-100 p-6">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#2667ff] mb-5">How Booking Works</p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { n: 1, title: "Pick & Lock Slot", text: "Select 15 or 30 min. Your slot is softly held for 6 mins during checkout." },
                  { n: 2, title: "Pay Securely", text: "Pay via UPI, cards, or wallets. Slot only confirms after verification." },
                  { n: 3, title: "Instant Meet Link", text: "Auto-generated Google Meet link + email & calendar invite sent immediately." },
                ].map((s) => (
                  <div key={s.n} className="text-center">
                    <div className="w-9 h-9 rounded-full bg-[#2667ff] text-white flex items-center justify-center text-sm font-black shadow shadow-blue-200 mx-auto mb-3">
                      {s.n}
                    </div>
                    <h3 className="text-xs font-black text-zinc-900 mb-1">{s.title}</h3>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">{s.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ══════ RIGHT: booking sidebar ══════ */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl shadow-lg border border-zinc-100 p-6">
              <h2 className="text-lg font-black tracking-tight text-zinc-900 mb-5">Book a Session</h2>

              {/* Duration picker */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { min: 15, price: mentor.price15 },
                  { min: 30, price: mentor.price30 },
                ].map((d) => {
                  const active = duration === d.min;
                  return (
                    <button
                      key={d.min}
                      onClick={() => setDuration(d.min)}
                      className={`rounded-2xl border-2 py-3.5 px-3 text-center transition-all active:scale-95 ${
                        active
                          ? "border-[#2667ff] bg-[#2667ff]/5 shadow shadow-blue-100"
                          : "border-zinc-100 bg-white hover:border-[#2667ff]/30"
                      }`}
                    >
                      <p className={`text-[9px] font-black uppercase tracking-[0.2em] ${active ? "text-[#2667ff]" : "text-zinc-400"}`}>
                        {d.min} Min
                      </p>
                      <p className="text-xl font-black tracking-tight text-zinc-900 mt-1">Rs. {d.price}</p>
                    </button>
                  );
                })}
              </div>

              {/* Slot selector */}
              {hasAdminSlots ? (
                <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                  {adminDays.map(({ date, items }) => (
                    <div key={date.toDateString()}>
                      <p className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">
                        <CalendarDays size={10} />
                        {date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map(({ iso, d }) => {
                          const state = getSlotState(iso);
                          const disabled = state !== "open";
                          const active = slot === iso && !disabled;
                          return (
                            <button
                              key={iso}
                              disabled={disabled}
                              onClick={() => { setSlot(iso); setLockError(""); }}
                              title={state === "booked" ? "Already booked" : state === "locked" ? "Temporarily held in checkout" : "Available"}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                                disabled
                                  ? "bg-zinc-100 text-zinc-400 border-zinc-200 line-through cursor-not-allowed"
                                  : active
                                  ? "bg-[#2667ff] text-white border-transparent shadow shadow-blue-100"
                                  : "bg-white text-zinc-700 border-zinc-200 hover:border-[#2667ff]/40 hover:text-[#2667ff] active:scale-95"
                              }`}
                            >
                              {d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}
                              {state === "locked" && " (Held)"}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-3 flex items-center gap-1.5">
                    <CalendarDays size={10} /> Pick a Date
                  </p>

                  <div className="flex items-center gap-1 mb-3">
                    <button
                      onClick={() => setCalPage((p) => Math.max(0, p - 1))}
                      disabled={calPage === 0}
                      className="w-6 h-6 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-400 disabled:opacity-30 hover:bg-zinc-50 transition-colors"
                    >
                      <ChevronLeft size={12} />
                    </button>

                    <div className="flex flex-1 gap-1 overflow-hidden">
                      {visibleDays.map((d) => {
                        const isSelected = pickedDay && sameDay(d, pickedDay);
                        return (
                          <button
                            key={d.toDateString()}
                            onClick={() => { setPickedDay(d); setPickedHour(null); setLockError(""); }}
                            className={`flex-1 flex flex-col items-center py-2 rounded-xl border text-center transition-all ${
                              isSelected
                                ? "bg-[#2667ff] border-transparent text-white"
                                : "border-zinc-100 bg-zinc-50 hover:border-[#2667ff]/30 hover:bg-white"
                            }`}
                          >
                            <span className={`text-[8px] font-black uppercase ${isSelected ? "text-white/70" : "text-zinc-400"}`}>
                              {d.toLocaleDateString("en-IN", { weekday: "short" })}
                            </span>
                            <span className={`text-sm font-black mt-0.5 ${isSelected ? "text-white" : "text-zinc-800"}`}>
                              {d.getDate()}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setCalPage((p) => Math.min(1, p + 1))}
                      disabled={calPage === 1}
                      className="w-6 h-6 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-400 disabled:opacity-30 hover:bg-zinc-50 transition-colors"
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  {pickedDay ? (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2 flex items-center gap-1.5">
                        <Clock size={10} /> Pick a Time
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {HOURS.map((h) => {
                          const candidateIso = isoOf(pickedDay, h);
                          const state = getSlotState(candidateIso);
                          const disabled = state !== "open";
                          const active = pickedHour === h && !disabled;
                          const label = `${h <= 12 ? h : h - 12}:00 ${h < 12 ? "AM" : "PM"}`;
                          return (
                            <button
                              key={h}
                              disabled={disabled}
                              onClick={() => { setPickedHour(h); setLockError(""); }}
                              title={state === "booked" ? "Already booked" : state === "locked" ? "Held by another student" : "Available"}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition-all ${
                                disabled
                                  ? "bg-zinc-100 text-zinc-400 border-zinc-200 line-through cursor-not-allowed"
                                  : active
                                  ? "bg-[#2667ff] text-white border-transparent shadow shadow-blue-100"
                                  : "bg-white text-zinc-700 border-zinc-200 hover:border-[#2667ff]/40 hover:text-[#2667ff] active:scale-95"
                              }`}
                            >
                              {label}
                              {state === "locked" && " · Held"}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-400 font-medium text-center py-3">
                      Select a date to see available slots
                    </p>
                  )}
                </div>
              )}

              {lockError && (
                <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5 rounded-2xl">
                  {lockError}
                </div>
              )}

              {effectiveSlot && (
                <div className="flex items-center gap-2 bg-[#2667ff]/5 border border-[#2667ff]/20 rounded-2xl px-4 py-2.5 mt-4">
                  <Video size={13} className="text-[#2667ff] shrink-0" />
                  <p className="text-xs font-black text-[#2667ff]">
                    {new Date(effectiveSlot).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    {" · "}{duration} min · Rs. {price}
                  </p>
                </div>
              )}

              <button
                onClick={handleBook}
                disabled={!effectiveSlot || locking}
                className={`w-full mt-4 flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black transition-all ${
                  effectiveSlot && !locking
                    ? "bg-zinc-900 text-white hover:bg-[#2667ff] shadow-md active:scale-95"
                    : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                }`}
              >
                {locking ? (
                  <><Loader2 size={14} className="animate-spin" /> Holding Slot…</>
                ) : effectiveSlot ? (
                  <>Continue to Checkout · Rs. {price} <ArrowRight size={14} /></>
                ) : (
                  "Pick a date & time"
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-400 font-medium mt-3">
                <Lock size={10} />
                <span>6-minute soft slot hold during checkout</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-emerald-600 font-bold mt-1">
                <ShieldCheck size={11} />
                <span>Free reschedule / 100% refund up to 6 hrs before</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
