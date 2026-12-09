"use client";

import { useEffect, useLayoutEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import {
  RiArrowLeftLine,
  RiLoader4Line,
  RiCheckboxCircleLine,
  RiUserStarLine,
  RiSparklingLine,
  RiMoneyRupeeCircleLine,
  RiImageAddLine,
  RiMapPinLine,
  RiSaveLine,
  RiCheckLine,
  RiVideoLine,
  RiCalendarLine,
  RiTimeLine,
  RiAddLine,
  RiCloseLine,
} from "react-icons/ri";
import { PageHeader, Btn, ToastProvider, useToast } from "../../../admin-compo/AdminUi";
import { getToken } from "../../../lib/auth";

const API = "/api/mentors";

const EXPERTISE_OPTS = [
  "Campus Life",
  "Academic Life",
  "Internship",
  "SAT/Interview",
  "Placements",
  "Hostel Life",
];

const TONES = [
  "from-fuchsia-600 via-purple-600 to-orange-500",
  "from-emerald-700 via-emerald-600 to-teal-500",
  "from-sky-400 via-sky-300 to-zinc-200",
  "from-orange-500 via-amber-500 to-zinc-800",
  "from-zinc-500 via-zinc-400 to-red-300",
  "from-blue-700 via-blue-600 to-sky-500",
];

function Field({ label, children, full = false }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input
      {...props}
      className="w-full h-11 bg-[#F7F8FB] border border-slate-200/80 rounded-xl px-4 text-[13px] font-medium text-[#181A1F] placeholder:text-slate-400 focus:outline-none focus:border-[#2667ff] focus:bg-white focus:ring-4 focus:ring-[#2667ff]/10 transition-all"
    />
  );
}

function Textarea({ ...props }) {
  return (
    <textarea
      {...props}
      rows={3}
      className="w-full bg-[#F7F8FB] border border-slate-200/80 rounded-xl px-4 py-3 text-[13px] font-medium text-[#181A1F] placeholder:text-slate-400 focus:outline-none focus:border-[#2667ff] focus:bg-white focus:ring-4 focus:ring-[#2667ff]/10 resize-none transition-all"
    />
  );
}

