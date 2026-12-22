"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";
import {
  RiSaveLine,
  RiRestartLine,
  RiCheckboxCircleLine,
  RiUploadCloud2Line,
  RiCloseLine,
  RiImageAddLine,
  RiAddLine,
  RiDeleteBin6Line,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiGraduationCapLine,
  RiBuilding2Line,
  RiMapPinLine,
  RiBarChartLine,
  RiStarFill,
  RiMessage3Line,
  RiLineChartLine,
  RiBookOpenLine,
  RiFileTextLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiCheckLine,
} from "react-icons/ri";
import { FormGroup, Input, Select, Textarea, Btn } from "./AdminUi";

const API = "https://finale-beacon-backend.vercel.app";

// ── Static options ──────────────────────────────────────────────────────────────
export const DEGREE_TYPES = [
  "UG", "PG", "UG/PG", "Doctorate",
  "B.Tech", "M.Tech", "B.E.", "M.E.", "BCA", "MCA", "Diploma", "MFA", "MLIB", "BLIB",
  "BBA", "MBA", "B.Com", "M.Com", "BMS", "PGDM",
  "MBBS", "BDS", "BAMS", "BHMS", "B.Pharm", "M.Pharm", "BPT",
  "B.Sc", "M.Sc", "Ph.D",
  "B.A.", "M.A.", "BSW", "MSW", "BJMC",
  "LLB", "LLM",
  "B.Arch", "M.Arch", "B.Des", "M.Des", "BFA",
  "B.Ed", "M.Ed", "BA B.Ed", "B.Sc B.Ed",
  "BBA LLB", "BA LLB", "B.Com LLB", "B.Sc LLB", "B.Tech LLB",
  "BBA + MBA", "B.Com + MBA", "B.Sc + M.Sc", "B.Tech + M.Tech", "B.A. + M.A.", "Integrated Ph.D",
];

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
export const SECTORS = ["IT/Software", "Finance/Banking", "Core Engineering", "Consulting", "FMCG", "Healthcare", "Government/PSU", "Research", "Other"];
export const CURRENCIES = ["INR", "USD", "EUR", "GBP"];
export const PACKAGE_UNITS = ["LPA", "CPA", "per month"];

// ── Empty templates ─────────────────────────────────────────────────────────────
export const emptyCourse = () => ({
  courseId: "", courseName: "", degreeType: "", durationYears: "", description: "",
  fees: { totalFees: "", currency: "INR", yearlyFees: "" }, seatIntake: "",
  rankRequired: {
    general: { minRank: "", maxRank: "" }, obc: { minRank: "", maxRank: "" },
    sc: { minRank: "", maxRank: "" }, st: { minRank: "", maxRank: "" },
  },
});

export const emptyCompany = () => ({
  companyId: "", companyName: "", logo: "", sector: "",
  highestPackageOffered: { amount: "", currency: "INR", unit: "LPA" },
  averagePackageOffered: { amount: "", currency: "INR", unit: "LPA" },
  medianPackageOffered: { amount: "", currency: "INR", unit: "LPA" },
});

export const emptyReview = () => ({
  reviewId: "", userId: "", userName: "", rating: "", comment: "",
});

export const EMPTY_FORM = {
  collegeId: "", collegeName: "", establishedYear: "", description: "",
  collegeType: "", annualFees: "", modes: [],
  country: "India", state: "", city: "", address: "", pincode: "", latitude: "", longitude: "",
  nirfOverallRank: "", nirfYear: new Date().getFullYear(),
  videoLink: "",
  placementPercentage: "", placementYear: new Date().getFullYear(),
  highestPackageAmount: "", highestPackageCurrency: "INR", highestPackageUnit: "LPA",
  averagePackageAmount: "", averagePackageCurrency: "INR", averagePackageUnit: "LPA",
  medianPackageAmount: "", medianPackageCurrency: "INR", medianPackageUnit: "LPA",
  averageRating: "", totalReviews: "",
};

/** Flatten a college document into the flat form shape */
export const collegeToForm = (c) => ({
  collegeId: c.collegeId || "",
  collegeName: c.collegeName || "",
  collegeType: c.collegeType || "",
  annualFees: c.annualFees || "",
  modes: c.modes || [],
  establishedYear: c.establishedYear || "",
  description: c.description || "",
  country: c.location?.country || "India",
  state: c.location?.state || "",
  city: c.location?.city || "",
  address: c.location?.address || "",
  pincode: c.location?.pincode || "",
  latitude: c.location?.coordinates?.latitude || "",
  longitude: c.location?.coordinates?.longitude || "",
  nirfOverallRank: c.nirfRanking?.overallRank || "",
  nirfYear: c.nirfRanking?.year || new Date().getFullYear(),
  videoLink: c.media?.videoLink || "",
  placementPercentage: c.placement?.placementPercentage || "",
  placementYear: c.placement?.year || new Date().getFullYear(),
  highestPackageAmount: c.placement?.highestPackage?.amount || "",
  highestPackageCurrency: c.placement?.highestPackage?.currency || "INR",
  highestPackageUnit: c.placement?.highestPackage?.unit || "LPA",
  averagePackageAmount: c.placement?.averagePackage?.amount || "",
  averagePackageCurrency: c.placement?.averagePackage?.currency || "INR",
  averagePackageUnit: c.placement?.averagePackage?.unit || "LPA",
  medianPackageAmount: c.placement?.medianPackage?.amount || "",
  medianPackageCurrency: c.placement?.medianPackage?.currency || "INR",
  medianPackageUnit: c.placement?.medianPackage?.unit || "LPA",
  averageRating: c.collegeRatings?.averageRating || "",
  totalReviews: c.collegeRatings?.totalReviews || "",
});

