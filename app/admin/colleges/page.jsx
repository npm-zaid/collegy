"use client";

import { useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiAddLine,
  RiRefreshLine,
  RiDeleteBin6Line,
  RiEyeLine,
  RiPencilLine,
  RiMapPinLine,
  RiGraduationCapLine,
  RiLineChartLine,
  RiStarFill,
  RiCloseLine,
  RiAlertLine,
  RiLoader4Line,
  RiSearchLine,
  RiBookOpenLine,
  RiBuilding2Line,
  RiExternalLinkLine,
  RiArrowRightLine,
  RiImageLine,
} from "react-icons/ri";
import { PageHeader, ToastProvider, useToast } from "../../../admin-compo/AdminUi";
import { getToken } from "../../../lib/auth";
import CollegeForm from "../../../admin-compo/CollegeForm";

const API = "https://finale-beacon-backend.vercel.app";

const fmtPkg = (pkg) => (pkg?.amount > 0 ? `${pkg.amount} ${pkg.unit || "LPA"}` : null);
const imgUrl = (filename) => (filename?.startsWith("http") ? filename : `${API}/uploads/colleges/${filename}`);

function DeleteDialog({ college, onConfirm, onClose, loading }) {
  if (!college) return null;
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-[26px] border border-slate-200/75 shadow-2xl w-full max-w-sm p-7 flex flex-col gap-5">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto">
          <RiAlertLine size={26} className="text-rose-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#181A1F]">Delete College?</p>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            <span className="font-bold text-slate-700">{college.collegeName}</span> and all its data will be permanently removed.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2.5 rounded-full border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-full transition-all disabled:opacity-60 cursor-pointer"
          >
            {loading ? <RiLoader4Line size={14} className="animate-spin" /> : <RiDeleteBin6Line size={14} />}
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ViewDrawer({ college: c, onClose, onEdit, onDelete }) {
  const [imgError, setImgError] = useState(false);
  if (!c) return null;
  const cover = c.media?.images?.[0];

  return (
    <div className="fixed inset-0 z-[200] flex">
      <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-lg h-full bg-white shadow-2xl flex flex-col overflow-hidden md:rounded-l-[28px]">
        <div className="relative h-52 bg-gradient-to-br from-[#181A1F] to-slate-900 shrink-0">
          {cover && !imgError ? (
            <img
              src={imgUrl(cover.filename)}
              alt={cover.originalName || c.collegeName}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
              <RiImageLine size={32} />
              <span className="text-xs">No image</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h2 className="text-white text-lg font-bold leading-tight capitalize">{c.collegeName}</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <RiMapPinLine size={12} className="text-white/75" />
              <span className="text-white/85 text-xs">
                {[c.location?.city, c.location?.state].filter(Boolean).join(", ") || "Location unknown"}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
          >
            <RiCloseLine size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            {c.nirfRanking?.overallRank > 0 && (
              <span className="px-3 py-1 bg-[#EEF3FF] text-[#2667ff] text-[11px] font-bold rounded-full">
                NIRF #{c.nirfRanking.overallRank}
              </span>
            )}
            {c.collegeRatings?.averageRating > 0 && (
              <span className="px-3 py-1 bg-amber-50 text-amber-600 text-[11px] font-bold rounded-full flex items-center gap-1">
                <RiStarFill size={11} className="text-amber-500" /> {c.collegeRatings.averageRating}/5
              </span>
            )}
            {c.placement?.placementPercentage > 0 && (
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full">
                {c.placement.placementPercentage}% Placed
              </span>
            )}
            {c.establishedYear > 0 && (
              <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[11px] font-bold rounded-full">
                Est. {c.establishedYear}
              </span>
            )}
          </div>

          <div className="bg-[#F7F8FB] rounded-2xl p-4 flex flex-col gap-3 border border-slate-200/60">
            {[
              ["College ID", c.collegeId || "—"],
              ["College Type", c.collegeType || "—"],
              ["Annual Fees", c.annualFees > 0 ? `₹${(c.annualFees / 100000).toFixed(c.annualFees % 100000 === 0 ? 0 : 1)}L` : "—"],
              ["Study Modes", c.modes?.length > 0 ? c.modes.join(", ") : "—"],
              ["Exams Accepted", c.exams?.length > 0 ? c.exams.join(", ") : "—"],
              ["Address", [c.location?.address, c.location?.city, c.location?.state, c.location?.pincode].filter(Boolean).join(", ") || "—"],
              ["NIRF Rank", c.nirfRanking?.overallRank > 0 ? `#${c.nirfRanking.overallRank} (${c.nirfRanking.year})` : "—"],
              ["Rating", c.collegeRatings?.averageRating > 0 ? `${c.collegeRatings.averageRating}/5 (${c.collegeRatings.totalReviews} reviews)` : "—"],
              ["Placement", c.placement?.placementPercentage > 0 ? `${c.placement.placementPercentage}% (${c.placement.year})` : "—"],
              ["Highest Pkg", fmtPkg(c.placement?.highestPackage) || "—"],
              ["Average Pkg", fmtPkg(c.placement?.averagePackage) || "—"],
              ["Median Pkg", fmtPkg(c.placement?.medianPackage) || "—"],
              ["Companies", c.placement?.companiesVisited?.length > 0 ? `${c.placement.companiesVisited.length} companies` : "—"],
              ["Courses", c.courses?.length > 0 ? `${c.courses.length} courses` : "—"],
              ["Reviews", c.reviews?.length > 0 ? `${c.reviews.length} reviews` : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">{label}</span>
                <span className="text-xs font-semibold text-slate-700 text-right">{value}</span>
              </div>
            ))}
          </div>

          {c.description && (
            <div className="bg-[#F7F8FB] rounded-2xl p-4 border border-slate-200/60">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">About</p>
              <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
            </div>
          )}

          {c.media?.images?.length > 1 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">All Images</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {c.media.images.map((img, i) => (
                  <img
                    key={i}
                    src={imgUrl(img.filename)}
                    alt={img.originalName}
                    className="h-20 w-28 object-cover rounded-xl shrink-0 border border-slate-200"
                  />
                ))}
              </div>
            </div>
          )}

          {c.courses?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Courses</p>
              <div className="flex flex-col gap-1.5">
                {c.courses.map((course, i) => (
                  <div key={i} className="flex items-center justify-between px-3.5 py-2.5 bg-[#F7F8FB] rounded-xl border border-slate-200/60">
                    <div className="flex items-center gap-2">
                      <RiBookOpenLine size={13} className="text-[#2667ff]" />
                      <span className="text-xs font-bold text-slate-700">{course.courseName}</span>
                      {course.degreeType && <span className="text-[10px] text-slate-400">{course.degreeType}</span>}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      {course.durationYears > 0 && <span>{course.durationYears}yr</span>}
                      {course.seatIntake > 0 && <span>{course.seatIntake} seats</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {c.placement?.companiesVisited?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Companies Visited</p>
              <div className="flex flex-wrap gap-1.5">
                {c.placement.companiesVisited.map((co, i) => (
                  <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full">
                    {co.companyName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {c.media?.videoLink && (
            <a
              href={c.media.videoLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-[#2667ff] text-xs font-bold hover:underline"
            >
              <RiExternalLinkLine size={14} /> Watch College Video
            </a>
          )}
        </div>

        <div className="shrink-0 p-4 border-t border-slate-100 flex gap-3">
          <button
            onClick={() => { onClose(); onEdit(c); }}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#2667ff] hover:bg-[#1a52db] text-white text-xs font-bold rounded-full transition-all cursor-pointer"
          >
            <RiPencilLine size={14} /> Edit College
          </button>
          <button
            onClick={() => { onClose(); onDelete(c); }}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-full transition-all cursor-pointer"
          >
            <RiDeleteBin6Line size={14} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function EditDrawer({ college, onClose, onSaved, toast }) {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!college) return null;

  const handleSubmit = async (fd) => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/colleges/${college._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(`${data.errors?.join(", ") || data.message || "Update failed"}`, "error");
        return;
      }
      setSaved(true);
      toast(`${data.data.collegeName} updated!`, "success");
      setTimeout(() => { setSaved(false); onSaved(data.data); onClose(); }, 1000);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex">
      <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm" onClick={() => !loading && onClose()} />
      <div className="relative ml-auto w-full max-w-3xl h-full bg-[#F7F8FB] shadow-2xl flex flex-col overflow-hidden md:rounded-l-[28px]">
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-slate-200/75 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0">
              <RiPencilLine size={16} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-[#181A1F]">Edit College</h2>
              <p className="text-xs text-slate-400 capitalize truncate">{college.collegeName}</p>
            </div>
          </div>
          <button
            onClick={() => !loading && onClose()}
            className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-500 hover:bg-[#181A1F] hover:text-white transition-all cursor-pointer"
          >
            <RiCloseLine size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <CollegeForm
            mode="edit"
            initialData={college}
            existingImages={college.media?.images || []}
            onSubmit={handleSubmit}
            onBack={onClose}
            loading={loading}
            saved={saved}
            toast={toast}
          />
        </div>
      </div>
    </div>
  );
}

function CollegeCard({ college: c, onView, onEdit, onDelete }) {
  const cover = c.media?.images?.[0];
  const [imgError, setImgError] = useState(false);
  const avgPkg = fmtPkg(c.placement?.averagePackage);

  return (
    <div className="college-card bg-white rounded-[24px] p-3 border border-slate-200/75 shadow-[0_8px_24px_rgba(15,23,42,0.03)] hover:border-[#2667ff]/35 hover:shadow-[0_14px_32px_rgba(38,103,255,0.08)] transition-all duration-200 group flex flex-col">
      {/* Inset Rounded Image */}
      <div className="relative h-44 rounded-[18px] bg-gradient-to-br from-slate-100 to-slate-200 shrink-0 overflow-hidden">
        {cover && !imgError ? (
          <img
            src={imgUrl(cover.filename)}
            alt={cover.originalName || c.collegeName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
            <RiGraduationCapLine size={32} />
            <span className="text-[11px] font-semibold">No Image</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Top-left Ranking / Rating Badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {c.nirfRanking?.overallRank > 0 && (
            <span className="px-2.5 py-1 bg-[#2667ff] text-white text-[10px] font-bold rounded-full shadow-sm">
              NIRF #{c.nirfRanking.overallRank}
            </span>
          )}
          {c.collegeRatings?.averageRating > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-[#181A1F]/80 backdrop-blur-md text-white text-[11px] font-bold rounded-full">
              <RiStarFill size={11} className="text-amber-400" />
              {c.collegeRatings.averageRating}
            </span>
          )}
        </div>

        {/* Top-right Frosted Action Pills */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => onView(c)}
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-[#181A1F] text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            title="View"
          >
            <RiEyeLine size={14} />
          </button>
          <button
            onClick={() => onEdit(c)}
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-[#2667ff] text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            title="Edit"
          >
            <RiPencilLine size={14} />
          </button>
          <button
            onClick={() => onDelete(c)}
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-rose-500 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            title="Delete"
          >
            <RiDeleteBin6Line size={14} />
          </button>
        </div>

        {/* Bottom-left Type Pill */}
        {c.collegeType && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 bg-white/95 backdrop-blur-sm text-[#181A1F] text-[10px] font-bold rounded-full shadow-sm">
            {c.collegeType}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col gap-2.5 px-1.5 pt-3.5 pb-1 flex-1">
        <div>
          <h3 className="text-[15px] font-bold text-[#181A1F] leading-snug capitalize line-clamp-1">
            {c.collegeName}
          </h3>
          <div className="flex items-center justify-between gap-2 mt-1">
            <span className="flex items-center gap-1 text-[12px] text-slate-500 font-medium truncate">
              <RiMapPinLine size={12} className="text-slate-400 shrink-0" />
              <span className="truncate">
                {[c.location?.city, c.location?.state].filter(Boolean).join(", ") || "Location not set"}
              </span>
            </span>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">{c.collegeId}</span>
          </div>
        </div>

        {/* Stat Chips Row (only if extra data present) */}
        {(c.placement?.placementPercentage > 0 || c.courses?.length > 0 || c.placement?.companiesVisited?.length > 0) && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {c.placement?.placementPercentage > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full">
                <RiLineChartLine size={11} /> {c.placement.placementPercentage}% placed
              </span>
            )}
            {c.courses?.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EEF3FF] text-[#2667ff] text-[10px] font-bold rounded-full">
                <RiBookOpenLine size={11} /> {c.courses.length} courses
              </span>
            )}
            {c.placement?.companiesVisited?.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full">
                <RiBuilding2Line size={11} /> {c.placement.companiesVisited.length} cos.
              </span>
            )}
          </div>
        )}

        {/* Structured Bottom Strip */}
        <button
          onClick={() => onView(c)}
          className="mt-auto w-full bg-[#F7F8FB] hover:bg-[#EEF3FF]/70 rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer"
        >
          <div className="text-left min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {avgPkg ? "Average Package" : c.establishedYear > 0 ? "Established" : "Institute Profile"}
            </span>
            <span className="block text-[12px] font-bold text-[#181A1F] truncate">
              {avgPkg ? avgPkg : c.establishedYear > 0 ? `${c.establishedYear}` : "View Details"}
            </span>
          </div>
          <span className="w-8 h-8 rounded-full bg-white text-[#181A1F] group-hover:bg-[#2667ff] group-hover:text-white shadow-sm flex items-center justify-center shrink-0 transition-colors">
            <RiArrowRightLine size={14} />
          </span>
        </button>
      </div>
    </div>
  );
}

export default function CollegesPage() {
  const router = useRouter();
  const toast = useToast();
  const gridRef = useRef(null);

  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  const [viewTarget, setViewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchColleges = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/colleges`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Fetch failed");
      setColleges(data.data);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = getToken();
        const res = await fetch(`${API}/api/admin/colleges`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (active && res.ok && data.success) setColleges(data.data);
      } catch (err) {
        if (active) toast(err.message, "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [toast]);

  const filtered = colleges.filter((c) => {
    const matchSearch = [c.collegeName, c.location?.city, c.location?.state, c.collegeId, c.collegeType]
      .filter(Boolean)
      .some((f) => f.toLowerCase().includes(search.toLowerCase()));
    const matchType = (() => {
      if (selectedType === "All") return true;
      const t = (c.collegeType || "").toLowerCase();
      const s = selectedType.toLowerCase();
      if (s === "government" || s === "govt") return t.includes("govt") || t.includes("government");
      if (s === "private") return t.includes("private");
      if (s === "online") return t.includes("online");
      if (s === "next gen") return t.includes("next gen");
      if (s === "abroad") return t.includes("abroad");
      return t.includes(s);
    })();
    return matchSearch && matchType;
  });

  useLayoutEffect(() => {
    if (loading || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".college-card");
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.035, duration: 0.35, ease: "power3.out", clearProps: "all" }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [loading, selectedType, filtered.length]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/colleges/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Delete failed");
      setColleges((p) => p.filter((c) => c._id !== deleteTarget._id));
      toast(`${deleteTarget.collegeName} deleted`, "success");
      setDeleteTarget(null);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <ToastProvider />

      <PageHeader
        title="College List"
        subtitle={loading ? "Loading…" : `${filtered.length} of ${colleges.length} institutes`}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchColleges}
              disabled={loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all disabled:opacity-50 cursor-pointer"
            >
              <RiRefreshLine size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={() => router.push("/admin/add-college")}
              className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#1a52db] transition-colors shadow-md shadow-[#2667ff]/20 cursor-pointer"
            >
              <RiAddLine size={16} /> Add College
            </button>
          </div>
        }
      />

      {/* Unified Pill Search & Filter Toolbar */}
      <div className="bg-white rounded-[22px] border border-slate-200/75 p-2.5 mb-6 shadow-[0_6px_20px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 rounded-full bg-[#EFEFF3] px-4 py-2.5 w-full lg:max-w-sm">
          <RiSearchLine size={15} className="text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, city, state, ID…"
            className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none placeholder:text-slate-400"
          />
          {search && (
            <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-700 cursor-pointer">
              <RiCloseLine size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
          {["All", "Government", "Private", "Online", "Next Gen", "Abroad"].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedType === type
                  ? "bg-[#181A1F] text-white shadow-sm"
                  : "bg-[#F7F8FB] text-slate-600 hover:text-[#2667ff] hover:bg-[#EEF3FF]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-[24px] p-3 border border-slate-200/70 shadow-sm animate-pulse">
              <div className="h-44 rounded-[18px] bg-slate-100" />
              <div className="px-1.5 pt-3.5 pb-1 flex flex-col gap-3">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="h-11 bg-slate-100 rounded-2xl w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[24px] border border-slate-200/75">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF3FF] flex items-center justify-center mb-4">
            <RiGraduationCapLine size={30} className="text-[#2667ff]" />
          </div>
          <p className="text-base font-bold text-[#181A1F]">No colleges found</p>
          <p className="text-xs text-slate-400 mt-1">
            {search ? `No results for "${search}"` : "Add your first college to get started"}
          </p>
          {!search && (
            <button
              onClick={() => router.push("/admin/add-college")}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#2667ff] text-white text-xs font-bold rounded-full hover:bg-[#1a52db] transition-all cursor-pointer"
            >
              <RiAddLine size={15} /> Add College
            </button>
          )}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((c) => (
            <CollegeCard
              key={c._id}
              college={c}
              onView={setViewTarget}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <ViewDrawer
        college={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={(c) => { setViewTarget(null); setEditTarget(c); }}
        onDelete={(c) => { setViewTarget(null); setDeleteTarget(c); }}
      />

      <EditDrawer
        college={editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={(updated) => setColleges((p) => p.map((c) => (c._id === updated._id ? updated : c)))}
        toast={toast}
      />

      <DeleteDialog
        college={deleteTarget}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />
    </>
  );
}
