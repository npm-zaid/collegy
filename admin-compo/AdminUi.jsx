"use client";

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import {
  RiSearchLine,
  RiCloseLine,
  RiArrowRightUpLine,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiPulseLine,
} from "react-icons/ri";

// ─── DESIGN TOKENS (Aligned to #2667ff + #181A1F theme) ─────────────────────
const C = {
  blue:   { solid: "#2667ff", tint: "bg-[#EEF3FF]", text: "text-[#2667ff]", border: "border-slate-200/80", badge: "bg-[#EEF3FF] text-[#2667ff]", dot: "bg-[#2667ff]" },
  green:  { solid: "#059669", tint: "bg-emerald-50", text: "text-emerald-600", border: "border-slate-200/80", badge: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  amber:  { solid: "#d97706", tint: "bg-amber-50", text: "text-amber-600", border: "border-slate-200/80", badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  rose:   { solid: "#e11d48", tint: "bg-rose-50", text: "text-rose-600", border: "border-slate-200/80", badge: "bg-rose-50 text-rose-600", dot: "bg-rose-500" },
  purple: { solid: "#181A1F", tint: "bg-slate-100", text: "text-slate-700", border: "border-slate-200/80", badge: "bg-slate-100 text-slate-700", dot: "bg-[#181A1F]" },
  gray:   { solid: "#64748b", tint: "bg-slate-100", text: "text-slate-500", border: "border-slate-200/80", badge: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

const ease = "power3.out";
const easeBack = "back.out(1.6)";

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export function StatCard({
  icon, value, label, change, changeType = "up", colorClass = "blue", delay = 0, onClick,
}) {
  const ref = useRef(null);
  const c = C[colorClass] || C.blue;

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: easeBack, delay, clearProps: "all" }
      );
    });
    return () => ctx.revert();
  }, [delay]);

  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-[22px] bg-white border border-slate-200/75 p-5 shadow-sm transition-all duration-200 hover:border-[#2667ff]/35 hover:shadow-md hover:-translate-y-0.5 ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
          {label}
        </span>
        <span className="w-7 h-7 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-400 group-hover:bg-[#EEF3FF] group-hover:text-[#2667ff] transition-colors">
          <RiArrowRightUpLine size={14} />
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-3xl font-black tracking-tight text-slate-900 leading-none">{value}</div>
          {change && (
            <div className={`mt-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.badge}`}>
              {changeType === "up" ? <RiArrowUpSLine size={12} /> : <RiArrowDownSLine size={12} />}
              {change}
            </div>
          )}
        </div>

        <div
          className="flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm shrink-0"
          style={{ backgroundColor: c.solid }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE HEADER ─────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 font-medium sm:text-sm">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// ─── CHIP / BADGE ─────────────────────────────────────────────────────────────
export function Chip({ label, color = "gray" }) {
  const c = C[color] || C.gray;
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${c.badge} ${c.border}`}>
      {label}
    </span>
  );
}

// ─── BTN ─────────────────────────────────────────────────────────────────────
const BTN_SIZE = {
  sm: "px-3 py-1.5 text-[10px]",
  md: "px-4 py-2 text-[11px]",
  lg: "px-6 py-2.5 text-[12px]",
};
const BTN_VARIANT = {
  primary: "bg-[#2667ff] text-white hover:bg-[#1a52db] border-transparent shadow-sm shadow-[#2667ff]/20",
  ghost:   "bg-white text-slate-600 hover:bg-slate-50 border-slate-200",
  danger:  "bg-rose-600 text-white hover:bg-rose-700 border-transparent shadow-sm shadow-rose-200",
  success: "bg-emerald-600 text-white hover:bg-emerald-700 border-transparent shadow-sm shadow-emerald-200",
  amber:   "bg-amber-500 text-white hover:bg-amber-600 border-transparent shadow-sm shadow-amber-200",
  outline: "bg-transparent text-[#2667ff] hover:bg-[#EEF3FF] border-[#2667ff]/25",
};

export function Btn({ children, onClick, variant = "primary", size = "md", className = "", disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex items-center gap-1.5 rounded-xl border font-bold uppercase tracking-wider
        transition-all duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-40
        ${BTN_SIZE[size] || BTN_SIZE.md}
        ${BTN_VARIANT[variant] || BTN_VARIANT.primary}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

// ─── TABLE WRAPPER + STAGGER ─────────────────────────────────────────────────
export function TableBody({ children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const rows = ref.current.querySelectorAll("tr");
    if (!rows.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease,
          stagger: { each: 0.035, from: "start" },
          clearProps: "transform",
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [children]);

  return <tbody ref={ref}>{children}</tbody>;
}

export function TableWrap({ searchPlaceholder, onSearch, headers, children }) {
  return (
    <div className="space-y-3">
      {onSearch && (
        <div className="flex items-center gap-2.5 rounded-full bg-[#EFEFF3] border border-slate-200/60 px-4 py-2.5 max-w-md">
          <RiSearchLine size={15} className="shrink-0 text-slate-400" />
          <input
            type="text"
            placeholder={searchPlaceholder || "Search…"}
            onChange={(e) => onSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-2.5 text-sm">
          <thead>
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-5 pb-1 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <TableBody>{children}</TableBody>
        </table>
      </div>
    </div>
  );
}

export function AnimRow({ children }) {
  return (
    <tr className="group transition-all duration-150 [&>td]:bg-white [&>td]:border-y [&>td]:border-slate-200/75 [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r [&>td]:py-3.5 [&>td]:px-5 hover:[&>td]:border-[#2667ff]/35 hover:[&>td]:bg-[#FAFBFD]">
      {children}
    </tr>
  );
}

// ─── FORM CARD ────────────────────────────────────────────────────────────────
export function FormCard({ title, children, index = 0, color = "blue" }) {
  const ref = useRef(null);
  const c = C[color] || C.blue;

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.4, ease, delay: index * 0.08, clearProps: "transform" }
      );
    });
    return () => ctx.revert();
  }, [index]);

  return (
    <div
      ref={ref}
      className={`mb-5 overflow-hidden rounded-[24px] border ${c.border} bg-white p-6 shadow-sm sm:p-7`}
    >
      {title && (
        <div className={`mb-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[.18em] ${c.text}`}>
          <RiPulseLine size={12} />
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

export function FormGroup({ label, children, full = false }) {
  return (
    <div className={full ? "col-span-full" : ""}>
      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-[.12em] text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputBase = `
  w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5
  text-[13px] font-medium text-slate-800 outline-none
  placeholder:text-slate-300 transition-all duration-150
  focus:border-[#2667ff] focus:ring-2 focus:ring-[#2667ff]/15
`;

export function Input({ placeholder, type = "text", value, onChange, id }) {
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={inputBase}
    />
  );
}

export function Select({ options, value, onChange, placeholder }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`${inputBase} cursor-pointer appearance-none`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
          {typeof o === "string" ? o : o.label}
        </option>
      ))}
    </select>
  );
}

export function Textarea({ placeholder, value, onChange, rows = 4 }) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className={`${inputBase} resize-y`}
    />
  );
}

export function TagsInput({ tags, setTags, placeholder }) {
  const [val, setVal] = useState("");
  const inputRef = useRef(null);

  const addTag = useCallback(() => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) setTags([...tags, trimmed]);
    setVal("");
  }, [val, tags, setTags]);

  const handleKey = (e) => {
    if (e.key === "Enter") { e.preventDefault(); addTag(); }
    if (e.key === "Backspace" && !val && tags.length) setTags(tags.slice(0, -1));
  };

  return (
    <div
      className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 transition-all duration-150 focus-within:border-[#2667ff] focus-within:ring-2 focus-within:ring-[#2667ff]/15 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-lg bg-[#EEF3FF] px-2.5 py-1 text-[11px] font-bold text-[#2667ff]"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setTags(tags.filter((t) => t !== tag)); }}
            className="text-[#2667ff]/60 hover:text-[#2667ff] transition-colors"
          >
            <RiCloseLine size={12} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={handleKey}
        placeholder={tags.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[80px] bg-transparent text-[13px] font-medium text-slate-800 outline-none placeholder:text-slate-300"
      />
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, color = "blue" }) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const c = C[color] || C.blue;

  useLayoutEffect(() => {
    if (!open || !overlayRef.current || !panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, scale: 0.92, y: 16 },
        { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: easeBack, delay: 0.04 }
      );
    });
    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className={`w-full max-w-md max-h-[80vh] overflow-y-auto rounded-3xl border ${c.border} bg-white p-6 shadow-2xl sm:p-7`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: c.solid }}>
              <RiPulseLine size={16} />
            </div>
            <h3 className="text-lg font-black tracking-tight text-slate-900">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-all hover:text-slate-700"
          >
            <RiCloseLine size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ModalRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
      <span className="text-[10px] font-black uppercase tracking-[.1em] text-slate-400">{label}</span>
      <span className="text-[13px] font-semibold text-slate-700">{value}</span>
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
let _toastFn = null;

export function useToast() {
  return useCallback((msg, type = "info") => _toastFn?.(msg, type), []);
}

const TOAST_STYLES = {
  info:    "bg-[#2667ff] text-white",
  success: "bg-emerald-600 text-white",
  error:   "bg-rose-600 text-white",
  warning: "bg-amber-500 text-white",
};

export function ToastProvider() {
  const [toast, setToast] = useState(null);
  const ref = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    _toastFn = (msg, type = "info") => {
      clearTimeout(timerRef.current);
      setToast({ msg, type });
    };
    return () => { _toastFn = null; };
  }, []);

  useLayoutEffect(() => {
    if (!toast || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: 16, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: easeBack }
      );
    });
    timerRef.current = setTimeout(() => {
      if (!ref.current) return;
      gsap.to(ref.current, {
        y: 10,
        opacity: 0,
        duration: 0.2,
        onComplete: () => setToast(null),
      });
    }, 3000);
    return () => {
      clearTimeout(timerRef.current);
      ctx.revert();
    };
  }, [toast]);

  if (!toast) return null;
  return (
    <div
      ref={ref}
      className={`fixed bottom-6 right-6 z-[999] flex items-center gap-2 rounded-2xl px-5 py-3 text-[13px] font-bold shadow-xl ${TOAST_STYLES[toast.type] || TOAST_STYLES.info}`}
    >
      {toast.msg}
    </div>
  );
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, message }) {
  return (
    <div className="text-center py-16 text-slate-400">
      <div className="text-3xl mb-3 flex justify-center">{icon}</div>
      <p className="font-bold text-sm text-slate-500">{message || "No results found."}</p>
    </div>
  );
}
