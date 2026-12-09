"use client";
import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import {
  RiVideoLine,
  RiLoader4Line,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiExternalLinkLine,
  RiTimeLine,
  RiNotification3Line,
  RiBankCardLine,
  RiRefund2Line,
  RiRefreshLine,
  RiShieldCheckLine,
  RiMailCheckLine,
  RiMailCloseLine,
} from "react-icons/ri";
import { StatCard } from "../../../admin-compo/AdminUi";
import { getToken } from "../../../lib/auth";

const STATUS_COLORS = {
  pending_verification: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed:            "bg-[#EEF3FF] text-[#2667ff] border-[#2667ff]/20",
  completed:            "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled:            "bg-rose-50 text-rose-700 border-rose-200",
  rejected:             "bg-rose-50 text-rose-600 border-rose-200",
  pending_payment:      "bg-slate-100 text-slate-600 border-slate-200",
  expired:              "bg-slate-100 text-slate-400 border-slate-200",
  failed:               "bg-rose-50 text-rose-500 border-rose-200",
};

const TABS = [
  { key: "all", label: "All" },
  { key: "pending_verification", label: "Pending Verification" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "rejected", label: "Rejected" },
];

export default function AdminSessionsPage() {
  const listRef = useRef(null);
  const emailOverridesRef = useRef(new Map());
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [toast, setToast] = useState(null);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4500);
  };

  const load = useCallback(async () => {
    try {
      const token = getToken();
      const res = await fetch("/api/sessions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      const rows = (json.data || []).map((row) => {
        const override = emailOverridesRef.current.get(row._id);
        return override ? { ...row, emailNotifications: override } : row;
      });
      setSessions(rows);
    } catch { showToast("Failed to load sessions", false); }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = getToken();
        const res = await fetch("/api/sessions", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (active) setSessions(json.data || []);
      } catch {
        if (active) showToast("Failed to load sessions", false);
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const pendingVerification = sessions.filter((s) => s.status === "pending_verification").length;
  const confirmed = sessions.filter((s) => s.status === "confirmed").length;
  const completed = sessions.filter((s) => s.status === "completed").length;
  const cancelled = sessions.filter((s) => s.status === "cancelled").length;
  const visible = tab === "all" ? sessions : sessions.filter((s) => s.status === tab);

  useLayoutEffect(() => {
    if (loading || !listRef.current) return;
    const cards = listRef.current.querySelectorAll(".session-row-card");
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.04, duration: 0.32, ease: "power3.out", clearProps: "transform" }
      );
    }, listRef);
    return () => ctx.revert();
  }, [loading, tab, visible.length]);

  const updateStatus = async (id, body, successMsg = "Updated session") => {
    const token = getToken();
    const res = await fetch(`/api/sessions?id=${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (json.success) {
      if (body.status === "confirmed") {
        const mail = json.emailNotifications || json.data?.emailNotifications;
        if (mail && (mail.studentSent || mail.mentorSent)) {
          emailOverridesRef.current.set(id, mail);
        }
        if (mail?.studentSent && mail?.mentorSent) {
          showToast("Approved & booked! Confirmation emails sent to student & mentor.");
        } else if (mail?.studentSent) {
          showToast("Approved & booked! Student emailed; mentor email missing or failed.", false);
        } else if (mail?.mentorSent) {
          showToast("Approved & booked! Mentor emailed; student email missing or failed.", false);
        } else {
          showToast(
            `Approved & Meet created, but emails not sent (${mail?.lastError || "set SMTP_PASS for finalebeacon@gmail.com"}).`,
            false
          );
        }
      } else {
        showToast(successMsg);
      }
      load();
    } else {
      showToast(json.message || "Update failed", false);
    }
  };

  const sendReminder = async (sessionId) => {
    const token = getToken();
    const res = await fetch("/api/sessions/send-reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ sessionId }),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Reminder triggered");
      load();
    } else {
      showToast(json.message || "Reminder failed", false);
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-bold ${toast.ok ? "bg-emerald-600" : "bg-rose-600"}`}>
          {toast.ok ? <RiCheckboxCircleLine size={17} /> : <RiCloseCircleLine size={17} />}
          {toast.msg}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<RiShieldCheckLine size={19} />}
          value={pendingVerification}
          label="Pending Verification"
          colorClass="amber"
          delay={0}
          onClick={() => setTab("pending_verification")}
        />
        <StatCard
          icon={<RiVideoLine size={19} />}
          value={confirmed}
          label="Confirmed"
          colorClass="blue"
          delay={0.05}
          onClick={() => setTab("confirmed")}
        />
        <StatCard
          icon={<RiCheckboxCircleLine size={19} />}
          value={completed}
          label="Completed"
          colorClass="green"
          delay={0.1}
          onClick={() => setTab("completed")}
        />
        <StatCard
          icon={<RiCloseCircleLine size={19} />}
          value={cancelled}
          label="Cancelled"
          colorClass="rose"
          delay={0.15}
          onClick={() => setTab("cancelled")}
        />
      </div>

      {/* Tabs + Refresh */}
      <div className="flex items-center justify-between flex-wrap gap-3 bg-white rounded-[22px] border border-slate-200/80 p-3.5 shadow-sm">
        <div className="flex items-center gap-3 pl-2">
          <h2 className="text-base font-black tracking-tight text-slate-900">Sessions ({visible.length})</h2>
          <button
            onClick={() => { setLoading(true); load(); }}
            className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RiRefreshLine size={13} /> Refresh
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-colors ${
                tab === t.key
                  ? "bg-[#2667ff] text-white shadow-sm shadow-[#2667ff]/25"
                  : "bg-slate-50 text-slate-600 hover:bg-[#EEF3FF] hover:text-[#2667ff]"
              }`}
            >
              {t.label}
              {t.key === "pending_verification" && pendingVerification > 0 && ` (${pendingVerification})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
        </div>
      ) : (
        <div ref={listRef} className="space-y-3">
          {visible.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm bg-white rounded-[24px] border border-slate-200/80">
              No sessions in this view
            </div>
          ) : (
            visible.map((s) => {
              const slotDate = new Date(s.slot);
              const isValid = !isNaN(slotDate.getTime());
              const isPendingVerify = s.status === "pending_verification";
              return (
                <div
                  key={s._id}
                  className={`session-row-card bg-white rounded-[22px] border shadow-sm p-5 flex flex-col lg:flex-row lg:items-center gap-4 transition-all hover:shadow-md ${
                    isPendingVerify ? "border-amber-300 bg-amber-50/20" : "border-slate-200/80"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-black text-slate-900">{s.mentorName || s.mentor?.name || "—"}</p>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${STATUS_COLORS[s.status] || ""}`}>
                        {s.status.replace("_", " ")}
                      </span>
                      {s.paymentStatus && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                          <RiBankCardLine size={11} /> {s.paymentStatus.replace("_", " ")}
                        </span>
                      )}
                      {s.refundStatus && s.refundStatus !== "none" && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <RiRefund2Line size={11} /> Refund: {s.refundStatus.replace("_", " ")}
                        </span>
                      )}
                      {(s.status === "confirmed" || s.status === "completed") && s.emailNotifications && (
                        s.emailNotifications.studentSent && s.emailNotifications.mentorSent ? (
                          <span
                            title="Confirmation emails sent to both student and mentor"
                            className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                          >
                            <RiMailCheckLine size={11} /> Emails Sent
                          </span>
                        ) : (
                          <span
                            title={s.emailNotifications.lastError || "Emails pending configuration or missing address"}
                            className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200"
                          >
                            <RiMailCloseLine size={11} />{" "}
                            {s.emailNotifications.studentSent || s.emailNotifications.mentorSent
                              ? "Partial Email"
                              : "Email Not Sent"}
                          </span>
                        )
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      <span className="font-bold text-slate-700">{s.studentName || "Checkout in progress"}</span>
                      {s.studentEmail && ` · ${s.studentEmail}`}
                      {s.studentPhone && ` · ${s.studentPhone}`}
                      {(s.mentorEmail || s.mentor?.email) && ` · Mentor: ${s.mentorEmail || s.mentor?.email}`}
                    </p>
                    {(s.upiId || s.utrNumber) && (
                      <p className="text-xs text-[#2667ff] font-bold mt-1">
                        {s.upiId && `UPI: ${s.upiId}`}
                        {s.upiId && s.utrNumber && " · "}
                        {s.utrNumber && `UTR: ${s.utrNumber}`}
                      </p>
                    )}
                    {(s.cancellationReason || s.rejectionReason) && (
                      <p className="text-xs text-rose-500 font-medium mt-0.5">
                        Reason: {s.rejectionReason || s.cancellationReason}
                      </p>
                    )}
                  </div>

                  <div className="text-sm text-slate-600 shrink-0">
                    <div className="flex items-center gap-1.5 font-bold">
                      <RiTimeLine size={14} className="text-[#2667ff]" />
                      {isValid ? slotDate.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : s.slot}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {s.duration} min · ₹{s.price}
                      {s.meetSource ? ` · ${s.meetSource.replace("_", " ")}` : ""}
                    </p>
                  </div>

                  {s.meetLink && (
                    <a
                      href={s.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-black text-[#2667ff] hover:underline shrink-0"
                    >
                      <RiVideoLine size={14} /> Join Meet
                      <RiExternalLinkLine size={12} />
                    </a>
                  )}

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {isPendingVerify && (
                      <>
                        <button
                          onClick={() =>
                            updateStatus(
                              s._id,
                              { status: "confirmed" },
                              "Approved & booked!"
                            )
                          }
                          className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                          <RiCheckboxCircleLine size={13} /> Approve &amp; Book
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt(
                              "Reason for rejecting UTR:",
                              "UPI payment not received / invalid UTR"
                            );
                            if (reason === null) return;
                            updateStatus(
                              s._id,
                              { status: "rejected", rejectionReason: reason },
                              "Rejected & slot released"
                            );
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                        >
                          <RiCloseCircleLine size={13} /> Reject
                        </button>
                      </>
                    )}
                    {s.status === "confirmed" && (
                      <>
                        {(!s.emailNotifications?.studentSent || !s.emailNotifications?.mentorSent) && (
                          <button
                            onClick={() =>
                              updateStatus(
                                s._id,
                                { status: "confirmed", resendEmails: true },
                                "Confirmation emails resent!"
                              )
                            }
                            className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                          >
                            <RiMailCheckLine size={12} /> Resend Mail
                          </button>
                        )}
                        <button
                          onClick={() => sendReminder(s._id)}
                          className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-[#EEF3FF] text-[#2667ff] hover:bg-blue-100 transition-colors"
                        >
                          <RiNotification3Line size={12} /> Remind
                        </button>
                        <button
                          onClick={() => updateStatus(s._id, { status: "completed" }, "Marked completed")}
                          className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                          Mark Done
                        </button>
                      </>
                    )}
                    {(s.status === "confirmed" || s.status === "pending_payment") && (
                      <button
                        onClick={() => {
                          const reason = prompt("Cancellation reason (leave blank for default):", "Cancelled by admin");
                          if (reason === null) return;
                          updateStatus(s._id, { status: "cancelled", cancellationReason: reason, cancelledBy: "admin" }, "Session cancelled");
                        }}
                        className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    {s.status === "cancelled" && s.refundStatus === "eligible_full" && (
                      <button
                        onClick={() => updateStatus(s._id, { refundStatus: "processed" }, "Marked refunded")}
                        className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                      >
                        Mark Refunded
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
