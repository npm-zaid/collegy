"use client";

import { useState, useEffect } from "react";
import {
  RiPhoneLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiEyeLine,
} from "react-icons/ri";
import { PageHeader, TableWrap, AnimRow, Chip, Modal, ModalRow, ToastProvider, useToast } from "../../../admin-compo/AdminUi";

function statusChip(status) {
  if (status === "pending") return <Chip label="Pending" color="amber" />;
  if (status === "contacted") return <Chip label="Contacted" color="blue" />;
  if (status === "enrolled") return <Chip label="Enrolled" color="green" />;
  if (status === "rejected") return <Chip label="Rejected" color="rose" />;
  return <Chip label={status} color="gray" />;
}

export default function ReferralsPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const API_URL = "https://finale-beacon-backend.vercel.app";

  useEffect(() => {
    fetch(`${API_URL}/api/referrals`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) setData(resData.data);
      })
      .catch((err) => console.error("Error fetching referrals", err));
  }, []);

  const filtered = data.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = [r.agentName, r.studentName, r.course].some((f) => f && f.toLowerCase().includes(q));
    const matchFilter = filter === "All" || r.status === filter.toLowerCase();
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, status) => {
    fetch(`${API_URL}/api/referrals/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
          toast(`Status updated to ${status}`, "success");
          setSelected(null);
        }
      })
      .catch((err) => {
        console.error("Error updating status:", err);
        toast("Failed to update status", "error");
      });
  };

  const FILTERS = ["All", "Pending", "Contacted", "Enrolled", "Rejected"];
  const counts = {
    All: data.length,
    Pending: data.filter((d) => d.status === "pending").length,
    Contacted: data.filter((d) => d.status === "contacted").length,
    Enrolled: data.filter((d) => d.status === "enrolled").length,
    Rejected: data.filter((d) => d.status === "rejected").length,
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Agent Referrals"
        subtitle="Manage student referrals submitted by agents"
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
        searchPlaceholder="Search by agent, student or course…"
        onSearch={setSearch}
        headers={["Agent Name", "Student Name", "Course", "Date", "Status", "Actions"]}
      >
        {filtered.map((r) => (
          <AnimRow key={r._id}>
            <td className="text-xs text-slate-900 font-bold">{r.agentName}</td>
            <td className="text-xs text-slate-700 font-bold">{r.studentName}</td>
            <td className="text-xs text-slate-500">{r.course}</td>
            <td className="text-xs text-slate-400 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString()}</td>
            <td>{statusChip(r.status)}</td>
            <td>
              <button
                onClick={() => setSelected(r)}
                title="View"
                className="w-8 h-8 rounded-full bg-[#F4F5F8] text-slate-600 hover:bg-[#2667ff] hover:text-white flex items-center justify-center transition-colors"
              >
                <RiEyeLine size={14} />
              </button>
            </td>
          </AnimRow>
        ))}
      </TableWrap>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-[24px] border border-slate-200/75 text-slate-400 mt-3">
          <p className="font-bold text-sm">No referrals match your search.</p>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Referral Details">
        {selected && (
          <div>
            <div className="mb-4">{statusChip(selected.status)}</div>
            <ModalRow label="Agent Name" value={selected.agentName} />
            <ModalRow label="Agent Contact" value={selected.agentContact} />
            <ModalRow label="Student Name" value={selected.studentName} />
            <ModalRow label="Student Contact" value={selected.studentContact} />
            <ModalRow label="Course" value={selected.course} />
            <ModalRow label="Submitted On" value={new Date(selected.createdAt).toLocaleString()} />

            <div className="h-px w-full bg-slate-100 my-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Update Status</p>

            <div className="flex flex-wrap gap-2">
              {selected.status === "pending" && (
                <button
                  onClick={() => updateStatus(selected._id, "contacted")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2667ff] text-white text-xs font-black hover:bg-[#1a52db]"
                >
                  <RiPhoneLine size={13} /> Mark Contacted
                </button>
              )}
              {(selected.status === "pending" || selected.status === "contacted") && (
                <button
                  onClick={() => updateStatus(selected._id, "enrolled")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black hover:bg-emerald-700"
                >
                  <RiCheckboxCircleLine size={13} /> Enrolled
                </button>
              )}
              {selected.status !== "rejected" && selected.status !== "enrolled" && (
                <button
                  onClick={() => updateStatus(selected._id, "rejected")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-black hover:bg-rose-700"
                >
                  <RiCloseCircleLine size={13} /> Reject
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 mt-4">
              <a
                href={`tel:${selected.studentContact}`}
                className="inline-flex items-center gap-1.5 bg-[#EEF3FF] text-[#2667ff] px-4 py-2 rounded-full text-xs font-bold hover:bg-[#2667ff] hover:text-white transition-all"
              >
                <RiPhoneLine size={13} /> Call Student
              </a>
              <a
                href={`tel:${selected.agentContact}`}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all"
              >
                <RiPhoneLine size={13} /> Call Agent
              </a>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
