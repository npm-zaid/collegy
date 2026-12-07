"use client";

import { useState, useEffect } from "react";
import {
  RiCalendarCheckLine,
  RiCheckDoubleLine,
  RiPhoneLine,
  RiMailLine,
  RiEyeLine,
} from "react-icons/ri";
import { PageHeader, TableWrap, AnimRow, Chip, Modal, ModalRow, ToastProvider, useToast } from "../../../admin-compo/AdminUi";

function statusChip(status) {
  if (status === "Pending") return <Chip label="Pending" color="amber" />;
  if (status === "Scheduled") return <Chip label="Scheduled" color="blue" />;
  if (status === "Done") return <Chip label="Done" color="green" />;
  return <Chip label={status} color="gray" />;
}

export default function ConsultationsPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch("https://finale-beacon-backend.vercel.app/api/consultations")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) setData(resData.data);
      })
      .catch((err) => console.error("Error fetching consultations", err));
  }, []);

  const filtered = data.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = [c.email, c.expertName].some((f) => f && f.toLowerCase().includes(q));
    const matchFilter = filter === "All" || c.status === filter;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((c) => (c._id === id ? { ...c, status } : c)));
    toast(`Status updated to ${status}`, "success");
    setSelected(null);
  };

  const FILTERS = ["All", "Pending", "Scheduled", "Done"];
  const counts = {
    All: data.length,
    Pending: data.filter((d) => d.status === "Pending").length,
    Scheduled: data.filter((d) => d.status === "Scheduled").length,
    Done: data.filter((d) => d.status === "Done").length,
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Consultation Requests"
        subtitle="Students and parents who booked 1:1 counselling"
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
                {f}
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-black ${filter === f ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>
        }
      />

      <TableWrap
        searchPlaceholder="Search by email or expert…"
        onSearch={setSearch}
        headers={["Student Email", "Phone", "Expert", "Date", "Slot", "Status", "Actions"]}
      >
        {filtered.map((c) => (
          <AnimRow key={c._id}>
            <td className="text-xs text-slate-800 font-bold">{c.email}</td>
            <td className="text-xs text-slate-600">{c.mobile}</td>
            <td>
              <Chip label={c.expertName || "Expert"} color="blue" />
            </td>
            <td className="text-xs text-slate-400 whitespace-nowrap">{new Date(c.date).toLocaleDateString()}</td>
            <td className="text-xs text-slate-500 whitespace-nowrap">{c.timeSlot}</td>
            <td>{statusChip(c.status)}</td>
            <td>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelected(c)}
                  title="View"
                  className="w-8 h-8 rounded-full bg-[#F4F5F8] text-slate-600 hover:bg-[#2667ff] hover:text-white flex items-center justify-center transition-colors"
                >
                  <RiEyeLine size={14} />
                </button>
                {c.status === "Pending" && (
                  <button
                    onClick={() => updateStatus(c._id, "Scheduled")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700"
                  >
                    <RiCalendarCheckLine size={12} /> Schedule
                  </button>
                )}
                {c.status === "Scheduled" && (
                  <button
                    onClick={() => updateStatus(c._id, "Done")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider hover:bg-amber-600"
                  >
                    <RiCheckDoubleLine size={12} /> Done
                  </button>
                )}
              </div>
            </td>
          </AnimRow>
        ))}
      </TableWrap>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-[24px] border border-slate-200/75 text-slate-400 mt-3">
          <p className="font-bold text-sm">No consultations match your search.</p>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.email || ""}>
        {selected && (
          <div>
            <div className="mb-4">{statusChip(selected.status)}</div>
            <ModalRow label="Email" value={selected.email} />
            <ModalRow label="Phone" value={selected.mobile} />
            <ModalRow label="Expert" value={selected.expertName} />
            <ModalRow label="Date" value={new Date(selected.date).toLocaleDateString()} />
            <ModalRow label="Slot" value={selected.timeSlot} />
            <ModalRow label="Status" value={selected.status} />
            <div className="flex flex-wrap gap-2.5 mt-6">
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex items-center gap-1.5 bg-[#EEF3FF] text-[#2667ff] px-4 py-2 rounded-full text-xs font-bold hover:bg-[#2667ff] hover:text-white transition-all"
              >
                <RiMailLine size={14} /> Email
              </a>
              <a
                href={`tel:${selected.mobile}`}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all"
              >
                <RiPhoneLine size={14} /> Call
              </a>
              {selected.status === "Pending" && (
                <button
                  onClick={() => updateStatus(selected._id, "Scheduled")}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-full text-xs font-black hover:bg-emerald-700"
                >
                  Schedule Session
                </button>
              )}
              {selected.status === "Scheduled" && (
                <button
                  onClick={() => updateStatus(selected._id, "Done")}
                  className="inline-flex items-center gap-1.5 bg-amber-500 text-white px-4 py-2 rounded-full text-xs font-black hover:bg-amber-600"
                >
                  Mark Done
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
