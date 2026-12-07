"use client";

import { useState, useEffect } from "react";
import {
  RiCheckDoubleLine,
  RiCloseLine,
  RiMailLine,
  RiBuilding2Line,
  RiEyeLine,
  RiSearchLine,
} from "react-icons/ri";
import {
  PageHeader,
  TableWrap,
  AnimRow,
  Chip,
  Btn,
  Modal,
  ModalRow,
  ToastProvider,
  useToast,
} from "../../../admin-compo/AdminUi";

function statusChip(status) {
  if (status === "Pending") return <Chip label="Pending" color="amber" />;
  if (status === "Approved") return <Chip label="Approved" color="green" />;
  if (status === "Rejected") return <Chip label="Rejected" color="rose" />;
  return <Chip label={status || "Pending"} color="gray" />;
}

export default function PartnersPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch("https://finale-beacon-backend.vercel.app/api/partners")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData.data);
        }
      })
      .catch((err) => console.error("Error fetching partners", err));
  }, []);

  const filtered = data.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = [p.fullName, p.email, p.companyName].some(
      (f) => f && f.toLowerCase().includes(q)
    );
    const matchFilter = filter === "All" || p.status === filter;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((p) => (p._id === id ? { ...p, status } : p)));
    toast(`Status updated to ${status}`, status === "Approved" ? "success" : "info");
    setSelected(null);
  };

  const FILTERS = ["All", "Pending", "Approved", "Rejected"];
  const counts = {
    All: data.length,
    Pending: data.filter((d) => d.status === "Pending").length,
    Approved: data.filter((d) => d.status === "Approved").length,
    Rejected: data.filter((d) => d.status === "Rejected").length,
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="B2B Partners"
        subtitle="Manage partner applications and agencies"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-[#181A1F] text-white shadow-sm"
                      : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{f}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-[#F4F5F8] text-slate-500"
                    }`}
                  >
                    {counts[f]}
                  </span>
                </button>
              );
            })}
          </div>
        }
      />

      <TableWrap
        searchPlaceholder="Search by name, email, or company…"
        onSearch={setSearch}
        headers={["Name", "Company", "Email", "Experience", "Volume", "Applied On", "Status", "Actions"]}
      >
        {filtered.map((p) => (
          <AnimRow key={p._id}>
            <td>
              <div className="font-bold text-[13px] text-[#181A1F]">{p.fullName}</div>
            </td>
            <td className="text-[12px] text-slate-600 font-medium">
              <div className="flex items-center gap-1.5">
                <RiBuilding2Line size={13} className="text-slate-400 shrink-0" />
                <span>{p.companyName}</span>
              </div>
            </td>
            <td className="text-[12px] text-slate-500">{p.email}</td>
            <td className="text-[12px] text-slate-600 whitespace-nowrap">{p.experience}</td>
            <td>
              <Chip label={p.studentVolume} color="purple" />
            </td>
            <td className="text-[12px] text-slate-400 whitespace-nowrap">
              {new Date(p.createdAt).toLocaleDateString()}
            </td>
            <td>{statusChip(p.status)}</td>
            <td>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelected(p)}
                  className="w-8 h-8 rounded-full bg-[#F4F5F8] hover:bg-[#181A1F] text-slate-500 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="View partner details"
                >
                  <RiEyeLine size={14} />
                </button>
                {p.status === "Pending" && (
                  <>
                    <button
                      onClick={() => updateStatus(p._id, "Approved")}
                      className="h-8 px-3 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <RiCheckDoubleLine size={12} /> Approve
                    </button>
                    <button
                      onClick={() => updateStatus(p._id, "Rejected")}
                      className="h-8 px-3 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <RiCloseLine size={12} /> Reject
                    </button>
                  </>
                )}
              </div>
            </td>
          </AnimRow>
        ))}
      </TableWrap>

      {filtered.length === 0 && (
        <div className="bg-white rounded-[24px] border border-slate-200/75 p-12 text-center mt-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center mx-auto mb-3">
            <RiSearchLine size={22} />
          </div>
          <p className="font-bold text-[14px] text-[#181A1F]">No partners match your search.</p>
          <p className="text-[12px] text-slate-400 mt-1">
            Try adjusting your search query or switching status filter.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.fullName || "Partner Details"}
      >
        {selected && (
          <div>
            <div className="mb-4">{statusChip(selected.status)}</div>
            <ModalRow label="Email" value={selected.email} />
            <ModalRow label="Company" value={selected.companyName} />
            <ModalRow label="Experience" value={selected.experience} />
            <ModalRow label="Student Volume" value={selected.studentVolume} />
            <ModalRow label="Applied On" value={new Date(selected.createdAt).toLocaleDateString()} />
            <ModalRow label="Status" value={selected.status} />

            <div className="flex flex-wrap gap-2.5 mt-6">
              <a
                href={`mailto:${selected.email}`}
                className="flex items-center gap-2 bg-[#EEF3FF] text-[#2667ff] px-4 py-2 rounded-full text-[12px] font-bold hover:bg-[#2667ff] hover:text-white transition-all"
              >
                <RiMailLine size={14} /> Email Partner
              </a>
              {selected.status === "Pending" && (
                <>
                  <Btn
                    size="sm"
                    variant="success"
                    onClick={() => updateStatus(selected._id, "Approved")}
                    className="!rounded-full"
                  >
                    Approve
                  </Btn>
                  <Btn
                    size="sm"
                    variant="danger"
                    onClick={() => updateStatus(selected._id, "Rejected")}
                    className="!rounded-full"
                  >
                    Reject
                  </Btn>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
