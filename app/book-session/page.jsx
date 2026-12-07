"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, Video, Clock, GraduationCap, CheckCircle,
  Loader2, ExternalLink, User, Mail, Phone, Lock, ShieldCheck,
  CalendarPlus, Download, Copy, Check, CreditCard, AlertTriangle,
} from "lucide-react";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatCountdown(ms) {
  if (ms <= 0) return "00:00";
  const totalSec = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function BookingContent() {
  const router = useRouter();
  const params = useSearchParams();

  const mentorId = params.get("mentor");
  const duration = Number(params.get("duration") || 15);
  const slot = params.get("slot");
  const initialSessionId = params.get("sessionId") || "";
  const initialLockToken = params.get("lockToken") || "";
  const initialExpiresAt = params.get("expiresAt") || "";

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(Boolean(mentorId && slot));
  const [step, setStep] = useState("form"); // "form" | "checkout" | "verifying" | "done" | "expired"
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [lockToken, setLockToken] = useState(initialLockToken);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [remainingMs, setRemainingMs] = useState(6 * 60 * 1000);
  const [checkoutData, setCheckoutData] = useState(null);
  const [session, setSession] = useState(null);
  const [gcalUrl, setGcalUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Load mentor & ensure slot lock exists if user navigated directly
  useEffect(() => {
    if (!mentorId || !slot) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/mentors?id=${encodeURIComponent(mentorId)}`, { cache: "no-store" });
        const json = await res.json();
        if (!active) return;
        setMentor(json.data || null);

        if (!initialSessionId || !initialLockToken) {
          const lockRes = await fetch("/api/sessions/lock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mentorId, slot, duration }),
          });
          const lockJson = await lockRes.json();
          if (active && lockRes.ok && lockJson.success && lockJson.data) {
            setSessionId(lockJson.data.sessionId);
            setLockToken(lockJson.data.lockToken);
            setExpiresAt(lockJson.data.lockExpiresAt);
          } else if (active && !lockRes.ok) {
            setError(lockJson.message || "This slot is no longer available.");
          }
        } else {
          // Restore session state if page was refreshed during verification/after approval
          const stRes = await fetch(
            `/api/sessions/status?sessionId=${encodeURIComponent(initialSessionId)}&lockToken=${encodeURIComponent(initialLockToken)}`,
            { cache: "no-store" }
          );
          if (stRes.ok) {
            const stJson = await stRes.json();
            const existing = stJson.data?.session;
            if (active && existing) {
              setSession(existing);
              if (existing.status === "confirmed" || existing.status === "completed") {
                setGcalUrl(stJson.data?.googleCalendarUrl || "");
                setStep("done");
              } else if (existing.status === "pending_verification") {
                setStep("pending_verification");
              } else if (existing.status === "rejected") {
                setError(existing.rejectionReason || "Payment could not be verified.");
                setStep("rejected");
              }
            }
          }
        }
      } catch { /* ignore */ }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [mentorId, slot, duration, initialSessionId, initialLockToken]);

  // Countdown timer for slot lock (active only before UTR verification is submitted)
  useEffect(() => {
    if (!expiresAt || (step !== "form" && step !== "checkout")) return;
    const tick = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      setRemainingMs(diff);
      if (diff <= 0) {
        setStep("expired");
        if (sessionId && lockToken) {
          fetch("/api/sessions/release-lock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, lockToken }),
          }).catch(() => {});
        }
      }
    };
    const initTimeout = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(initTimeout);
      clearInterval(interval);
    };
  }, [expiresAt, step, sessionId, lockToken]);

  // Poll backend while waiting for Admin to verify UPI payment
  useEffect(() => {
    if (step !== "pending_verification" || !sessionId || !lockToken) return;
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch(
          `/api/sessions/status?sessionId=${encodeURIComponent(sessionId)}&lockToken=${encodeURIComponent(lockToken)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const json = await res.json();
        const s = json.data?.session;
        if (!active || !s) return;
        setSession(s);
        if (s.status === "confirmed" || s.status === "completed") {
          setGcalUrl(json.data?.googleCalendarUrl || "");
          setStep("done");
        } else if (s.status === "rejected") {
          setError(s.rejectionReason || "Payment could not be verified by admin.");
          setStep("rejected");
        }
      } catch { /* ignore */ }
    };
    const interval = setInterval(poll, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [step, sessionId, lockToken]);

  const handleManualStatusCheck = async () => {
    if (!sessionId || !lockToken) return;
    setCheckingStatus(true);
    try {
      const res = await fetch(
        `/api/sessions/status?sessionId=${encodeURIComponent(sessionId)}&lockToken=${encodeURIComponent(lockToken)}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      const s = json.data?.session;
      if (s) {
        setSession(s);
        if (s.status === "confirmed" || s.status === "completed") {
          setGcalUrl(json.data?.googleCalendarUrl || "");
          setStep("done");
        } else if (s.status === "rejected") {
          setError(s.rejectionReason || "Payment could not be verified by admin.");
          setStep("rejected");
        }
      }
    } catch { /* ignore */ }
    setCheckingStatus(false);
  };

  const handleReleaseAndBack = async () => {
    if (sessionId && lockToken) {
      await fetch("/api/sessions/release-lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, lockToken }),
      }).catch(() => {});
    }
    router.push(mentorId ? `/mentors/${encodeURIComponent(mentorId)}` : "/mentors");
  };

  const handleProceedToPayment = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      return setError("Full name and email are required for your Meet invite.");
    }
    if (!slot) return setError("No slot selected.");
    setError("");
    setStep("verifying");

    try {
      const res = await fetch("/api/sessions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          lockToken,
          mentorId,
          slot,
          duration,
          studentName: form.name.trim(),
          studentEmail: form.email.trim(),
          studentPhone: form.phone.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Checkout failed. Please try again.");
        setStep("form");
        return;
      }

      const data = json.data;
      setSessionId(data.sessionId);
      setLockToken(data.lockToken);
      setExpiresAt(data.lockExpiresAt);
      setCheckoutData(data);

      if (data.mode === "razorpay") {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          setError("Could not load Razorpay checkout. Please check your connection.");
          setStep("form");
          return;
        }
        setStep("checkout");
        openRazorpayModal(data);
      } else {
        setStep("checkout");
      }
    } catch (err) {
      setError("Network error: " + err.message);
      setStep("form");
    }
  };

  const openRazorpayModal = (data) => {
    const rzp = new window.Razorpay({
      key: data.keyId,
      amount: data.amount,
      currency: data.currency || "INR",
      name: "FinaleBeacon Mentors",
      description: `1:1 Session (${duration} min) with ${mentor?.name || "Mentor"}`,
      order_id: data.orderId,
      prefill: {
        name: form.name,
        email: form.email,
        contact: form.phone,
      },
      theme: { color: "#2667ff" },
      handler: async (response) => {
        await verifyAndConfirm({
          sessionId: data.sessionId,
          lockToken: data.lockToken,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: () => {
          setError("Payment window closed. Your slot is still held until the timer runs out.");
        },
      },
    });
    rzp.open();
  };

  const price = mentor ? (duration === 15 ? mentor.price15 : mentor.price30) : 0;

  const verifyAndConfirm = async (payload) => {
    setStep("verifying");
    setError("");
    try {
      const res = await fetch("/api/sessions/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Payment verification failed.");
        if (payload.simulateFailure) {
          setStep("expired");
        } else {
          setStep("checkout");
        }
        return;
      }
      const nextSession = json.data?.session || json.data;
      setSession(nextSession);
      if (json.data?.pendingVerification || nextSession?.status === "pending_verification") {
        setStep("pending_verification");
      } else {
        setGcalUrl(json.data?.googleCalendarUrl || "");
        setStep("done");
      }
    } catch (err) {
      setError("Verification error: " + err.message);
      setStep("checkout");
    }
  };

  const copyMeetLink = async () => {
    if (!session?.meetLink) return;
    await navigator.clipboard.writeText(session.meetLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFDFD]">
        <Loader2 className="animate-spin text-[#2667ff]" size={32} />
      </div>
    );
  }

  if (!mentorId || !slot) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FDFDFD]">
        <p className="text-zinc-500 font-bold">Invalid booking link. Please go back and select a slot.</p>
        <button
          onClick={() => router.push("/mentors")}
          className="flex items-center gap-2 bg-[#2667ff] text-white px-5 py-3 rounded-2xl font-black text-sm"
        >
          <ArrowLeft size={14} /> Back to Mentors
        </button>
      </div>
    );
  }

  // ── REJECTED PAYMENT ────────────────────────────────────────────────────────
  if (step === "rejected") {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={28} className="text-rose-500" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900 mb-2">Payment Not Verified</h1>
          <p className="text-sm text-zinc-500 mb-6">
            {error || "We could not verify your UPI payment against the submitted UTR reference, so this slot has been released."}
          </p>
          <button
            onClick={() => router.push(`/mentors/${encodeURIComponent(mentorId)}`)}
            className="w-full py-3.5 rounded-2xl bg-[#2667ff] text-white font-black text-sm hover:bg-[#1a4fd8] transition-colors"
          >
            Choose a Slot &amp; Retry
          </button>
        </div>
      </div>
    );
  }

  // ── PENDING ADMIN VERIFICATION ──────────────────────────────────────────────
  if (step === "pending_verification" && session) {
    const slotDate = new Date(session.slot);
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6 pt-24 pb-20">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-amber-400/10 blur-[130px] rounded-full" />
          <div className="absolute bottom-[5%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
        </div>

        <div className="relative z-10 bg-white rounded-[2.5rem] border border-zinc-100 shadow-2xl p-8 md:p-10 max-w-lg w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-5">
            <Clock size={32} className="text-amber-500" />
          </div>

          <span className="inline-block text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 mb-3">
            Awaiting Admin Verification
          </span>

          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mb-2">
            Payment Submitted!
          </h1>
          <p className="text-zinc-500 text-sm font-medium mb-6">
            Your slot with <span className="font-black text-zinc-800">{session.mentorName}</span> is reserved while our team verifies your UPI transaction.
          </p>

          <div className="bg-zinc-50 rounded-2xl p-5 text-left space-y-3 mb-6">
            <Row icon={<Clock size={14} />} label="Date & Time">
              {!isNaN(slotDate.getTime())
                ? slotDate.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })
                : session.slot}
            </Row>
            <Row icon={<GraduationCap size={14} />} label="Session">
              {session.duration} min · ₹{session.price} (Verifying)
            </Row>
            <Row icon={<CreditCard size={14} />} label="UTR Ref">
              <span className="font-mono text-xs">{session.utrNumber || session.paymentId}</span>
            </Row>
            {session.upiId && (
              <Row icon={<User size={14} />} label="Paid To">
                {session.upiId}
              </Row>
            )}
          </div>

          <div className="bg-blue-50/70 border border-blue-100 rounded-2xl px-4 py-3 text-left text-xs text-zinc-600 mb-5">
            Your <strong>Google Meet link</strong> will unlock right here automatically (and be emailed to <strong>{session.studentEmail}</strong>) as soon as the payment is verified.
          </div>

          <button
            type="button"
            onClick={handleManualStatusCheck}
            disabled={checkingStatus}
            className="w-full py-3.5 rounded-2xl bg-zinc-900 text-white font-black text-sm hover:bg-[#2667ff] transition-colors flex items-center justify-center gap-2 mb-4"
          >
            {checkingStatus ? (
              <><Loader2 size={15} className="animate-spin" /> Checking Status…</>
            ) : (
              "Check Verification Status"
            )}
          </button>

          <button
            onClick={() => router.push("/mentors")}
            className="text-xs font-black uppercase tracking-widest text-zinc-400 hover:text-[#2667ff] transition-colors"
          >
            ← Back to Mentors
          </button>
        </div>
      </div>
    );
  }

  // ── EXPIRED / FAILED LOCK ───────────────────────────────────────────────────
  if (step === "expired") {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={28} className="text-amber-500" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900 mb-2">Slot Hold Released</h1>
          <p className="text-sm text-zinc-500 mb-6">
            {error || "Your 6-minute checkout hold expired or payment was cancelled, so this slot is now open for other students again."}
          </p>
          <button
            onClick={() => router.push(`/mentors/${encodeURIComponent(mentorId)}`)}
            className="w-full py-3.5 rounded-2xl bg-[#2667ff] text-white font-black text-sm hover:bg-[#1a4fd8] transition-colors"
          >
            Choose Another Slot
          </button>
        </div>
      </div>
    );
  }

  // ── SUCCESS CONFIRMATION ────────────────────────────────────────────────────
  if (step === "done" && session) {
    const slotDate = new Date(session.slot);
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6 pt-24 pb-20">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
          <div className="absolute bottom-[5%] right-[-10%] w-[450px] h-[450px] bg-emerald-400/10 blur-[110px] rounded-full" />
        </div>

        <div className="relative z-10 bg-white rounded-[2.5rem] border border-zinc-100 shadow-2xl p-8 md:p-10 max-w-lg w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={32} className="text-emerald-500" />
          </div>

          <h1 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">Session Booked!</h1>
          <p className="text-zinc-500 text-sm font-medium mb-6">
            Your 1:1 session with <span className="font-black text-zinc-800">{session.mentorName}</span> is confirmed.
          </p>

          <div className="bg-zinc-50 rounded-2xl p-5 text-left space-y-3 mb-6">
            <Row icon={<Clock size={14} />} label="Date & Time">
              {!isNaN(slotDate.getTime())
                ? slotDate.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })
                : session.slot}
            </Row>
            <Row icon={<GraduationCap size={14} />} label="Session">
              {session.duration} min · ₹{session.price} ({session.paymentStatus === "paid" ? "Paid" : "Confirmed"})
            </Row>
            <Row icon={<User size={14} />} label="Student">
              {session.studentName} ({session.studentEmail})
            </Row>
            {session.paymentId && (
              <Row icon={<CreditCard size={14} />} label="Receipt">
                <span className="font-mono text-xs">{session.paymentId}</span>
              </Row>
            )}
          </div>

          {/* Primary Meet CTA + Copy */}
          <div className="flex gap-2 mb-3">
            <a
              href={session.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#2667ff] text-white font-black text-sm hover:bg-[#1a4fd8] transition-colors"
            >
              <Video size={16} /> Join Google Meet
              <ExternalLink size={13} />
            </a>
            <button
              onClick={copyMeetLink}
              className="px-4 rounded-2xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 flex items-center gap-1.5 text-xs font-black"
              title="Copy Meet Link"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          {/* Calendar Invites (.ics & Google Calendar) */}
          <div className="grid grid-cols-2 gap-2.5 mb-5">
            {gcalUrl && (
              <a
                href={gcalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-black hover:bg-zinc-800 transition-colors"
              >
                <CalendarPlus size={13} /> Google Calendar
              </a>
            )}
            <a
              href={`/api/sessions/ics?id=${encodeURIComponent(session._id)}`}
              download={`mentorship-${session._id}.ics`}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 text-xs font-black hover:bg-zinc-50 transition-colors"
            >
              <Download size={13} /> Download .ics
            </a>
          </div>

          <div className="bg-blue-50/70 border border-blue-100 rounded-2xl px-4 py-3 text-left text-[11px] text-zinc-600 space-y-1 mb-5">
            <p className="font-bold text-zinc-800">
              {session.emailNotifications?.studentSent
                ? "Confirmation email & calendar invite sent to your inbox."
                : "Download the .ics invite above for automatic 1-hour & 10-minute calendar reminders."}
            </p>
            <p className="text-zinc-500">
              Policy: Free reschedule or 100% refund up to 6 hrs before start. Automatic full refund if mentor doesn&apos;t join within 10 mins.
            </p>
          </div>

          <button
            onClick={() => router.push("/mentors")}
            className="text-xs font-black uppercase tracking-widest text-zinc-400 hover:text-[#2667ff] transition-colors"
          >
            ← Back to Mentors
          </button>
        </div>
      </div>
    );
  }

  // ── FORM / CHECKOUT ─────────────────────────────────────────────────────────
  const slotDate = slot ? new Date(slot) : null;
  const slotLabel = slotDate && !isNaN(slotDate.getTime())
    ? slotDate.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : slot;

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24 overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-[5%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
      </div>

      <div className="max-w-[540px] mx-auto px-6 pt-24 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleReleaseAndBack}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-[#2667ff] transition-colors group"
          >
            <div className="w-7 h-7 rounded-xl bg-zinc-100 flex items-center justify-center group-hover:bg-[#2667ff]/10">
              <ArrowLeft size={13} />
            </div>
            Release Hold & Go Back
          </button>

          {/* Soft lock countdown badge */}
          {expiresAt && (
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-black px-3 py-1.5 rounded-full">
              <Lock size={11} />
              Held for {formatCountdown(remainingMs)}
            </div>
          )}
        </div>

        {/* Session summary */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-lg p-6 mb-5">
          <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-3">Session Summary</h2>
          <div className="space-y-2.5">
            {mentor && (
              <Row icon={<GraduationCap size={14} />} label="Mentor">
                {mentor.name} · {mentor.college}
              </Row>
            )}
            <Row icon={<Clock size={14} />} label="Slot">{slotLabel}</Row>
            <Row icon={<Video size={14} />} label="Format">{duration} min 1:1 Google Meet</Row>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center justify-between">
            <span className="text-sm font-black text-zinc-900">Total Payable</span>
            <span className="text-2xl font-black text-zinc-900">₹{price}</span>
          </div>
        </div>

        {step === "checkout" && checkoutData ? (
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-lg p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight text-zinc-900">Complete Payment</h2>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-50 text-[#2667ff]">
                {checkoutData.mode === "upi"
                  ? "Direct Mentor UPI"
                  : checkoutData.mode === "razorpay"
                  ? "Razorpay Secure"
                  : "Test Checkout"}
              </span>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-4 py-3 rounded-2xl">
                {error}
              </div>
            )}

            <div className="bg-zinc-50 rounded-2xl p-4 text-xs text-zinc-600 space-y-1">
              <p><span className="font-bold text-zinc-800">Student:</span> {form.name} ({form.email})</p>
              <p><span className="font-bold text-zinc-800">Reference:</span> <span className="font-mono">{checkoutData.orderId}</span></p>
            </div>

            {checkoutData.mode === "upi" ? (
              <div className="space-y-4">
                <div className="rounded-2xl border-2 border-[#2667ff]/20 bg-[#2667ff]/5 p-5 text-center space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#2667ff]">
                    Pay ₹{price} to {checkoutData.payeeName || mentor?.name}
                  </p>

                  {/* Scannable UPI QR */}
                  <div className="bg-white p-3 rounded-2xl inline-block shadow-sm border border-zinc-100">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(checkoutData.upiLink)}`}
                      alt="Scan UPI QR Code to Pay"
                      className="w-40 h-40 object-contain mx-auto"
                    />
                  </div>

                  {/* Copyable Mentor UPI ID */}
                  <div className="flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5">
                    <div className="text-left">
                      <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Mentor UPI ID</p>
                      <p className="text-sm font-black text-zinc-900 select-all">{checkoutData.upiId}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(checkoutData.upiId).catch(() => {});
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2000);
                      }}
                      className="flex items-center gap-1 text-xs font-black text-[#2667ff] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      {copiedUpi ? <Check size={12} /> : <Copy size={12} />}
                      {copiedUpi ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <a
                    href={checkoutData.upiLink}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-800 text-xs font-black hover:border-[#2667ff]/40 hover:text-[#2667ff] transition-colors"
                  >
                    <ExternalLink size={12} /> Open in GPay / PhonePe / Paytm
                  </a>
                </div>

                {/* UTR / Transaction Ref Verification */}
                <label className="block">
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1.5 block">
                    Enter UPI Transaction / UTR Reference ID *
                  </span>
                  <input
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. 431298765432"
                    className="w-full border border-zinc-200 rounded-2xl px-4 py-3 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#2667ff]/20"
                  />
                  <span className="text-[11px] text-zinc-400 mt-1 block">
                    After paying ₹{price} to <span className="font-bold text-zinc-600">{checkoutData.upiId}</span>, paste the 12-digit UTR / Ref No. from your UPI app to book instantly.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    verifyAndConfirm({
                      sessionId: checkoutData.sessionId,
                      lockToken: checkoutData.lockToken,
                      utrNumber,
                    })
                  }
                  className="w-full py-4 rounded-2xl bg-zinc-900 text-white font-black text-sm hover:bg-[#2667ff] transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <CheckCircle size={16} /> Submit UTR &amp; Request Booking Confirmation
                </button>

                <button
                  type="button"
                  onClick={handleReleaseAndBack}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-rose-500 transition-colors"
                >
                  Cancel &amp; Release Slot Hold
                </button>
              </div>
            ) : checkoutData.mode === "razorpay" ? (
              <button
                onClick={() => openRazorpayModal(checkoutData)}
                className="w-full py-4 rounded-2xl bg-[#2667ff] text-white font-black text-sm hover:bg-[#1a4fd8] transition-colors flex items-center justify-center gap-2"
              >
                <CreditCard size={16} /> Pay ₹{price} via UPI / Card / Wallet
              </button>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-zinc-500">
                  No UPI ID configured on this mentor yet — you can test booking confirmation below or add a UPI ID to this mentor in Admin.
                </p>
                <button
                  onClick={() =>
                    verifyAndConfirm({
                      sessionId: checkoutData.sessionId,
                      lockToken: checkoutData.lockToken,
                    })
                  }
                  className="w-full py-4 rounded-2xl bg-zinc-900 text-white font-black text-sm hover:bg-[#2667ff] transition-colors flex items-center justify-center gap-2"
                >
                  <CreditCard size={16} /> Confirm ₹{price} &amp; Generate Meet Link
                </button>
                <button
                  onClick={() =>
                    verifyAndConfirm({
                      sessionId: checkoutData.sessionId,
                      lockToken: checkoutData.lockToken,
                      simulateFailure: true,
                    })
                  }
                  className="w-full py-3 rounded-2xl border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50 transition-colors"
                >
                  Cancel Payment (Release Slot Lock)
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleProceedToPayment} className="bg-white rounded-3xl border border-zinc-100 shadow-lg p-7 space-y-5">
            <h2 className="text-xl font-black tracking-tight text-zinc-900">Your Details</h2>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold px-4 py-3 rounded-2xl">
                {error}
              </div>
            )}

            <label className="block">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1.5 flex items-center gap-1.5">
                <User size={11} /> Full Name *
              </span>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
                placeholder="Rahul Sharma"
                className="w-full border border-zinc-200 rounded-2xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#2667ff]/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1.5 flex items-center gap-1.5">
                <Mail size={11} /> Email (for Meet Link & Calendar Invite) *
              </span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                required
                placeholder="rahul@example.com"
                className="w-full border border-zinc-200 rounded-2xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#2667ff]/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1.5 flex items-center gap-1.5">
                <Phone size={11} /> Phone (for session reminders)
              </span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full border border-zinc-200 rounded-2xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#2667ff]/20"
              />
            </label>

            {/* Policy box */}
            <div className="flex items-start gap-2.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl px-4 py-3">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-zinc-600 leading-relaxed">
                <span className="font-black text-zinc-800">Booking Guarantee:</span> Free reschedule or 100% refund up to 6 hours before start. Full automatic refund if the mentor doesn&apos;t join within 10 mins.
              </p>
            </div>

            <button
              type="submit"
              disabled={step === "verifying"}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-base transition-all mt-2 ${
                step === "verifying"
                  ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                  : "bg-zinc-900 text-white hover:bg-[#2667ff] shadow-lg active:scale-95"
              }`}
            >
              {step === "verifying" ? (
                <><Loader2 size={16} className="animate-spin" /> Processing…</>
              ) : (
                <>Proceed to Pay · ₹{price}</>
              )}
            </button>

            <p className="text-center text-xs text-zinc-400 font-medium">
              Google Meet link + calendar invite unlocks immediately after payment verification.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Row({ icon, label, children }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="text-[#2667ff] mt-0.5 shrink-0">{icon}</span>
      <span className="text-xs font-black uppercase tracking-widest text-zinc-400 w-20 shrink-0 mt-0.5">{label}</span>
      <span className="text-sm font-bold text-zinc-700 leading-snug">{children}</span>
    </div>
  );
}

export default function BookSessionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin text-[#2667ff]" size={32} />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
