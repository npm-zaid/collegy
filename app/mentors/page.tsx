"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Building2, Briefcase, SlidersHorizontal, ArrowRight, ShieldCheck,
  Video, MessageSquare, BadgeCheck, Users, HelpCircle, Sparkles, X, MapPin,
  Globe, IndianRupee,
} from "lucide-react";
import { FALLBACK_MENTORS, fetchMentors, initials } from "../../lib/mentorsData";

const HERO_IMAGE = null;

const EXPERTISE = ["Campus Life", "Academic Life", "Internship", "SAT/Interview", "Placements", "Hostel Life"];

const PRICE_OPTIONS = [
  { label: "Under Rs. 60", value: "60" },
  { label: "Under Rs. 100", value: "100" },
  { label: "Under Rs. 200", value: "200" },
  { label: "Under Rs. 500", value: "500" },
];

const TRUST = [
  { icon: ShieldCheck, title: "100% Verified Seniors", text: "Every mentor is manually verified. No fake profiles.", wrap: "bg-[#2667ff]/10 border-[#2667ff]/20", color: "text-[#2667ff]" },
  { icon: Video, title: "Direct 1:1 Video Calls", text: "Instant Google Meet link upon checkout. No middleman.", wrap: "bg-emerald-50 border-emerald-200", color: "text-emerald-600" },
  { icon: MessageSquare, title: "Unfiltered Reality", text: "Absolute truth about hostels, academics, and placements.", wrap: "bg-amber-50 border-amber-200", color: "text-amber-600" },
];

function Avatar({ mentor, size = "w-16 h-16", text = "text-lg" }) {
  return (
    <div className={`${size} rounded-full bg-white p-1 shadow-md shrink-0`}>
      {mentor.photo ? (
        <img src={mentor.photo} alt={mentor.name} className="w-full h-full rounded-full object-cover" />
      ) : (
        <div className={`w-full h-full rounded-full bg-zinc-100 flex items-center justify-center font-black text-zinc-400 ${text}`}>
          {initials(mentor.name)}
        </div>
      )}
    </div>
  );
}

function CollegeLogo({ mentor, size = "w-10 h-10" }) {
  return (
    <div className={`${size} rounded-xl bg-white shadow-sm border border-zinc-100 flex items-center justify-center overflow-hidden`}>
      {mentor.logo ? (
        <img src={mentor.logo} alt={mentor.college} className="w-3/4 h-3/4 object-contain" />
      ) : (
        <span className="text-[9px] font-black text-[#2667ff]">{initials(mentor.college)}</span>
      )}
    </div>
  );
}

function Cover({ mentor, className = "h-24" }) {
  return (
    <div className={`relative ${className} overflow-hidden`}>
      {mentor.cover ? (
        <img src={mentor.cover} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className={`w-full h-full bg-gradient-to-br ${mentor.tone}`}>
          <div
            className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(#fff 0.5px, transparent 0.5px)", backgroundSize: "16px 16px" }}
          />
        </div>
      )}
      {mentor.year && (
        <span className="absolute top-2.5 right-2.5 bg-white/95 text-zinc-700 text-[8px] font-black uppercase tracking-[0.18em] px-2.5 py-1 rounded-full shadow-sm">
          {mentor.year}
        </span>
      )}
    </div>
  );
}

function FilterSelect({ icon: Icon, value, onChange, options, placeholder, disabled = false }) {
  return (
    <div className={`relative flex-1 min-w-[150px] ${disabled ? "opacity-50" : ""}`}>
      <Icon
        size={15}
        className={`absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${disabled ? "text-zinc-300" : "text-[#2667ff]"}`}
      />
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-transparent pl-10 pr-9 py-4 text-xs font-black text-zinc-900 outline-none cursor-pointer disabled:cursor-not-allowed"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const val = typeof o === "string" ? o : o.value;
          const lbl = typeof o === "string" ? o : o.label;
          return <option key={val} value={val}>{lbl}</option>;
        })}
      </select>
      <SlidersHorizontal size={13} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300 pointer-events-none" />
    </div>
  );
}

