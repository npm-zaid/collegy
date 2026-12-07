"use client";

import { useState } from "react";
import {
  RiBankCardLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiMoneyRupeeCircleLine,
  RiCheckLine,
  RiCloseLine,
  RiMailLine,
  RiEyeLine,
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
  StatCard,
} from "../../../admin-compo/AdminUi";
import { LOAN_DATA } from "../../../data/adminData";

function statusChip(status) {
  const map = { Approved: "green", Reviewing: "blue", Pending: "amber", Rejected: "rose" };
  return <Chip label={status} color={map[status] || "gray"} />;
}

export default function LoansPage() {
  const toast = useToast();
  const [data, setData] = useState(LOAN_DATA);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = data.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch = [l.name, l.email, l.college].some((f) =>
      f.toLowerCase().includes(q)
    );
    const matchFilter = filter === "All" || l.status === filter;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    toast(`Loan ${status.toLowerCase()}`, status === "Approved" ? "success" : "info");
    setSelected(null);
  };

  const FILTERS = ["All", "Pending", "Reviewing", "Approved", "Rejected"];
  const counts = FILTERS.reduce(
    (acc, f) => ({
      ...acc,
      [f]: f === "All" ? data.length : data.filter((d) => d.status === f).length,
    }),
    {}
  );

  const totalAmount = data
    .filter((l) => l.status === "Approved")
    .reduce((sum, l) => sum + parseInt(l.amount.replace(/[₹,]/g, ""), 10), 0);

  return (
    <>
      <ToastProvider />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<RiBankCardLine size={19} />}
          value={data.length}
          label="Total Requests"
          colorClass="blue"
          delay={0}
        />
        <StatCard
          icon={<RiTimeLine size={19} />}
          value={counts.Pending}
          label="Pending"
          colorClass="amber"
          delay={0.08}
        />
        <StatCard
          icon={<RiCheckboxCircleLine size={19} />}
          value={counts.Approved}
          label="Approved"
          colorClass="green"
          delay={0.16}
        />
        <StatCard
          icon={<RiMoneyRupeeCircleLine size={19} />}
          value={`₹${(totalAmount / 100000).toFixed(1)}L`}
          label="Approved Amount"
          colorClass="purple"
          delay={0.24}
        />
      </div>

      <PageHeader
        title="Education Loan Requests"
        subtitle="Students seeking financial assistance for college"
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
        searchPlaceholder="Search by name, email, college…"
        onSearch={setSearch}
        headers={["Name", "Email", "College Applied", "Loan Amount", "Bank Pref.", "Date", "Status", "Actions"]}
      >
        {filtered.map((l) => (
          <AnimRow key={l.id}>
            <td className="font-bold text-[13px] text-[#181A1F]">{l.name}</td>
            <td className="text-[12px] text-slate-500">{l.email}</td>
            <td className="text-[12px] text-slate-600">{l.college}</td>
            <td>
              <span className="text-[13px] font-extrabold text-[#2667ff]">{l.amount}</span>
            </td>
            <td>
              <Chip label={l.bank} color="gray" />
            </td>
            <td className="text-[12px] text-slate-400 whitespace-nowrap">{l.date}</td>
            <td>{statusChip(l.status)}</td>
            <td>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelected(l)}
                  className="w-8 h-8 rounded-full bg-[#F4F5F8] hover:bg-[#181A1F] text-slate-500 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="View loan details"
                >
                  <RiEyeLine size={14} />
                </button>
                {l.status !== "Approved" && (
                  <button
                    onClick={() => updateStatus(l.id, "Approved")}
                    className="h-8 px-3 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RiCheckLine size={12} /> Approve
                  </button>
                )}
                {l.status !== "Rejected" && (
                  <button
                    onClick={() => updateStatus(l.id, "Rejected")}
                    className="h-8 px-3 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RiCloseLine size={12} /> Reject
                  </button>
                )}
              </div>
            </td>
          </AnimRow>
        ))}
      </TableWrap>

      {filtered.length === 0 && (
        <div className="bg-white rounded-[24px] border border-slate-200/75 p-12 text-center mt-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center mx-auto mb-3">
            <RiBankCardLine size={22} />
          </div>
          <p className="font-bold text-[14px] text-[#181A1F]">No loan requests match your filter</p>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Loan — ${selected?.name || ""}`}
      >
        {selected && (
          <div>
            <div className="mb-4">{statusChip(selected.status)}</div>
            <ModalRow label="Email" value={selected.email} />
            <ModalRow label="College Applied" value={selected.college} />
            <ModalRow label="Loan Amount" value={selected.amount} />
            <ModalRow label="Bank Preference" value={selected.bank} />
            <ModalRow label="Requested On" value={selected.date} />
            <div className="flex flex-wrap gap-2.5 mt-6">
              <a
                href={`mailto:${selected.email}`}
                className="flex items-center gap-2 bg-[#EEF3FF] text-[#2667ff] px-4 py-2 rounded-full text-[12px] font-bold hover:bg-[#2667ff] hover:text-white transition-all"
              >
                <RiMailLine size={14} /> Email Student
              </a>
              {selected.status !== "Approved" && (
                <Btn
                  size="sm"
                  variant="success"
                  onClick={() => updateStatus(selected.id, "Approved")}
                  className="!rounded-full"
                >
                  Approve
                </Btn>
              )}
              {selected.status !== "Rejected" && (
                <Btn
                  size="sm"
                  variant="danger"
                  onClick={() => updateStatus(selected.id, "Rejected")}
                  className="!rounded-full"
                >
                  Reject
                </Btn>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
