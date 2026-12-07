"use client";

import { useState, useEffect } from "react";
import {
  RiStarLine,
  RiCloseLine,
  RiBriefcaseLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiEyeLine,
} from "react-icons/ri";
import {
  StatCard,
  PageHeader,
  TableWrap,
  AnimRow,
  Chip,
  Modal,
  ModalRow,
  ToastProvider,
  useToast,
} from "../../../admin-compo/AdminUi";

function statusChip(status) {
  const map = { Shortlisted: "green", Pending: "amber", Rejected: "rose" };
  return <Chip label={status} color={map[status] || "gray"} />;
}

export default function InternshipsPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch("https://finale-beacon-backend.vercel.app/api/internships")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) setData(resData.data);
      })
      .catch((err) => console.error("Error fetching internships", err));
  }, []);

  const filtered = data.filter((d) => {
    const q = search.toLowerCase();
    const matchSearch = [d.fullName, d.stream, d.skill].some((f) => f && f.toLowerCase().includes(q));
    const matchFilter = filter === "All" || d.status === filter;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((d) => (d._id === id ? { ...d, status } : d)));
    toast(status === "Shortlisted" ? "Applicant shortlisted!" : "Application rejected", status === "Shortlisted" ? "success" : "info");
    setSelected(null);
  };

  const FILTERS = ["All", "Pending", "Shortlisted", "Rejected"];
  const counts = FILTERS.reduce((acc, f) => ({
    ...acc,
    [f]: f === "All" ? data.length : data.filter((d) => d.status === f).length,
  }), {});

  return (
    <div className="space-y-5">
      <ToastProvider />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={<RiBriefcaseLine size={19} />}
          value={data.length}
          label="Total Applications"
          colorClass="blue"
          delay={0}
          onClick={() => setFilter("All")}
        />
        <StatCard
          icon={<RiCheckboxCircleLine size={19} />}
          value={counts.Shortlisted}
          label="Shortlisted"
          colorClass="green"
          delay={0.06}
          onClick={() => setFilter("Shortlisted")}
        />
        <StatCard
          icon={<RiTimeLine size={19} />}
          value={counts.Pending}
          label="Pending Review"
          colorClass="amber"
          delay={0.12}
          onClick={() => setFilter("Pending")}
        />
      </div>

      <PageHeader
        title="Internship Applications"
        subtitle="Students who applied for internships"
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filter === f
                    ? "bg-[#181A1F] text-white shadow-sm"
                    : "bg-white border border-slate-200/80 text-slate-600 hover:border-[#2667ff]/40 hover:text-[#2667ff]"
                }`}
              >
                {f}{" "}
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${filter === f ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>
        }
      />

      <TableWrap
        searchPlaceholder="Search by name, stream, or skill…"
        onSearch={setSearch}
        headers={["Applicant", "Stream", "Portfolio", "Skills", "Applied On", "Status", "Actions"]}
      >
        {filtered.map((d) => (
          <AnimRow key={d._id}>
            <td className="font-bold text-slate-900 whitespace-nowrap">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center text-[11px] font-black shrink-0">
                  {(d.fullName || "A").slice(0, 2).toUpperCase()}
                </span>
                <span>{d.fullName}</span>
              </div>
            </td>
            <td className="text-xs font-medium text-slate-600">{d.stream}</td>
            <td className="text-xs">
              <a href={d.portfolio} target="_blank" rel="noreferrer" className="text-[#2667ff] font-bold hover:underline">
                Link
              </a>
            </td>
            <td>
              <div className="flex flex-wrap gap-1">
                {d.skill && d.skill.split(",").map((s) => (
                  <Chip key={s.trim()} label={s.trim()} color="blue" />
                ))}
              </div>
            </td>
            <td className="text-xs text-slate-400 whitespace-nowrap">{new Date(d.createdAt).toLocaleDateString()}</td>
            <td>{statusChip(d.status)}</td>
            <td>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelected(d)}
                  title="View"
                  className="w-8 h-8 rounded-full bg-[#F4F5F8] text-slate-600 hover:bg-[#2667ff] hover:text-white flex items-center justify-center transition-colors"
                >
                  <RiEyeLine size={14} />
                </button>
                {d.status !== "Shortlisted" && (
                  <button
                    onClick={() => updateStatus(d._id, "Shortlisted")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700 transition-colors"
                  >
                    <RiStarLine size={11} /> Shortlist
                  </button>
                )}
                {d.status !== "Rejected" && (
                  <button
                    onClick={() => updateStatus(d._id, "Rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-wider hover:bg-rose-600 hover:text-white transition-colors"
                  >
                    <RiCloseLine size={12} /> Reject
                  </button>
                )}
              </div>
            </td>
          </AnimRow>
        ))}
      </TableWrap>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.fullName || ""}>
        {selected && (
          <div>
            <div className="mb-4">{statusChip(selected.status)}</div>
            <ModalRow label="Stream" value={selected.stream} />
            <ModalRow label="Skills" value={selected.skill} />
            <ModalRow label="Portfolio" value={selected.portfolio} />
            <ModalRow label="Project" value={selected.projectDescription} />
            <ModalRow label="Applied On" value={new Date(selected.createdAt).toLocaleDateString()} />
            <div className="flex flex-wrap gap-2.5 mt-6">
              {selected.status !== "Shortlisted" && (
                <button
                  onClick={() => updateStatus(selected._id, "Shortlisted")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black hover:bg-emerald-700"
                >
                  <RiStarLine size={13} /> Shortlist
                </button>
              )}
              {selected.status !== "Rejected" && (
                <button
                  onClick={() => updateStatus(selected._id, "Rejected")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-black hover:bg-rose-700"
                >
                  <RiCloseLine size={14} /> Reject
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