function SectionHeading({ icon: Icon, title, subtitle, tint = "bg-[#EEF3FF] text-[#2667ff]" }) {
  return (
    <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${tint}`}>
        <Icon size={18} />
      </div>
      <div>
        <h2 className="text-[15px] font-bold text-[#181A1F] leading-tight">{title}</h2>
        <p className="text-[12px] text-slate-400 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

const PRESET_TIMES = [
  { label: "10:00 AM", value: "10:00" },
  { label: "12:00 PM", value: "12:00" },
  { label: "03:00 PM", value: "15:00" },
  { label: "05:00 PM", value: "17:00" },
  { label: "07:00 PM", value: "19:00" },
  { label: "09:00 PM", value: "21:00" },
];

function getTomorrowDateStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function groupSlotsByDate(slots = []) {
  const map = new Map();
  slots.forEach((iso) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return;
    const key = d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    if (!map.has(key)) map.set(key, { key, ts: d.getTime(), items: [] });
    map.get(key).items.push({
      iso,
      label: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }),
      ts: d.getTime(),
    });
  });
  return Array.from(map.values())
    .sort((a, b) => a.ts - b.ts)
    .map((g) => ({ ...g, items: g.items.sort((a, b) => a.ts - b.ts) }));
}

function AddMentorContent() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const formRef = useRef(null);
  const editId = params.get("id");
  const isEdit = !!editId;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [slotDate, setSlotDate] = useState(getTomorrowDateStr);
  const [slotTime, setSlotTime] = useState("17:00");

  const [form, setForm] = useState({
    name: "",
    email: "",
    college: "",
    campus: "",
    year: "2nd Year",
    languages: "English, Hindi",
    expertise: [],
    slots: [],
    about: "",
    quote: "",
    price15: 59,
    price30: 99,
    upiId: "",
    defaultMeetLink: "",
    tone: TONES[0],
    photo: "",
    cover: "",
    logo: "",
  });

  useEffect(() => {
    if (!editId) return;
    (async () => {
      try {
        const token = getToken();
        const res = await fetch(`${API}?id=${encodeURIComponent(editId)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const json = await res.json();
        const m = json.data;
        if (m) {
          setForm({
            name: m.name || "",
            email: m.email || "",
            college: m.college || "",
            campus: m.campus || "",
            year: m.year || "2nd Year",
            languages: (m.languages || []).join(", "),
            expertise: m.expertise || [],
            slots: m.slots || [],
            about: m.about || "",
            quote: m.quote || "",
            price15: m.price15 ?? 59,
            price30: m.price30 ?? 99,
            upiId: m.upiId || "",
            defaultMeetLink: m.defaultMeetLink || "",
            tone: m.tone || TONES[0],
            photo: m.photo || "",
            cover: m.cover || "",
            logo: m.logo || "",
          });
        }
      } catch {
        /* ignore */
      }
      setLoading(false);
    })();
  }, [editId]);

  useLayoutEffect(() => {
    if (loading || !formRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".mentor-form-card",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          duration: 0.4,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );
    }, formRef);
    return () => ctx.revert();
  }, [loading]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleExpertise = (item) => {
    setForm((f) => ({
      ...f,
      expertise: f.expertise.includes(item)
        ? f.expertise.filter((x) => x !== item)
        : [...f.expertise, item],
    }));
  };

  const addSlot = (dateStr = slotDate, timeStr = slotTime) => {
    if (!dateStr || !timeStr) {
      toast("Pick both a date and time", "warning");
      return;
    }
    const d = new Date(`${dateStr}T${timeStr}:00`);
    if (isNaN(d.getTime())) {
      toast("Invalid date or time", "warning");
      return;
    }
    const iso = d.toISOString();
    setForm((f) => {
      if (f.slots.includes(iso)) return f;
      return {
        ...f,
        slots: [...f.slots, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime()),
      };
    });
  };

  const addQuickWeekSlots = () => {
    const setIds = new Set(form.slots);
    const base = new Date();
    for (let i = 1; i <= 7; i++) {
      for (const hour of [17, 19]) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        d.setHours(hour, 0, 0, 0);
        setIds.add(d.toISOString());
      }
    }
    setForm((f) => ({
      ...f,
      slots: Array.from(setIds).sort((a, b) => new Date(a).getTime() - new Date(b).getTime()),
    }));
    toast("Added next 7 days (5 PM & 7 PM)", "success");
  };

  const removeSlot = (iso) => {
    setForm((f) => ({ ...f, slots: f.slots.filter((s) => s !== iso) }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!form.name.trim() || !form.college.trim() || !form.email.trim()) {
      toast("Full Name, Mentor Email, and College are required", "warning");
      return;
    }
    setSaving(true);

    const payload = {
      ...form,
      languages: form.languages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean),
      price15: Number(form.price15),
      price30: Number(form.price30),
      photo: form.photo || null,
      cover: form.cover || null,
      logo: form.logo || null,
    };

    const token = getToken();
    const url = isEdit ? `${API}?id=${encodeURIComponent(editId)}` : API;
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setSaved(true);
        toast(isEdit ? "Mentor updated successfully" : "Mentor added successfully", "success");
        setTimeout(() => router.push("/admin/mentors"), 1000);
      } else {
        toast(json.message || "Failed to save mentor", "error");
      }
    } catch (err) {
      toast("Network error: " + err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
      </div>
    );
  }

  const initials = (form.name || "VM")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div ref={formRef} className="pb-8">
      <ToastProvider />
      <PageHeader
        title={isEdit ? "Edit Mentor" : "Add New Mentor"}
        subtitle="Set up mentor identity, expertise tags, session pricing, and payment details"
        action={
          <Btn
            variant="ghost"
            onClick={() => router.push("/admin/mentors")}
            className="!rounded-full"
          >
            <RiArrowLeftLine size={14} /> All Mentors
          </Btn>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
      >
        {/* Left 8 Cols: Structured Bento Sections */}
        <div className="xl:col-span-8 space-y-5">
          {/* Card 1: Basic Info */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_28px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5">
            <SectionHeading
              icon={RiUserStarLine}
              title="Basic Information"
              subtitle="Mentor identity, college affiliation, and spoken languages"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Full Name *">
                <Input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Vidhu Mahajan"
                  required
                />
              </Field>
              <Field label="Year">
                <Input
                  value={form.year}
                  onChange={(e) => set("year", e.target.value)}
                  placeholder="2nd Year"
                />
              </Field>
              <Field label="Mentor Email * (Booking Confirmations & Invites)" full>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="mentor@college.edu"
                  required
                />
              </Field>
              <Field label="College *">
                <Input
                  value={form.college}
                  onChange={(e) => set("college", e.target.value)}
                  placeholder="Scaler School of Technology"
                  required
                />
              </Field>
              <Field label="Campus / Location">
                <Input
                  value={form.campus}
                  onChange={(e) => set("campus", e.target.value)}
                  placeholder="Bangalore, Karnataka"
                />
              </Field>
              <Field label="Languages (comma-separated)" full>
                <Input
                  value={form.languages}
                  onChange={(e) => set("languages", e.target.value)}
                  placeholder="English, Hindi"
                />
              </Field>
            </div>
          </div>

          {/* Card 2: Expertise */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_28px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-4">
            <SectionHeading
              icon={RiSparklingLine}
              title="Areas of Expertise"
              subtitle="Select guidance topics shown on the mentor card"
            />
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_OPTS.map((item) => {
                const active = form.expertise.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleExpertise(item)}
                    className={`text-[12px] font-bold px-4 py-2 rounded-full transition-all cursor-pointer ${
                      active
                        ? "bg-[#2667ff] text-white shadow-sm shadow-[#2667ff]/25"
                        : "bg-[#F7F8FB] border border-slate-200/80 text-slate-600 hover:border-[#2667ff]/40 hover:text-[#2667ff]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: About, Pricing, UPI & Meet */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_28px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5">
            <SectionHeading
              icon={RiMoneyRupeeCircleLine}
              title="Bio, Pricing, UPI & Meet Room"
              subtitle="Session fees, direct UPI payout ID, and Google Meet fallback"
              tint="bg-emerald-50 text-emerald-600"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="About" full>
                <Textarea
                  value={form.about}
                  onChange={(e) => set("about", e.target.value)}
                  placeholder="Short bio about this mentor…"
                />
              </Field>

              <Field label="Quote / Tagline" full>
                <Input
                  value={form.quote}
                  onChange={(e) => set("quote", e.target.value)}
                  placeholder="Every question you have, I had it too…"
                />
              </Field>

              <Field label="Price — 15 min (₹)">
                <Input
                  type="number"
                  value={form.price15}
                  onChange={(e) => set("price15", e.target.value)}
                  min={0}
                />
              </Field>
              <Field label="Price — 30 min (₹)">
                <Input
                  type="number"
                  value={form.price30}
                  onChange={(e) => set("price30", e.target.value)}
                  min={0}
                />
              </Field>

              <Field label="Mentor UPI ID (Direct Student Payout)">
                <Input
                  value={form.upiId}
                  onChange={(e) => set("upiId", e.target.value)}
                  placeholder="mentorname@okicici"
                />
              </Field>

              <Field label="Default Google Meet Link (Optional)">
                <Input
                  value={form.defaultMeetLink}
                  onChange={(e) => set("defaultMeetLink", e.target.value)}
                  placeholder="https://meet.google.com/abc-defg-hij"
                />
              </Field>
            </div>
          </div>

          {/* Card 4: Available Dates & Timings */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_28px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0">
                  <RiCalendarLine size={18} />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-[#181A1F] leading-tight">
                    Available Dates &amp; Timings
                  </h2>
                  <p className="text-[12px] text-slate-400 mt-0.5">
                    Pick dates and session start times shown on the booking page
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addQuickWeekSlots}
                  className="px-3.5 py-2 rounded-full bg-[#EEF3FF] hover:bg-[#2667ff] text-[#2667ff] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Next 7 Days (5 &amp; 7 PM)
                </button>
                {form.slots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => set("slots", [])}
                    className="px-3 py-2 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-1.5">
                  Select Date
                </label>
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full h-11 bg-[#F7F8FB] border border-slate-200/80 rounded-xl px-4 text-[13px] font-medium text-[#181A1F] focus:outline-none focus:border-[#2667ff] focus:bg-white transition-all"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-1.5">
                  Select Time
                </label>
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  className="w-full h-11 bg-[#F7F8FB] border border-slate-200/80 rounded-xl px-4 text-[13px] font-medium text-[#181A1F] focus:outline-none focus:border-[#2667ff] focus:bg-white transition-all"
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={() => addSlot()}
                  className="w-full h-11 rounded-full bg-[#181A1F] hover:bg-[#2667ff] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RiAddLine size={15} /> Add Slot
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2">
                Quick-Add Time for Selected Date
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_TIMES.map((t) => {
                  const candidate = slotDate ? new Date(`${slotDate}T${t.value}:00`) : null;
                  const iso = candidate && !isNaN(candidate.getTime()) ? candidate.toISOString() : "";
                  const exists = iso ? form.slots.includes(iso) : false;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => (exists ? removeSlot(iso) : addSlot(slotDate, t.value))}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        exists
                          ? "bg-[#2667ff] text-white shadow-sm"
                          : "bg-[#F7F8FB] border border-slate-200/80 text-slate-600 hover:border-[#2667ff]/40 hover:text-[#2667ff]"
                      }`}
                    >
                      <RiTimeLine size={12} /> {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {form.slots.length > 0 ? (
              <div className="bg-[#F7F8FB] rounded-2xl border border-slate-200/70 p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Scheduled Slots ({form.slots.length})
                </p>
                <div className="space-y-2.5">
                  {groupSlotsByDate(form.slots).map((group) => (
                    <div key={group.key} className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-[12px] font-bold text-[#181A1F] sm:w-40 shrink-0">
                        {group.key}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item.iso}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-[11px] font-bold text-[#181A1F] shadow-xs"
                          >
                            {item.label}
                            <button
                              type="button"
                              onClick={() => removeSlot(item.iso)}
                              className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                              aria-label="Remove slot"
                            >
                              <RiCloseLine size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-[#F7F8FB] rounded-2xl border border-dashed border-slate-200 px-4 py-3 text-[12px] text-slate-400 font-medium">
                No custom slots added yet — students will see default 14-day timings unless you add dates &amp; timings here.
              </div>
            )}
          </div>

          {/* Card 5: Media URLs & Card Theme */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_28px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5">
            <SectionHeading
              icon={RiImageAddLine}
              title="Media URLs & Card Color Tone"
              subtitle="Optional Cloudinary photo/cover assets and card gradient accent"
              tint="bg-violet-50 text-violet-600"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Profile Photo URL">
                <Input
                  value={form.photo}
                  onChange={(e) => set("photo", e.target.value)}
                  placeholder="https://res.cloudinary.com/…"
                />
              </Field>
              <Field label="College Logo URL">
                <Input
                  value={form.logo}
                  onChange={(e) => set("logo", e.target.value)}
                  placeholder="https://res.cloudinary.com/…"
                />
              </Field>
              <Field label="Cover Image URL" full>
                <Input
                  value={form.cover}
                  onChange={(e) => set("cover", e.target.value)}
                  placeholder="https://res.cloudinary.com/…"
                />
              </Field>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2.5">
                Card Color Tone
              </label>
              <div className="flex flex-wrap gap-3">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("tone", t)}
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${t} border-2 transition-all cursor-pointer ${
                      form.tone === t
                        ? "border-[#181A1F] scale-110 shadow-md"
                        : "border-transparent hover:scale-105"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Sticky Live Card Preview & Save Panel */}
        <div className="xl:col-span-4 xl:sticky xl:top-4 space-y-4">
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 p-4 shadow-[0_8px_28px_rgba(15,23,42,0.03)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-3 px-1">
              Live Card Preview
            </div>

            <div className="rounded-[20px] border border-slate-200/75 bg-[#F7F8FB] p-2.5">
              {/* Top Gradient / Cover Header */}
              <div className={`relative h-28 rounded-[15px] bg-gradient-to-br ${form.tone} overflow-hidden p-3 flex flex-col justify-between`}>
                {form.cover && (
                  <img
                    src={form.cover}
                    alt="Cover preview"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-black/35 backdrop-blur-md text-white text-[10px] font-bold">
                    {form.year || "Mentor"}
                  </span>
                  {form.upiId && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-white text-[10px] font-bold">
                      UPI Ready
                    </span>
                  )}
                </div>
              </div>

              {/* Avatar Overlapping Header */}
              <div className="px-2 -mt-6 relative z-10 flex items-end justify-between gap-2">
                <div className="w-12 h-12 rounded-full border-2 border-white bg-[#181A1F] text-white flex items-center justify-center text-sm font-bold overflow-hidden shadow-md shrink-0">
                  {form.photo ? (
                    <img src={form.photo} alt={form.name || "Mentor"} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200/80 text-[11px] font-extrabold text-[#181A1F] shadow-sm">
                  ₹{form.price15 || 0} <span className="text-slate-400 font-semibold">/ 15m</span>
                </span>
              </div>

              <div className="px-2 pt-2.5 pb-1 space-y-2">
                <div>
                  <h3 className="text-[15px] font-bold text-[#181A1F] truncate">
                    {form.name || "Mentor Name"}
                  </h3>
                  <p className="text-[12px] text-slate-500 font-medium truncate">
                    {form.college || "College / Institute"}
                  </p>
                  {form.campus && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <RiMapPinLine size={11} className="shrink-0" />
                      {form.campus}
                    </p>
                  )}
                </div>

                {form.quote && (
                  <p className="text-[11px] italic text-slate-500 line-clamp-2 bg-white rounded-xl px-3 py-2 border border-slate-200/60">
                    &ldquo;{form.quote}&rdquo;
                  </p>
                )}

                {form.expertise.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {form.expertise.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-[#EEF3FF] text-[#2667ff] text-[10px] font-bold"
                      >
                        {tag}
                      </span>
                    ))}
                    {form.expertise.length > 3 && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600 text-[10px] font-bold">
                        +{form.expertise.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Checklist & Save Card */}
          <div className="mentor-form-card bg-white rounded-[24px] border border-slate-200/75 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.03)] space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Readiness
            </div>

            <div className="space-y-2">
              {[
                { label: "Name & College *", done: Boolean(form.name.trim() && form.college.trim()) },
                { label: "Mentor Email *", done: Boolean(form.email.trim()) },
                { label: "Expertise Selected", done: form.expertise.length > 0 },
                { label: "Dates & Timings", done: form.slots.length > 0 },
                { label: "UPI ID Set", done: Boolean(form.upiId.trim()) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F7F8FB]"
                >
                  <span className="text-[12px] font-semibold text-slate-700">{item.label}</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      item.done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                    }`}
                  >
                    <RiCheckLine size={12} />
                  </span>
                </div>
              ))}
            </div>

            {form.defaultMeetLink && (
              <div className="flex items-center gap-2 text-[11px] text-[#2667ff] bg-[#EEF3FF] px-3 py-2 rounded-xl font-semibold truncate">
                <RiVideoLine size={14} className="shrink-0" />
                <span className="truncate">{form.defaultMeetLink}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving || saved}
              className={`w-full h-11 rounded-full flex items-center justify-center gap-2 font-bold text-[13px] transition-all cursor-pointer ${
                saved
                  ? "bg-emerald-500 text-white"
                  : saving
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-[#2667ff] hover:bg-[#1a52db] text-white shadow-[0_6px_18px_rgba(38,103,255,0.28)]"
              }`}
            >
              {saved ? (
                <>
                  <RiCheckboxCircleLine size={16} /> Saved! Redirecting…
                </>
              ) : saving ? (
                <>
                  <RiLoader4Line size={16} className="animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <RiSaveLine size={15} /> {isEdit ? "Save Changes" : "Add Mentor"}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function AddMentorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-24">
          <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
        </div>
      }
    >
      <AddMentorContent />
    </Suspense>
  );
}