function MentorCard({ mentor, onBook }) {
  return (
    <div
      onClick={() => onBook(mentor)}
      className="group bg-white rounded-3xl border border-zinc-100 shadow-md hover:shadow-xl hover:-translate-y-0.5 hover:border-[#2667ff]/30 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
    >
      <div className="relative">
        <Cover mentor={mentor} className="h-24" />
        <div className="absolute left-5 -bottom-8">
          <Avatar mentor={mentor} size="w-16 h-16" text="text-lg" />
        </div>
        <div className="absolute right-5 -bottom-5">
          <CollegeLogo mentor={mentor} size="w-10 h-10" />
        </div>
      </div>

      <div className="pt-10 px-5 pb-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5">
          <h3 className="text-base font-black tracking-tight text-zinc-900 group-hover:text-[#2667ff] transition-colors truncate">
            {mentor.name}
          </h3>
          <BadgeCheck size={15} className="text-[#2667ff] shrink-0" />
        </div>

        <p className="text-xs font-bold text-zinc-700 mt-1 truncate">{mentor.college}</p>
        <p className="text-[11px] text-zinc-400 font-medium mt-0.5 flex items-center gap-1 truncate">
          <MapPin size={10} className="text-zinc-400 shrink-0" /> {mentor.campus}
        </p>

        {mentor.languages?.length > 0 && (
          <p className="text-[10px] font-bold text-zinc-400 mt-2 truncate">
            {mentor.languages.join(" · ")}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {mentor.expertise.slice(0, 2).map((t) => (
            <span
              key={t}
              className="bg-zinc-50 border border-zinc-200/80 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-full"
            >
              {t}
            </span>
          ))}
          {mentor.expertise.length > 2 && (
            <span className="text-[10px] font-bold text-zinc-400 px-1.5 py-1">
              +{mentor.expertise.length - 2}
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-zinc-100 px-5 py-3.5 flex items-center justify-between gap-2 bg-zinc-50/40">
        <div>
          <p className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-400">From</p>
          <p className="text-sm font-black text-zinc-900">
            Rs. {mentor.price} <span className="text-[10px] font-bold text-zinc-400">/ 15m</span>
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBook(mentor);
          }}
          className="flex items-center gap-1.5 bg-zinc-900 text-white group-hover:bg-[#2667ff] px-3.5 py-2 rounded-xl text-[11px] font-black transition-all active:scale-95"
        >
          Book <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}

export default function MentorsPage() {
  const router = useRouter();
  const [mentors, setMentors] = useState(FALLBACK_MENTORS);
  const [search, setSearch] = useState("");
  const [college, setCollege] = useState("");
  const [campus, setCampus] = useState("");
  const [expertise, setExpertise] = useState("");
  const [language, setLanguage] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await fetchMentors();
        if (active && Array.isArray(list) && list.length > 0) setMentors(list);
      } catch (e) {
        console.error("Failed to fetch mentors", e);
      }
    })();
    return () => { active = false; };
  }, []);

  const colleges = useMemo(() => Array.from(new Set(mentors.map((m) => m.college))).sort(), [mentors]);
  const campuses = useMemo(
    () => Array.from(new Set(mentors.filter((m) => m.college === college).map((m) => m.campus))).sort(),
    [mentors, college]
  );
  const allExpertise = useMemo(
    () => Array.from(new Set([...EXPERTISE, ...mentors.flatMap((m) => m.expertise)])),
    [mentors]
  );
  const allLanguages = useMemo(
    () => Array.from(new Set(mentors.flatMap((m) => m.languages || []))).sort(),
    [mentors]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : null;
    return mentors.filter(
      (m) =>
        (!q || m.name.toLowerCase().includes(q) || m.college.toLowerCase().includes(q)) &&
        (!college || m.college === college) &&
        (!campus || m.campus === campus) &&
        (!expertise || m.expertise.includes(expertise)) &&
        (!language || (m.languages || []).includes(language)) &&
        (!maxP || Number(m.price) <= maxP)
    );
  }, [mentors, search, college, campus, expertise, language, maxPrice]);

  const hasFilters = search || college || campus || expertise || language || maxPrice;
  const reset = () => {
    setSearch("");
    setCollege("");
    setCampus("");
    setExpertise("");
    setLanguage("");
    setMaxPrice("");
  };
  const book = (m) => router.push(`/mentors/${encodeURIComponent(m.id)}`);

  const preview = mentors.slice(0, 3);
  const tilt = ["-rotate-2 lg:translate-y-20", "lg:-translate-y-4", "rotate-2 lg:translate-y-16"];

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 selection:bg-[#2667ff]/20 overflow-x-hidden relative">
      <style>{`
        @keyframes float-y { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .float-soft { animation: float-y 4.5s ease-in-out infinite; }
      `}</style>

      {/* Background glow + grid */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
        <div className="absolute top-[35%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[5%] left-[15%] w-[300px] h-[300px] bg-violet-500/5 blur-[100px] rounded-full" />
      </div>
      <div
        className="absolute top-0 left-0 right-0 h-[100vh] z-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(to right,#829cec38 1px,transparent 1px),linear-gradient(to bottom,#829cec38 1px,transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-6 lg:px-10">

        {/* ══════════════ HERO ══════════════ */}
        <section className="pt-28 lg:pt-32 text-center">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white border border-zinc-100 shadow-sm text-[#2667ff] mb-8">
            <Users size={14} />
            <span className="text-[11px] font-black tracking-wide">Find the right mentor. Shape your future.</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.95]">
            Choose. Connect.{" "}
            <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic">Grow.</span>
          </h1>
          <p className="text-zinc-500 text-base lg:text-lg font-medium max-w-2xl mx-auto mt-6 leading-relaxed">
            Explore verified seniors from top institutes, lock your preferred slot, and get an instant Google Meet link.
          </p>
          <div className="w-36 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mx-auto mt-6" />

          {/* Illustration + preview cards */}
          <div className="relative mt-14 lg:mt-10 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-10 lg:gap-6 lg:min-h-[480px]">
            <div className="relative w-60 h-68 lg:w-68 lg:h-[380px] lg:mt-14 shrink-0">
              {HERO_IMAGE ? (
                <img src={HERO_IMAGE} alt="Student choosing a mentor" className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full rounded-[3rem] bg-gradient-to-br from-[#2667ff]/10 to-[#3f8efc]/10 border-2 border-white shadow-xl flex items-center justify-center">
                  <Users size={84} className="text-[#2667ff]/25" />
                </div>
              )}
              {[
                { s: 50, pos: "-top-6 left-14", d: "0s" },
                { s: 34, pos: "top-4 -left-2", d: "0.8s" },
                { s: 32, pos: "top-8 right-4", d: "1.6s" },
              ].map((q, i) => (
                <HelpCircle
                  key={i}
                  size={q.s}
                  style={{ animationDelay: q.d }}
                  className={`float-soft absolute ${q.pos} text-[#2667ff]/50`}
                />
              ))}
              <Sparkles size={16} className="absolute top-0 right-16 text-[#2667ff]/40" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl text-left relative">
              <svg className="hidden lg:block absolute inset-0 w-full h-full -z-10 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
                <path d="M0 62 C 20 40, 30 70, 50 50 S 85 60, 100 50" fill="none" stroke="#2667ff" strokeOpacity="0.25" strokeWidth="0.4" strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
              </svg>
              {preview.map((m, i) => (
                <div key={m.id} className={`${tilt[i]} transition-transform`}>
                  <div
                    onClick={() => book(m)}
                    className="bg-white rounded-3xl border border-zinc-100 shadow-xl overflow-hidden cursor-pointer hover:border-[#2667ff]/30 transition-all"
                  >
                    <div className="relative">
                      <Cover mentor={m} className="h-20" />
                      <div className="absolute left-4 -bottom-7"><Avatar mentor={m} size="w-14 h-14" text="text-base" /></div>
                      <div className="absolute right-4 -bottom-4"><CollegeLogo mentor={m} size="w-9 h-9" /></div>
                    </div>
                    <div className="pt-9 px-4 pb-3">
                      <p className="flex items-center gap-1 text-sm font-black text-zinc-900 truncate">
                        {m.name} <BadgeCheck size={13} className="text-[#2667ff] shrink-0" />
                      </p>
                      <p className="text-[11px] font-bold text-zinc-700 mt-0.5 truncate">{m.college}</p>
                      <p className="text-[10px] text-zinc-400 font-medium truncate">{m.campus}</p>
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {m.expertise.slice(0, 2).map((t) => (
                          <span key={t} className="border border-zinc-200 text-zinc-500 text-[9px] font-bold px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-zinc-100 px-4 py-2.5 flex items-center justify-between bg-zinc-50/40">
                      <div>
                        <p className="text-[7px] font-black uppercase tracking-[0.2em] text-zinc-400">From</p>
                        <p className="text-xs font-black text-zinc-900">Rs. {m.price}</p>
                      </div>
                      <button className="flex items-center gap-1 bg-zinc-900 text-white px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-[#2667ff] transition-all">
                        Book <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════ TRUST STRIP ══════════════ */}
        <section className="mt-14 lg:mt-6 mb-20">
          <div className="bg-white/80 backdrop-blur rounded-[2.5rem] border border-zinc-100 shadow-lg p-6 md:p-7 grid md:grid-cols-3 gap-6">
            {TRUST.map(({ icon: Icon, title, text, wrap, color }) => (
              <div key={title} className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${wrap}`}>
                  <Icon size={20} className={color} />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight text-zinc-900">{title}</h3>
                  <p className="text-xs text-zinc-500 font-medium mt-0.5">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════ FIND YOUR RIGHT MENTOR ══════════════ */}
        <section className="pb-28">
          <div className="mb-8">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border w-fit mb-4 bg-[#2667ff]/10 border-[#2667ff]/20 text-[#2667ff]">
              <div className="w-1.5 h-1.5 rounded-full bg-[#2667ff]" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Mentors</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.95]">
              Find Your{" "}
              <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent">Right Mentor</span>
            </h2>
            <p className="text-zinc-500 text-sm lg:text-base font-medium max-w-xl mt-4 leading-relaxed">
              Filter by college, expertise, language, or price to connect with the perfect senior for 1:1 guidance.
            </p>
            <div className="w-24 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-4" />
          </div>

          {/* Filter bar */}
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-lg divide-y lg:divide-y-0 lg:divide-x divide-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-stretch lg:divide-x divide-zinc-100">
              <div className="relative flex-[1.4] min-w-0">
                <Search size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by mentor or college..."
                  className="w-full bg-transparent pl-12 pr-5 py-4 text-xs font-bold text-zinc-900 placeholder:text-zinc-400 placeholder:font-medium outline-none"
                />
              </div>
              <FilterSelect
                icon={Building2}
                value={college}
                onChange={(v) => { setCollege(v); setCampus(""); }}
                options={colleges}
                placeholder="All Colleges"
              />
              <FilterSelect
                icon={Building2}
                value={campus}
                onChange={setCampus}
                options={campuses}
                placeholder={college ? "All Campuses" : "Select College First"}
                disabled={!college}
              />
              <FilterSelect
                icon={Briefcase}
                value={expertise}
                onChange={setExpertise}
                options={allExpertise}
                placeholder="Any Expertise"
              />
              <FilterSelect
                icon={Globe}
                value={language}
                onChange={setLanguage}
                options={allLanguages}
                placeholder="Any Language"
              />
              <FilterSelect
                icon={IndianRupee}
                value={maxPrice}
                onChange={setMaxPrice}
                options={PRICE_OPTIONS}
                placeholder="Any Price"
              />
            </div>
          </div>

          {/* Count */}
          <div className="flex items-center justify-between flex-wrap gap-3 mt-8 mb-5 px-1">
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-zinc-500">
              Showing <span className="text-zinc-900">{filtered.length}</span> mentors
            </p>
            {hasFilters && (
              <button onClick={reset} className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#2667ff] hover:text-zinc-900 transition-colors">
                <X size={11} /> Clear all
              </button>
            )}
          </div>

          {/* Compact Grid */}
          {filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((m) => <MentorCard key={m.id} mentor={m} onBook={book} />)}
            </div>
          ) : (
            <div className="text-center py-16 bg-zinc-50 rounded-3xl border border-dashed border-zinc-200">
              <Users className="mx-auto mb-3 text-zinc-300" size={36} />
              <p className="text-zinc-500 font-bold text-sm mb-3">No mentors match your filters.</p>
              <button onClick={reset} className="text-[#2667ff] font-black uppercase text-[10px] tracking-widest hover:underline">
                Clear all filters
              </button>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