/** Build FormData from flat form + arrays */
export const buildFormData = ({ form, courses, exams, companies, reviews, imageFiles }) => {
  const fd = new FormData();
  fd.append("collegeId", form.collegeId.trim());
  fd.append("collegeName", form.collegeName.trim());
  fd.append("collegeType", form.collegeType || "");
  fd.append("annualFees", parseFloat(form.annualFees) || 0);
  fd.append("modes", JSON.stringify(form.modes || []));
  fd.append("establishedYear", form.establishedYear || "0");
  fd.append("description", form.description || "");
  fd.append("location", JSON.stringify({
    country: form.country || "India", state: form.state || "",
    city: form.city || "", address: form.address || "", pincode: form.pincode || "",
    coordinates: { latitude: parseFloat(form.latitude) || 0, longitude: parseFloat(form.longitude) || 0 },
  }));
  fd.append("nirfRanking", JSON.stringify({
    overallRank: parseInt(form.nirfOverallRank) || 0,
    year: parseInt(form.nirfYear) || new Date().getFullYear(),
  }));
  fd.append("videoLink", form.videoLink || "");
  imageFiles.forEach((f) => fd.append("images", f));
  fd.append("placement", JSON.stringify({
    placementPercentage: parseFloat(form.placementPercentage) || 0,
    year: parseInt(form.placementYear) || new Date().getFullYear(),
    highestPackage: { amount: parseFloat(form.highestPackageAmount) || 0, currency: form.highestPackageCurrency || "INR", unit: form.highestPackageUnit || "LPA" },
    averagePackage: { amount: parseFloat(form.averagePackageAmount) || 0, currency: form.averagePackageCurrency || "INR", unit: form.averagePackageUnit || "LPA" },
    medianPackage: { amount: parseFloat(form.medianPackageAmount) || 0, currency: form.medianPackageCurrency || "INR", unit: form.medianPackageUnit || "LPA" },
    companiesVisited: companies.map((c) => ({
      companyId: c.companyId || "", companyName: c.companyName || "", logo: c.logo || "", sector: c.sector || "",
      highestPackageOffered: { amount: parseFloat(c.highestPackageOffered.amount) || 0, currency: c.highestPackageOffered.currency || "INR", unit: c.highestPackageOffered.unit || "LPA" },
      averagePackageOffered: { amount: parseFloat(c.averagePackageOffered.amount) || 0, currency: c.averagePackageOffered.currency || "INR", unit: c.averagePackageOffered.unit || "LPA" },
      medianPackageOffered: { amount: parseFloat(c.medianPackageOffered.amount) || 0, currency: c.medianPackageOffered.currency || "INR", unit: c.medianPackageOffered.unit || "LPA" },
    })),
  }));
  fd.append("courses", JSON.stringify(courses.map((c) => ({
    courseId: c.courseId || "", courseName: c.courseName || "", degreeType: c.degreeType || "",
    durationYears: parseFloat(c.durationYears) || 0, description: c.description || "",
    fees: { totalFees: parseFloat(c.fees.totalFees) || 0, currency: c.fees.currency || "INR", yearlyFees: parseFloat(c.fees.yearlyFees) || 0 },
    seatIntake: parseInt(c.seatIntake) || 0,
    rankRequired: {
      general: { minRank: parseInt(c.rankRequired.general.minRank) || 0, maxRank: parseInt(c.rankRequired.general.maxRank) || 0 },
      obc: { minRank: parseInt(c.rankRequired.obc.minRank) || 0, maxRank: parseInt(c.rankRequired.obc.maxRank) || 0 },
      sc: { minRank: parseInt(c.rankRequired.sc.minRank) || 0, maxRank: parseInt(c.rankRequired.sc.maxRank) || 0 },
      st: { minRank: parseInt(c.rankRequired.st.minRank) || 0, maxRank: parseInt(c.rankRequired.st.maxRank) || 0 },
    },
    courseRatings: { averageRating: 0, totalReviews: 0 },
  }))));
  fd.append("exams", JSON.stringify(exams || []));
  fd.append("collegeRatings", JSON.stringify({ averageRating: parseFloat(form.averageRating) || 0, totalReviews: parseInt(form.totalReviews) || 0 }));
  fd.append("reviews", JSON.stringify(reviews.map((r) => ({
    reviewId: r.reviewId || "", userId: r.userId || "", userName: r.userName || "",
    rating: parseFloat(r.rating) || 0, comment: r.comment || "",
    createdAt: new Date().toISOString(),
  }))));
  return fd;
};

// ── Internal helpers ────────────────────────────────────────────────────────────
function deepSet(obj, path, value) {
  const u = JSON.parse(JSON.stringify(obj));
  const keys = path.split(".");
  let ref = u;
  for (let i = 0; i < keys.length - 1; i++) ref = ref[keys[i]];
  ref[keys[keys.length - 1]] = value;
  return u;
}

// ── Shared UI primitives ────────────────────────────────────────────────────────
export function SectionDivider({ icon: Icon, label, color = "#2667ff" }) {
  return (
    <div className="flex items-center gap-2.5 mb-4 mt-1">
      <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: color + "16" }}>
        <Icon size={14} style={{ color }} />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color }}>{label}</span>
      <div className="flex-1 h-px bg-slate-100" />
    </div>
  );
}

export function PackageRow({ label, amount, currency, unit, onAmount, onCurrency, onUnit }) {
  return (
    <div className="grid grid-cols-12 gap-2.5 items-end bg-[#F7F8FB] p-3.5 rounded-2xl border border-slate-200/60">
      <div className="col-span-12 sm:col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1.5">{label}</label>
        <Input type="number" placeholder="0" value={amount} onChange={onAmount} />
      </div>
      <div className="col-span-6 sm:col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Currency</label>
        <Select options={CURRENCIES} value={currency} onChange={onCurrency} placeholder="INR" />
      </div>
      <div className="col-span-6 sm:col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Unit</label>
        <Select options={PACKAGE_UNITS} value={unit} onChange={onUnit} placeholder="LPA" />
      </div>
    </div>
  );
}

function RankRangeRow({ category, data, onChange }) {
  const label = { general: "General", obc: "OBC", sc: "SC", st: "ST" }[category];
  return (
    <div className="grid grid-cols-12 gap-2.5 items-end">
      <div className="col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1">{label}</label>
        <div className="h-[42px] flex items-center px-3.5 bg-[#F7F8FB] rounded-xl border border-slate-200/70 text-[12px] font-bold text-slate-500">
          {label}
        </div>
      </div>
      <div className="col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1">Min Rank</label>
        <Input type="number" placeholder="1" value={data.minRank} onChange={(e) => onChange(category, "minRank", e.target.value)} />
      </div>
      <div className="col-span-4">
        <label className="block text-[11px] font-bold text-slate-500 mb-1">Max Rank</label>
        <Input type="number" placeholder="500" value={data.maxRank} onChange={(e) => onChange(category, "maxRank", e.target.value)} />
      </div>
    </div>
  );
}

