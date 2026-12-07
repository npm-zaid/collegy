"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiAddLine,
  RiDeleteBin6Line,
  RiExternalLinkLine,
  RiSearchLine,
  RiVideoLine,
  RiMicLine,
  RiGroupLine,
  RiTimeLine,
  RiLoader4Line,
} from "react-icons/ri";
import { PageHeader, ToastProvider, useToast } from "../../../admin-compo/AdminUi";
import { getWebinarsApi, deleteWebinarApi } from "../../../lib/webinarApi";

function WebinarAdminCard({ webinar, onDelete }) {
  const ref = useRef(null);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${webinar.title}"?`)) return;
    gsap.to(ref.current, {
      opacity: 0,
      x: 24,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => onDelete(webinar._id || webinar.id),
    });
  };

  const isLive = webinar.status === "LIVE";
  const isUpcoming = webinar.status === "UPCOMING";

  return (
    <div
      ref={ref}
      className="webinar-row bg-white border border-slate-200/75 rounded-[22px] p-4 sm:px-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm hover:border-[#2667ff]/35 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="w-11 h-11 rounded-full bg-[#EEF3FF] border border-[#2667ff]/15 flex items-center justify-center text-xl shrink-0">
          {webinar.icon || "🎯"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                isLive
                  ? "bg-rose-50 text-rose-600"
                  : isUpcoming
                  ? "bg-[#EEF3FF] text-[#2667ff]"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLive ? "bg-rose-500" : isUpcoming ? "bg-[#2667ff]" : "bg-slate-400"
                }`}
              />
              {webinar.status || "UPCOMING"}
            </span>
            {webinar.category && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                {webinar.category}
              </span>
            )}
          </div>
          <h3 className="font-black text-sm text-slate-900 leading-snug truncate">
            {webinar.title}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-semibold mt-1">
            <span className="flex items-center gap-1 text-slate-600">
              <RiMicLine size={12} className="text-[#2667ff]" />
              {webinar.name || webinar.host}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <RiTimeLine size={12} />
              {webinar.time || "Upcoming"}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <RiGroupLine size={12} />
              {webinar.viewers || "0 registered"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
        {webinar.url && (
          <a
            href={webinar.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F5F8] text-slate-700 text-xs font-bold hover:bg-[#EEF3FF] hover:text-[#2667ff] transition-colors"
          >
            <RiExternalLinkLine size={13} />
            Visit Link
          </a>
        )}
        <button
          onClick={handleDelete}
          title="Delete Webinar"
          className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-500 hover:bg-rose-500 hover:text-white transition-colors"
        >
          <RiDeleteBin6Line size={15} />
        </button>
      </div>
    </div>
  );
}

export default function WebinarsAdminPage() {
  const router = useRouter();
  const toast = useToast();
  const listRef = useRef(null);
  const [webinars, setWebinars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const STATUSES = ["ALL", "UPCOMING", "LIVE", "RECORDED"];

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getWebinarsApi();
        setWebinars(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered = webinars.filter((w) => {
    const matchSearch = [w.title, w.name, w.host, w.category].some((f) =>
      f?.toLowerCase().includes(search.toLowerCase())
    );
    const matchStatus = statusFilter === "ALL" || w.status?.toUpperCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  useLayoutEffect(() => {
    if (loading || !listRef.current) return;
    const rows = listRef.current.querySelectorAll(".webinar-row");
    if (!rows.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, stagger: 0.035, duration: 0.32, ease: "power3.out", clearProps: "all" }
      );
    }, listRef);
    return () => ctx.revert();
  }, [loading, statusFilter, filtered.length]);

  const handleDelete = async (id) => {
    try {
      await deleteWebinarApi(id);
      setWebinars((prev) => prev.filter((w) => (w._id || w.id) !== id));
      toast("Webinar deleted", "success");
    } catch (err) {
      console.error(err);
      toast("Failed to delete webinar", "error");
    }
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Live & Upcoming Webinars"
        subtitle={`${webinars.length} webinars registered in the database`}
        action={
          <button
            onClick={() => router.push("/admin/add-webinar")}
            className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white px-5 py-2.5 rounded-full text-xs font-black hover:bg-[#1a52db] transition-colors shadow-md shadow-[#2667ff]/20"
          >
            <RiAddLine size={16} /> Add Webinar
          </button>
        }
      />

      {/* Pill Search + Status pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5 rounded-full bg-[#EFEFF3] border border-slate-200/60 px-4 py-2.5 w-full sm:max-w-sm">
          <RiSearchLine size={15} className="text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by title, speaker, or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                statusFilter === s
                  ? "bg-[#181A1F] text-white shadow-sm"
                  : "bg-white border border-slate-200/80 text-slate-600 hover:border-[#2667ff]/40 hover:text-[#2667ff]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <RiLoader4Line className="animate-spin text-[#2667ff]" size={32} />
        </div>
      ) : (
        <div ref={listRef} className="flex flex-col gap-3">
          {filtered.length > 0 ? (
            filtered.map((w, i) => (
              <WebinarAdminCard
                key={w._id || w.id || i}
                webinar={w}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div className="text-center py-20 text-slate-400 bg-white border border-slate-200/75 rounded-[24px]">
              <RiVideoLine size={36} className="mx-auto mb-3 text-slate-300" />
              <p className="font-bold text-sm text-slate-600">No webinars found.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                }}
                className="mt-3 text-[#2667ff] text-xs font-bold hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
