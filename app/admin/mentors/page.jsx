"use client";
import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiAddLine,
  RiPencilLine,
  RiDeleteBin6Line,
  RiCalendarLine,
  RiLoader4Line,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiSearchLine,
  RiSparklingLine,
} from "react-icons/ri";
import { getToken } from "../../../lib/auth";

const API = "/api/mentors";

function Badge({ label }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#2667ff]">
      {label}
    </span>
  );
}

function SlotModal({ mentor, onClose, onSave }) {
  const [raw, setRaw] = useState((mentor.slots || []).join("\n"));
  const [saving, setSaving] = useState(false);

  const generateNext7Days = () => {
    const existing = new Set(raw.split("\n").map((s) => s.trim()).filter(Boolean));
    const now = new Date();
    for (let i = 1; i <= 7; i++) {
      for (const hour of [17, 19]) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        d.setHours(hour, 0, 0, 0);
        existing.add(d.toISOString());
      }
    }
    setRaw(Array.from(existing).sort().join("\n"));
  };

  const handleSave = async () => {
    setSaving(true);
    const slots = raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !isNaN(new Date(s).getTime()));
    await onSave(mentor._id, slots);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-[26px] border border-slate-200/70 shadow-2xl w-full max-w-lg p-7">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900">Manage Slots</h2>
            <p className="text-sm text-slate-500">
              <span className="font-bold text-slate-700">{mentor.name}</span> — one ISO date-time per line
            </p>
          </div>
          <button
            type="button"
            onClick={generateNext7Days}
            className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-[#EEF3FF] text-[#2667ff] px-3 py-2 rounded-full hover:bg-blue-100 transition-colors shrink-0"
          >
            <RiSparklingLine size={13} /> +7 Days (5 &amp; 7 PM)
          </button>
        </div>

        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={8}
          className="w-full border border-slate-200 rounded-2xl p-4 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#2667ff]/25 resize-none mt-2"
          placeholder={"2026-12-08T17:00:00+05:30\n2026-12-08T19:00:00+05:30"}
        />
        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 rounded-full bg-[#2667ff] text-white text-xs font-black disabled:opacity-60">
            {saving ? "Saving…" : "Save Slots"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMentorsPage() {
  const router = useRouter();
  const tbodyRef = useRef(null);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [slotMentor, setSlotMentor] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    try {
      const token = getToken();
      const res = await fetch(API, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      setMentors(json.data || []);
    } catch { showToast("Failed to load mentors", false); }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = getToken();
        const res = await fetch(API, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const json = await res.json();
        if (active) setMentors(json.data || []);
      } catch {
        if (active) showToast("Failed to load mentors", false);
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const filtered = mentors.filter((m) =>
    !search ||
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.college?.toLowerCase().includes(search.toLowerCase())
  );

  useLayoutEffect(() => {
    if (loading || !tbodyRef.current) return;
    const rows = tbodyRef.current.querySelectorAll("tr");
    if (!rows.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, stagger: 0.035, duration: 0.3, ease: "power3.out", clearProps: "all" }
      );
    }, tbodyRef);
    return () => ctx.revert();
  }, [loading, filtered.length]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this mentor?")) return;
    const token = getToken();
    const res = await fetch(`${API}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) { showToast("Mentor deleted"); load(); }
    else showToast("Delete failed", false);
  };

  const handleSaveSlots = async (id, slots) => {
    const token = getToken();
    const res = await fetch(`${API}?id=${encodeURIComponent(id)}&action=slots`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ slots }),
    });
    const json = await res.json();
    if (json.success) { showToast(`${slots.length} slots saved`); load(); }
    else showToast("Failed to save slots", false);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-bold ${toast.ok ? "bg-emerald-600" : "bg-rose-600"}`}>
          {toast.ok ? <RiCheckboxCircleLine size={17} /> : <RiCloseCircleLine size={17} />}
          {toast.msg}
        </div>
      )}

      {slotMentor && (
        <SlotModal mentor={slotMentor} onClose={() => setSlotMentor(null)} onSave={handleSaveSlots} />
      )}

      {/* Top toolbar: pill search + Add Mentor CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 rounded-full bg-[#EFEFF3] border border-slate-200/60 px-4 py-2.5 w-full sm:max-w-sm">
          <RiSearchLine size={15} className="text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by mentor or college…"
            className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <button
          onClick={() => router.push("/admin/add-mentor")}
          className="inline-flex items-center justify-center gap-2 bg-[#2667ff] text-white px-5 py-2.5 rounded-full text-xs font-black hover:bg-[#1a52db] transition-colors shadow-md shadow-[#2667ff]/20 shrink-0"
        >
          <RiAddLine size={16} /> Add Mentor
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2.5 text-sm">
            <thead>
              <tr>
                <th className="text-left px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Mentor</th>
                <th className="text-left px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 hidden md:table-cell">College</th>
                <th className="text-left px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 hidden lg:table-cell">Expertise</th>
                <th className="text-center px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Slots</th>
                <th className="text-center px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Price &amp; UPI</th>
                <th className="text-right px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody ref={tbodyRef}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="bg-white rounded-2xl border border-slate-200/75 text-center py-14 text-slate-400 text-sm">
                    No mentors found
                  </td>
                </tr>
              ) : (
                filtered.map((m, idx) => (
                  <tr
                    key={m._id}
                    className="group transition-all duration-150 [&>td]:bg-white [&>td]:border-y [&>td]:border-slate-200/75 [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r [&>td]:py-3.5 [&>td]:px-5 hover:[&>td]:border-[#2667ff]/35"
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0 ${
                            idx % 2 === 0 ? "bg-[#2667ff]" : "bg-[#181A1F]"
                          }`}
                        >
                          {m.name?.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">{m.name}</p>
                          <p className="text-slate-400 text-xs mt-0.5">{m.email || m.year}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell">
                      <p className="font-semibold text-slate-700 leading-tight">{m.college}</p>
                      <p className="text-slate-400 text-xs mt-0.5">{m.campus}</p>
                    </td>
                    <td className="hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1.5">
                        {(m.expertise || []).slice(0, 3).map((e) => (
                          <Badge key={e} label={e} />
                        ))}
                      </div>
                    </td>
                    <td className="text-center">
                      <button
                        onClick={() => setSlotMentor(m)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2667ff] bg-[#EEF3FF] px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                      >
                        <RiCalendarLine size={13} />
                        {(m.slots || []).length}
                      </button>
                    </td>
                    <td className="text-center">
                      <p className="font-black text-slate-900">₹{m.price15}</p>
                      <p className="text-slate-400 text-[11px]">{m.upiId || "/ 15 min"}</p>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => router.push(`/admin/add-mentor?id=${encodeURIComponent(m._id)}`)}
                          className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-600 hover:bg-[#2667ff] hover:text-white transition-all"
                        >
                          <RiPencilLine size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(m._id)}
                          className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-600 hover:bg-rose-500 hover:text-white transition-all"
                        >
                          <RiDeleteBin6Line size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