// ── CourseCard ──────────────────────────────────────────────────────────────────
function CourseCard({ course, index, onChange, onRemove }) {
  const [open, setOpen] = useState(index === 0);
  const set = (path, val) => onChange(index, deepSet(course, path, val));
  return (
    <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-[0_4px_14px_rgba(15,23,42,0.02)]">
      <div
        className="flex items-center justify-between px-4 py-3 bg-[#F7F8FB] cursor-pointer hover:bg-slate-100/80 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-full bg-[#2667ff] text-white flex items-center justify-center text-[10px] font-black shrink-0">
            {index + 1}
          </div>
          <span className="text-[13px] font-bold text-[#181A1F] truncate">
            {course.courseName || `Course ${index + 1}`}
          </span>
          {course.degreeType && (
            <span className="px-2.5 py-0.5 bg-[#EEF3FF] text-[#2667ff] text-[10px] font-bold rounded-full shrink-0">
              {course.degreeType}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
          >
            <RiDeleteBin6Line size={14} />
          </button>
          {open ? <RiArrowUpSLine size={17} className="text-slate-400" /> : <RiArrowDownSLine size={17} className="text-slate-400" />}
        </div>
      </div>
      {open && (
        <div className="p-4 sm:p-5 flex flex-col gap-4">
          <SectionDivider icon={RiBookOpenLine} label="Course Details" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="Course ID"><Input placeholder="BTECH-CS-001" value={course.courseId} onChange={(e) => set("courseId", e.target.value)} /></FormGroup>
            <FormGroup label="Course Name *"><Input placeholder="B.Tech Computer Science" value={course.courseName} onChange={(e) => set("courseName", e.target.value)} /></FormGroup>
            <FormGroup label="Degree Type"><Select options={DEGREE_TYPES} value={course.degreeType} onChange={(e) => set("degreeType", e.target.value)} placeholder="Select degree" /></FormGroup>
            <FormGroup label="Duration (Years)"><Input type="number" placeholder="4" value={course.durationYears} onChange={(e) => set("durationYears", e.target.value)} /></FormGroup>
            <FormGroup label="Seat Intake"><Input type="number" placeholder="120" value={course.seatIntake} onChange={(e) => set("seatIntake", e.target.value)} /></FormGroup>
            <FormGroup label="Description" full><Textarea rows={2} placeholder="Course overview…" value={course.description} onChange={(e) => set("description", e.target.value)} /></FormGroup>
          </div>
          <SectionDivider icon={RiBarChartLine} label="Fees" color="#059669" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormGroup label="Total Fees"><Input type="number" placeholder="800000" value={course.fees.totalFees} onChange={(e) => set("fees.totalFees", e.target.value)} /></FormGroup>
            <FormGroup label="Yearly Fees"><Input type="number" placeholder="200000" value={course.fees.yearlyFees} onChange={(e) => set("fees.yearlyFees", e.target.value)} /></FormGroup>
            <FormGroup label="Currency"><Select options={CURRENCIES} value={course.fees.currency} onChange={(e) => set("fees.currency", e.target.value)} placeholder="INR" /></FormGroup>
          </div>
          <SectionDivider icon={RiStarFill} label="Rank Required (by Category)" color="#d97706" />
          <div className="flex flex-col gap-3">
            {["general", "obc", "sc", "st"].map((cat) => (
              <RankRangeRow key={cat} category={cat} data={course.rankRequired[cat]} onChange={(c, f, v) => set(`rankRequired.${c}.${f}`, v)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── CompanyCard ─────────────────────────────────────────────────────────────────
function CompanyCard({ company, index, onChange, onRemove }) {
  const [open, setOpen] = useState(false);
  const set = (path, val) => onChange(index, deepSet(company, path, val));
  return (
    <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-[0_4px_14px_rgba(15,23,42,0.02)]">
      <div
        className="flex items-center justify-between px-4 py-3 bg-[#F7F8FB] cursor-pointer hover:bg-slate-100/80 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black shrink-0">
            {index + 1}
          </div>
          <span className="text-[13px] font-bold text-[#181A1F] truncate">
            {company.companyName || `Company ${index + 1}`}
          </span>
          {company.sector && (
            <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full shrink-0">
              {company.sector}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
          >
            <RiDeleteBin6Line size={14} />
          </button>
          {open ? <RiArrowUpSLine size={17} className="text-slate-400" /> : <RiArrowDownSLine size={17} className="text-slate-400" />}
        </div>
      </div>
      {open && (
        <div className="p-4 sm:p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup label="Company ID"><Input placeholder="GOOGL-001" value={company.companyId} onChange={(e) => set("companyId", e.target.value)} /></FormGroup>
            <FormGroup label="Company Name *"><Input placeholder="Google" value={company.companyName} onChange={(e) => set("companyName", e.target.value)} /></FormGroup>
            <FormGroup label="Sector"><Select options={SECTORS} value={company.sector} onChange={(e) => set("sector", e.target.value)} placeholder="Select sector" /></FormGroup>
            <FormGroup label="Logo URL"><Input placeholder="https://…" value={company.logo} onChange={(e) => set("logo", e.target.value)} /></FormGroup>
          </div>
          <SectionDivider icon={RiBarChartLine} label="Package Details" color="#059669" />
          <div className="flex flex-col gap-3">
            <PackageRow
              label="Highest Package"
              amount={company.highestPackageOffered.amount}
              currency={company.highestPackageOffered.currency}
              unit={company.highestPackageOffered.unit}
              onAmount={(e) => set("highestPackageOffered.amount", e.target.value)}
              onCurrency={(e) => set("highestPackageOffered.currency", e.target.value)}
              onUnit={(e) => set("highestPackageOffered.unit", e.target.value)}
            />
            <PackageRow
              label="Average Package"
              amount={company.averagePackageOffered.amount}
              currency={company.averagePackageOffered.currency}
              unit={company.averagePackageOffered.unit}
              onAmount={(e) => set("averagePackageOffered.amount", e.target.value)}
              onCurrency={(e) => set("averagePackageOffered.currency", e.target.value)}
              onUnit={(e) => set("averagePackageOffered.unit", e.target.value)}
            />
            <PackageRow
              label="Median Package"
              amount={company.medianPackageOffered.amount}
              currency={company.medianPackageOffered.currency}
              unit={company.medianPackageOffered.unit}
              onAmount={(e) => set("medianPackageOffered.amount", e.target.value)}
              onCurrency={(e) => set("medianPackageOffered.currency", e.target.value)}
              onUnit={(e) => set("medianPackageOffered.unit", e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ── ReviewCard ──────────────────────────────────────────────────────────────────
function ReviewCard({ review, index, onChange, onRemove }) {
  const [open, setOpen] = useState(false);
  const set = (k, v) => onChange(index, { ...review, [k]: v });
  return (
    <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-[0_4px_14px_rgba(15,23,42,0.02)]">
      <div
        className="flex items-center justify-between px-4 py-3 bg-[#F7F8FB] cursor-pointer hover:bg-slate-100/80 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-black shrink-0">
            {index + 1}
          </div>
          <span className="text-[13px] font-bold text-[#181A1F] truncate">
            {review.userName || `Reviewer ${index + 1}`}
          </span>
          {review.rating && (
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <RiStarFill key={s} size={11} className={s <= Number(review.rating) ? "text-amber-400" : "text-slate-200"} />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
          >
            <RiDeleteBin6Line size={14} />
          </button>
          {open ? <RiArrowUpSLine size={17} className="text-slate-400" /> : <RiArrowDownSLine size={17} className="text-slate-400" />}
        </div>
      </div>
      {open && (
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormGroup label="Review ID"><Input placeholder="REV-001" value={review.reviewId} onChange={(e) => set("reviewId", e.target.value)} /></FormGroup>
          <FormGroup label="User ID"><Input placeholder="USR-123" value={review.userId} onChange={(e) => set("userId", e.target.value)} /></FormGroup>
          <FormGroup label="User Name"><Input placeholder="Rahul Sharma" value={review.userName} onChange={(e) => set("userName", e.target.value)} /></FormGroup>
          <FormGroup label="Rating (click stars)">
            <div className="flex items-center gap-1 h-[42px]">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => set("rating", s)} className="hover:scale-110 transition-transform cursor-pointer">
                  <RiStarFill size={19} className={s <= Number(review.rating) ? "text-amber-400" : "text-slate-200"} />
                </button>
              ))}
              {review.rating && <span className="ml-1.5 text-[12px] font-bold text-amber-500">{review.rating}/5</span>}
            </div>
          </FormGroup>
          <FormGroup label="Comment" full>
            <Textarea rows={2} placeholder="Review comment…" value={review.comment} onChange={(e) => set("comment", e.target.value)} />
          </FormGroup>
        </div>
      )}
    </div>
  );
}

const SECTIONS = [
  { id: "identity", label: "Media & Identity", icon: RiBuilding2Line },
  { id: "location", label: "Location", icon: RiMapPinLine },
  { id: "placements", label: "Placements", icon: RiLineChartLine },
  { id: "academics", label: "Courses & Exams", icon: RiBookOpenLine },
  { id: "ratings", label: "Ratings & Reviews", icon: RiStarFill },
];

export default function CollegeForm({
  mode = "add",
  initialData,
  existingImages = [],
  onSubmit,
  onBack,
  loading = false,
  saved = false,
  toast,
}) {
  const fileInputRef = useRef(null);
  const panelRef = useRef(null);

  const [activeTab, setActiveTab] = useState("identity");
  const [examInput, setExamInput] = useState("");
  const [form, setForm] = useState(
    mode === "edit" && initialData ? collegeToForm(initialData) : { ...EMPTY_FORM }
  );
  const [courses, setCourses] = useState(mode === "edit" && initialData ? hydrateCourses(initialData.courses || []) : []);
  const [exams, setExams] = useState(mode === "edit" && initialData ? initialData.exams || [] : []);
  const [companies, setCompanies] = useState(mode === "edit" && initialData ? hydrateCompanies(initialData.placement?.companiesVisited || []) : []);
  const [reviews, setReviews] = useState(mode === "edit" && initialData ? hydrateReviews(initialData.reviews || []) : []);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  useLayoutEffect(() => {
    if (!panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "all" }
      );
    });
    return () => ctx.revert();
  }, [activeTab]);

  function hydrateCourses(arr) {
    return arr.map((c) => ({
      ...emptyCourse(),
      ...c,
      durationYears: c.durationYears ?? "",
      seatIntake: c.seatIntake ?? "",
      fees: { totalFees: c.fees?.totalFees ?? "", yearlyFees: c.fees?.yearlyFees ?? "", currency: c.fees?.currency || "INR" },
      rankRequired: {
        general: { minRank: c.rankRequired?.general?.minRank ?? "", maxRank: c.rankRequired?.general?.maxRank ?? "" },
        obc: { minRank: c.rankRequired?.obc?.minRank ?? "", maxRank: c.rankRequired?.obc?.maxRank ?? "" },
        sc: { minRank: c.rankRequired?.sc?.minRank ?? "", maxRank: c.rankRequired?.sc?.maxRank ?? "" },
        st: { minRank: c.rankRequired?.st?.minRank ?? "", maxRank: c.rankRequired?.st?.maxRank ?? "" },
      },
    }));
  }
  function hydrateCompanies(arr) {
    return arr.map((c) => ({
      ...emptyCompany(),
      ...c,
      highestPackageOffered: { ...emptyCompany().highestPackageOffered, ...c.highestPackageOffered },
      averagePackageOffered: { ...emptyCompany().averagePackageOffered, ...c.averagePackageOffered },
      medianPackageOffered: { ...emptyCompany().medianPackageOffered, ...c.medianPackageOffered },
    }));
  }
  function hydrateReviews(arr) {
    return arr.map((r) => ({ ...emptyReview(), ...r, rating: r.rating ?? "" }));
  }

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const compressImage = (file) =>
    new Promise((resolve) => {
      const supported = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
      if (file.type === "image/svg+xml" || file.type === "image/gif") {
        resolve(file);
        return;
      }
      if (supported.includes(file.type) && file.size <= 1.2 * 1024 * 1024) {
        resolve(file);
        return;
      }
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const MAX_DIM = 1600;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return resolve(file);
            const base = file.name.replace(/\.[^.]+$/, "");
            resolve(new File([blob], `${base}.jpg`, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.84
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });

  const handleImages = async (files) => {
    for (const rawFile of Array.from(files)) {
      if (!rawFile.type.startsWith("image/")) {
        toast?.("Only image files allowed", "warning");
        continue;
      }
      if (rawFile.size > 15 * 1024 * 1024) {
        toast?.(`${rawFile.name} exceeds 15MB`, "warning");
        continue;
      }
      const file = await compressImage(rawFile);
      if (file.size > 4 * 1024 * 1024) {
        toast?.(`${rawFile.name} stays too large (>4MB); pick a smaller file`, "warning");
        continue;
      }
      setImageFiles((p) => [...p, file]);
      const r = new FileReader();
      r.onloadend = () => setImagePreviews((p) => [...p, r.result]);
      r.readAsDataURL(file);
    }
  };
  const removeImage = (i) => {
    setImageFiles((p) => p.filter((_, x) => x !== i));
    setImagePreviews((p) => p.filter((_, x) => x !== i));
  };
  const clearImages = () => {
    setImageFiles([]);
    setImagePreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addExam = () => {
    const val = examInput.trim();
    if (!val) return;
    if (!exams.includes(val)) {
      setExams((p) => [...p, val]);
    }
    setExamInput("");
  };

  const validate = () => {
    if (!form.collegeId.trim()) {
      setActiveTab("identity");
      toast?.("College ID is required", "warning");
      return false;
    }
    if (!form.collegeName.trim()) {
      setActiveTab("identity");
      toast?.("College Name is required", "warning");
      return false;
    }
    if (!form.state) {
      setActiveTab("location");
      toast?.("State is required", "warning");
      return false;
    }
    for (const [i, c] of courses.entries()) {
      if (!c.courseName.trim()) {
        setActiveTab("academics");
        toast?.(`Course ${i + 1}: Name required`, "warning");
        return false;
      }
    }
    for (const [i, co] of companies.entries()) {
      if (!co.companyName.trim()) {
        setActiveTab("placements");
        toast?.(`Company ${i + 1}: Name required`, "warning");
        return false;
      }
    }
    for (const [i, r] of reviews.entries()) {
      if (!r.userName.trim() || !r.rating) {
        setActiveTab("ratings");
        toast?.(`Review ${i + 1}: User Name and Rating required`, "warning");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const fd = buildFormData({ form, courses, exams, companies, reviews, imageFiles });
    onSubmit?.(fd);
  };

  const handleReset = () => {
    setForm({ ...EMPTY_FORM });
    setCourses([]);
    setExams([]);
    setCompanies([]);
    setReviews([]);
    setExamInput("");
    clearImages();
    setActiveTab("identity");
  };

  const activeIdx = SECTIONS.findIndex((s) => s.id === activeTab);
  const previewCover =
    imagePreviews[0] ||
    (existingImages[0]?.filename
      ? existingImages[0].filename.startsWith("http")
        ? existingImages[0].filename
        : `${API}/uploads/colleges/${existingImages[0].filename}`
      : null);

  const countForSection = (id) => {
    if (id === "placements") return companies.length;
    if (id === "academics") return courses.length + exams.length;
    if (id === "ratings") return reviews.length;
    return 0;
  };

  const isAdd = mode === "add";

  return (
    <div className={isAdd ? "grid grid-cols-1 xl:grid-cols-12 gap-6 items-start pb-8" : "flex flex-col gap-4 pb-6"}>
      {/* ── Main Form Column ────────────────────────────────────────────────── */}
      <div className={isAdd ? "xl:col-span-8 flex flex-col gap-4" : "flex flex-col gap-4"}>
        {/* Sticky Pill Section Switcher */}
        <div className="bg-white rounded-[22px] border border-slate-200/75 p-2 shadow-[0_6px_20px_rgba(15,23,42,0.03)] sticky top-0 z-20">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const active = activeTab === sec.id;
              const count = countForSection(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveTab(sec.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#181A1F] text-white shadow-sm"
                      : "text-slate-600 hover:bg-[#F7F8FB] hover:text-[#181A1F]"
                  }`}
                >
                  <Icon size={14} className={active ? "text-[#79A7FF]" : "text-slate-400"} />
                  <span>{sec.label}</span>
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active ? "bg-white/20 text-white" : "bg-[#EEF3FF] text-[#2667ff]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Section Panel */}
        <div
          ref={panelRef}
          className="bg-white rounded-[24px] border border-slate-200/75 p-5 sm:p-6 shadow-[0_8px_28px_rgba(15,23,42,0.03)]"
        >
          {/* Section 1: Media & Identity */}
          {activeTab === "identity" && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0">
                    <RiBuilding2Line size={18} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#181A1F]">Media & Institute Identity</h3>
                    <p className="text-[12px] text-slate-400">Cover gallery, core ID, type, fees, and study modes</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 bg-[#F7F8FB] px-3 py-1 rounded-full shrink-0">
                  1 of {SECTIONS.length}
                </span>
              </div>

              {/* Existing images in edit mode */}
              {mode === "edit" && existingImages.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-[0.1em]">
                    {imageFiles.length > 0 ? "New uploads will replace all existing images" : "Current Gallery"}
                  </p>
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {existingImages.map((img, i) => (
                      <img
                        key={i}
                        src={img.filename?.startsWith("http") ? img.filename : `${API}/uploads/colleges/${img.filename}`}
                        alt={img.originalName || "College"}
                        className={`h-20 w-28 object-cover rounded-2xl shrink-0 border transition-all ${
                          imageFiles.length > 0 ? "opacity-40 border-rose-200 grayscale" : "border-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Compact Dropzone */}
              <div
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleImages(e.dataTransfer.files);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border border-dashed p-5 transition-all cursor-pointer select-none flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  isDragging
                    ? "border-[#2667ff] bg-[#EEF3FF]"
                    : "border-slate-300/90 bg-[#F7F8FB] hover:border-[#2667ff]/60 hover:bg-[#EEF3FF]/40"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isDragging ? "bg-[#2667ff] text-white" : "bg-white text-[#2667ff] shadow-sm"
                    }`}
                  >
                    <RiImageAddLine size={20} />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#181A1F]">
                      {isDragging ? "Drop images here" : "Upload Campus Images"}
                    </p>
                    <p className="text-[11px] text-slate-400">PNG, JPG, WEBP · Max 5MB each</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#181A1F] hover:bg-[#2667ff] text-white text-[12px] font-bold rounded-full transition-colors shrink-0 cursor-pointer"
                >
                  <RiUploadCloud2Line size={14} /> Browse Files
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleImages(e.target.files)}
                />
              </div>

              {imagePreviews.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="relative group rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm">
                        <img src={src} alt="" className="w-full h-24 object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 hover:bg-rose-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <RiCloseLine size={13} />
                        </button>
                        {i === 0 && (
                          <span className="absolute bottom-1.5 left-1.5 bg-[#2667ff] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  {imagePreviews.length > 1 && (
                    <button
                      type="button"
                      onClick={clearImages}
                      className="self-start flex items-center gap-1.5 py-1.5 px-3.5 rounded-full border border-rose-200 text-rose-500 text-[11px] font-bold hover:bg-rose-50 transition-all cursor-pointer"
                    >
                      <RiCloseLine size={13} /> Clear Uploads
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="College ID *">
                  <Input placeholder="e.g. IITB-001" value={form.collegeId} onChange={set("collegeId")} />
                </FormGroup>
                <FormGroup label="College Name *">
                  <Input placeholder="e.g. IIT Bombay" value={form.collegeName} onChange={set("collegeName")} />
                </FormGroup>
                <FormGroup label="College Type">
                  <Select
                    options={["Government", "Private", "Online", "Next Gen", "Abroad"]}
                    value={form.collegeType}
                    onChange={set("collegeType")}
                    placeholder="Select College Type"
                  />
                </FormGroup>
                <FormGroup label="Annual Fees (₹)">
                  <Input type="number" placeholder="e.g. 300000" value={form.annualFees} onChange={set("annualFees")} />
                </FormGroup>
                <FormGroup label="Established Year">
                  <Input type="number" placeholder="1958" value={form.establishedYear} onChange={set("establishedYear")} />
                </FormGroup>
                <FormGroup label="NIRF Overall Rank">
                  <Input type="number" placeholder="3" value={form.nirfOverallRank} onChange={set("nirfOverallRank")} />
                </FormGroup>
                <FormGroup label="NIRF Ranking Year">
                  <Input type="number" placeholder="2026" value={form.nirfYear} onChange={set("nirfYear")} />
                </FormGroup>
                <FormGroup label="Video Link">
                  <Input placeholder="https://youtube.com/…" value={form.videoLink} onChange={set("videoLink")} />
                </FormGroup>
                <FormGroup label="Study Modes" full>
                  <div className="flex flex-wrap gap-2">
                    {["Online", "Offline", "Hybrid", "Distance", "Regular"].map((m) => {
                      const active = form.modes?.includes(m) || false;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            if (!active) {
                              setForm((p) => ({ ...p, modes: [...(p.modes || []), m] }));
                            } else {
                              setForm((p) => ({ ...p, modes: (p.modes || []).filter((x) => x !== m) }));
                            }
                          }}
                          className={`px-4 py-2 rounded-full text-[12px] font-bold transition-all cursor-pointer ${
                            active
                              ? "bg-[#2667ff] text-white shadow-sm"
                              : "bg-[#F7F8FB] text-slate-600 border border-slate-200/80 hover:border-[#2667ff]/40"
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </FormGroup>
                <FormGroup label="Description" full>
                  <Textarea rows={3} placeholder="Brief description of the institute…" value={form.description} onChange={set("description")} />
                </FormGroup>
              </div>
            </div>
          )}

          {/* Section 2: Location */}
          {activeTab === "location" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0">
                    <RiMapPinLine size={18} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#181A1F]">Campus Location</h3>
                    <p className="text-[12px] text-slate-400">Address details and map coordinates</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 bg-[#F7F8FB] px-3 py-1 rounded-full shrink-0">
                  2 of {SECTIONS.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="Country"><Input placeholder="India" value={form.country} onChange={set("country")} /></FormGroup>
                <FormGroup label="State *"><Select options={STATES} value={form.state} onChange={set("state")} placeholder="Select State" /></FormGroup>
                <FormGroup label="City"><Input placeholder="Mumbai" value={form.city} onChange={set("city")} /></FormGroup>
                <FormGroup label="Pincode"><Input placeholder="400076" value={form.pincode} onChange={set("pincode")} /></FormGroup>
                <FormGroup label="Address" full><Input placeholder="Powai, Mumbai" value={form.address} onChange={set("address")} /></FormGroup>
                <FormGroup label="Latitude"><Input type="number" placeholder="19.1334" value={form.latitude} onChange={set("latitude")} /></FormGroup>
                <FormGroup label="Longitude"><Input type="number" placeholder="72.9133" value={form.longitude} onChange={set("longitude")} /></FormGroup>
              </div>
            </div>
          )}

          {/* Section 3: Placements */}
          {activeTab === "placements" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <RiLineChartLine size={18} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#181A1F]">Placement Statistics</h3>
                    <p className="text-[12px] text-slate-400">Overall placement rate, packages, and recruiters</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 bg-[#F7F8FB] px-3 py-1 rounded-full shrink-0">
                  3 of {SECTIONS.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="Placement Percentage (%)">
                  <Input type="number" placeholder="95" value={form.placementPercentage} onChange={set("placementPercentage")} />
                </FormGroup>
                <FormGroup label="Placement Year">
                  <Input type="number" placeholder="2026" value={form.placementYear} onChange={set("placementYear")} />
                </FormGroup>
              </div>

              <SectionDivider icon={RiLineChartLine} label="Overall Packages" color="#059669" />
              <div className="flex flex-col gap-3">
                <PackageRow
                  label="Highest Package"
                  amount={form.highestPackageAmount}
                  currency={form.highestPackageCurrency}
                  unit={form.highestPackageUnit}
                  onAmount={set("highestPackageAmount")}
                  onCurrency={set("highestPackageCurrency")}
                  onUnit={set("highestPackageUnit")}
                />
                <PackageRow
                  label="Average Package"
                  amount={form.averagePackageAmount}
                  currency={form.averagePackageCurrency}
                  unit={form.averagePackageUnit}
                  onAmount={set("averagePackageAmount")}
                  onCurrency={set("averagePackageCurrency")}
                  onUnit={set("averagePackageUnit")}
                />
                <PackageRow
                  label="Median Package"
                  amount={form.medianPackageAmount}
                  currency={form.medianPackageCurrency}
                  unit={form.medianPackageUnit}
                  onAmount={set("medianPackageAmount")}
                  onCurrency={set("medianPackageCurrency")}
                  onUnit={set("medianPackageUnit")}
                />
              </div>

              <SectionDivider icon={RiBuilding2Line} label={`Companies Visited (${companies.length})`} color="#0891b2" />
              <div className="flex flex-col gap-3">
                {companies.map((co, i) => (
                  <CompanyCard
                    key={i}
                    company={co}
                    index={i}
                    onChange={(idx, u) => setCompanies((p) => p.map((c, x) => (x === idx ? u : c)))}
                    onRemove={(idx) => setCompanies((p) => p.filter((_, x) => x !== idx))}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setCompanies((p) => [...p, emptyCompany()])}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-dashed border-slate-300 bg-[#F7F8FB] text-slate-600 text-[13px] font-bold hover:border-[#2667ff] hover:text-[#2667ff] hover:bg-[#EEF3FF]/40 transition-all cursor-pointer"
                >
                  <RiAddLine size={16} /> Add Company
                </button>
              </div>
            </div>
          )}

          {/* Section 4: Courses & Exams */}
          {activeTab === "academics" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0">
                    <RiBookOpenLine size={18} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#181A1F]">Courses & Entrance Exams</h3>
                    <p className="text-[12px] text-slate-400">Programs offered, fee structure, cutoffs, and accepted exams</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 bg-[#F7F8FB] px-3 py-1 rounded-full shrink-0">
                  4 of {SECTIONS.length}
                </span>
              </div>

              {/* Clean Exams Chip Composer */}
              <div className="bg-[#F7F8FB] rounded-2xl border border-slate-200/70 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <RiFileTextLine size={15} className="text-[#2667ff]" />
                  <span className="text-[12px] font-bold text-[#181A1F]">Entrance Exams Accepted</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={examInput}
                    onChange={(e) => setExamInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addExam();
                      }
                    }}
                    placeholder="Type exam name (e.g. JEE Main, CAT, NEET) & press Enter…"
                    className="flex-1 h-10 bg-white border border-slate-200/80 rounded-xl px-3.5 text-[13px] font-medium text-[#181A1F] outline-none focus:border-[#2667ff]"
                  />
                  <button
                    type="button"
                    onClick={addExam}
                    className="h-10 px-4 rounded-full bg-[#181A1F] hover:bg-[#2667ff] text-white text-[12px] font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
                {exams.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {exams.map((exam, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3FF] text-[#2667ff] text-[12px] font-bold"
                      >
                        <span>{exam}</span>
                        <button
                          type="button"
                          onClick={() => setExams((p) => p.filter((_, xi) => xi !== i))}
                          className="hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <RiCloseLine size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <SectionDivider icon={RiGraduationCapLine} label={`Courses Offered (${courses.length})`} />
              <div className="flex flex-col gap-3">
                {courses.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-[13px] bg-[#F7F8FB] rounded-2xl border border-slate-200/60">
                    <RiGraduationCapLine size={30} className="mx-auto mb-2 opacity-40" />
                    No courses added yet.
                  </div>
                )}
                {courses.map((c, i) => (
                  <CourseCard
                    key={i}
                    course={c}
                    index={i}
                    onChange={(idx, u) => setCourses((p) => p.map((x, xi) => (xi === idx ? u : x)))}
                    onRemove={(idx) => setCourses((p) => p.filter((_, xi) => xi !== idx))}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setCourses((p) => [...p, emptyCourse()])}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-dashed border-slate-300 bg-[#F7F8FB] text-slate-600 text-[13px] font-bold hover:border-[#2667ff] hover:text-[#2667ff] hover:bg-[#EEF3FF]/40 transition-all cursor-pointer"
                >
                  <RiAddLine size={16} /> Add Course
                </button>
              </div>
            </div>
          )}

          {/* Section 5: Ratings & Reviews */}
          {activeTab === "ratings" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <RiStarFill size={18} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#181A1F]">Ratings & Student Reviews</h3>
                    <p className="text-[12px] text-slate-400">Overall rating score and seeded reviews</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 bg-[#F7F8FB] px-3 py-1 rounded-full shrink-0">
                  5 of {SECTIONS.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="Average Rating (0–5)">
                  <div className="flex flex-col gap-2">
                    <Input type="number" placeholder="4.5" min="0" max="5" step="0.1" value={form.averageRating} onChange={set("averageRating")} />
                    {form.averageRating && (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <RiStarFill key={s} size={14} className={s <= Math.round(Number(form.averageRating)) ? "text-amber-400" : "text-slate-200"} />
                        ))}
                        <span className="text-[11px] text-slate-400 ml-1">preview</span>
                      </div>
                    )}
                  </div>
                </FormGroup>
                <FormGroup label="Total Reviews Count">
                  <Input type="number" placeholder="128" value={form.totalReviews} onChange={set("totalReviews")} />
                </FormGroup>
              </div>

              <SectionDivider icon={RiMessage3Line} label={`Seeded Reviews (${reviews.length})`} color="#d97706" />
              <div className="flex flex-col gap-3">
                {reviews.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-[13px] bg-[#F7F8FB] rounded-2xl border border-slate-200/60">
                    <RiMessage3Line size={28} className="mx-auto mb-2 opacity-40" />
                    No seeded reviews yet.
                  </div>
                )}
                {reviews.map((r, i) => (
                  <ReviewCard
                    key={i}
                    review={r}
                    index={i}
                    onChange={(idx, u) => setReviews((p) => p.map((x, xi) => (xi === idx ? u : x)))}
                    onRemove={(idx) => setReviews((p) => p.filter((_, xi) => xi !== idx))}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setReviews((p) => [...p, emptyReview()])}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-dashed border-slate-300 bg-[#F7F8FB] text-slate-600 text-[13px] font-bold hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50/40 transition-all cursor-pointer"
                >
                  <RiAddLine size={16} /> Add Review
                </button>
              </div>
            </div>
          )}

          {/* Step Navigation Inside Card */}
          <div className="flex items-center justify-between gap-3 pt-5 mt-6 border-t border-slate-100">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => setActiveTab(SECTIONS[activeIdx - 1].id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-[12px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-35 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <RiArrowLeftLine size={14} /> Previous
            </button>

            {activeIdx < SECTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveTab(SECTIONS[activeIdx + 1].id)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#181A1F] hover:bg-[#2667ff] text-white text-[12px] font-bold transition-colors cursor-pointer"
              >
                Next: {SECTIONS[activeIdx + 1].label} <RiArrowRightLine size={14} />
              </button>
            ) : (
              <Btn onClick={handleSubmit} disabled={loading} className={`!rounded-full ${saved ? "!bg-emerald-500" : ""}`}>
                {saved ? (
                  <>
                    <RiCheckboxCircleLine size={14} /> Saved!
                  </>
                ) : loading ? (
                  "Saving…"
                ) : (
                  <>
                    <RiSaveLine size={14} /> {mode === "add" ? "Save College" : "Save Changes"}
                  </>
                )}
              </Btn>
            )}
          </div>
        </div>

        {/* Sticky/Compact Action Row for Edit Drawer */}
        {!isAdd && (
          <div className="bg-white rounded-[22px] border border-slate-200/75 p-4 flex items-center justify-between gap-3 shadow-[0_6px_20px_rgba(15,23,42,0.03)] sticky bottom-2 z-20">
            <Btn variant="ghost" onClick={onBack} disabled={loading} className="!rounded-full">
              Cancel
            </Btn>
            <Btn onClick={handleSubmit} disabled={loading} className={`!rounded-full ${saved ? "!bg-emerald-500" : ""}`}>
              {saved ? (
                <>
                  <RiCheckboxCircleLine size={14} /> Saved!
                </>
              ) : loading ? (
                "Saving…"
              ) : (
                <>
                  <RiSaveLine size={14} /> Save Changes
                </>
              )}
            </Btn>
          </div>
        )}
      </div>

      {/* ── Sticky Right Column (Add Page Preview + Summary + Actions) ───────── */}
      {isAdd && (
        <div className="xl:col-span-4 xl:sticky xl:top-4 flex flex-col gap-4">
          {/* Live Directory Card Preview */}
          <div className="bg-white rounded-[24px] border border-slate-200/75 p-4 shadow-[0_8px_28px_rgba(15,23,42,0.03)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-3 px-1">
              Live Card Preview
            </div>

            <div className="rounded-[20px] border border-slate-200/75 bg-[#F7F8FB] p-2.5">
              <div className="relative h-36 rounded-[15px] overflow-hidden bg-gradient-to-br from-[#2667ff] to-[#1443C8] flex items-center justify-center">
                {previewCover ? (
                  <img src={previewCover} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <RiGraduationCapLine size={36} className="text-white/40" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                {form.collegeType && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#181A1F] text-[10px] font-bold">
                    {form.collegeType}
                  </span>
                )}
                {form.nirfOverallRank && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#2667ff] text-white text-[10px] font-bold">
                    NIRF #{form.nirfOverallRank}
                  </span>
                )}
              </div>

              <div className="px-1.5 pt-3 pb-1">
                <h4 className="text-[14px] font-bold text-[#181A1F] truncate">
                  {form.collegeName || "College Name"}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                  <RiMapPinLine size={11} className="shrink-0" />
                  {[form.city, form.state].filter(Boolean).join(", ") || "City, State"}
                </p>

                <div className="mt-3 bg-white rounded-xl px-3 py-2 flex items-center justify-between text-[11px] border border-slate-200/60">
                  <span className="font-semibold text-slate-500">
                    {form.averagePackageAmount ? `Avg Pkg: ${form.averagePackageAmount} ${form.averagePackageUnit}` : "Ready to publish"}
                  </span>
                  <span className="font-bold text-[#2667ff]">
                    {courses.length} {courses.length === 1 ? "course" : "courses"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Checklist & Save Actions */}
          <div className="bg-white rounded-[24px] border border-slate-200/75 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.03)] flex flex-col gap-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Checklist
            </div>
            <div className="flex flex-col gap-2">
              {[
                { label: "College ID & Name *", done: Boolean(form.collegeId.trim() && form.collegeName.trim()), tab: "identity" },
                { label: "State *", done: Boolean(form.state), tab: "location" },
                { label: "Campus Images", done: imagePreviews.length > 0, tab: "identity" },
                { label: "Placement Stats", done: Boolean(form.placementPercentage || form.averagePackageAmount), tab: "placements" },
                { label: "Courses Added", done: courses.length > 0, tab: "academics" },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className="flex items-center justify-between text-left px-3 py-2 rounded-xl bg-[#F7F8FB] hover:bg-[#EEF3FF]/60 transition-colors cursor-pointer"
                >
                  <span className="text-[12px] font-semibold text-slate-700">{item.label}</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      item.done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                    }`}
                  >
                    <RiCheckLine size={12} />
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
              <Btn onClick={handleSubmit} disabled={loading} className={`w-full !rounded-full ${saved ? "!bg-emerald-500" : ""}`}>
                {saved ? (
                  <>
                    <RiCheckboxCircleLine size={15} /> Saved!
                  </>
                ) : loading ? (
                  "Saving College…"
                ) : (
                  <>
                    <RiSaveLine size={15} /> Save College
                  </>
                )}
              </Btn>
              <div className="flex gap-2">
                <Btn variant="ghost" onClick={handleReset} disabled={loading} className="flex-1 !rounded-full">
                  <RiRestartLine size={14} /> Reset
                </Btn>
                <Btn variant="ghost" onClick={onBack} disabled={loading} className="flex-1 !rounded-full">
                  Back
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
