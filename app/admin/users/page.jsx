"use client";

import { useState, useEffect, useCallback } from "react";
import {
  RiMailLine,
  RiPhoneLine,
  RiDeleteBin6Line,
  RiAlertLine,
  RiRefreshLine,
  RiEyeLine,
} from "react-icons/ri";
import {
  PageHeader, TableWrap, AnimRow,
  Modal, ModalRow, ToastProvider, useToast,
} from "../../../admin-compo/AdminUi";
import { getToken } from "../../../lib/auth";

const API = "https://finale-beacon-backend.vercel.app";

function ConfirmModal({ open, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-[26px] border border-slate-200/70 shadow-2xl p-7 w-[340px] flex flex-col items-center gap-4">
        <div className="w-13 h-13 rounded-2xl bg-rose-50 flex items-center justify-center">
          <RiAlertLine size={24} className="text-rose-500" />
        </div>
        <div className="text-center">
          <p className="font-black text-base text-slate-900">Delete Enquiry?</p>
          <p className="text-xs text-slate-500 mt-1">This action cannot be undone.</p>
        </div>
        <div className="flex gap-3 w-full mt-1">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-full bg-rose-500 text-white text-xs font-black hover:bg-rose-600 transition-all disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            <RiDeleteBin6Line size={13} />
            {loading ? "Deleting…" : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EnquiriesPage() {
  const toast = useToast();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/enquiries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setEnquiries(json.data);
      } else {
        toast("Failed to load enquiries", "error");
      }
    } catch {
      toast("Network error — could not reach server", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = getToken();
        const res = await fetch(`${API}/api/admin/enquiries`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (active && json.success) setEnquiries(json.data);
      } catch {
        if (active) toast("Network error — could not reach server", "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [toast]);

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/enquiries/${confirmId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setEnquiries((prev) => prev.filter((e) => e._id !== confirmId));
        if (selected?._id === confirmId) setSelected(null);
        toast("Enquiry deleted", "success");
      } else {
        toast("Delete failed", "error");
      }
    } catch {
      toast("Network error", "error");
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  const filtered = enquiries.filter((e) => {
    const q = search.toLowerCase();
    return [e.name, e.phone, e.email, e.course, e.admissionMode].some((f) => f?.toLowerCase().includes(q));
  });

  return (
    <>
      <ToastProvider />

      <ConfirmModal
        open={!!confirmId}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmId(null)}
      />

      <PageHeader
        title="Enquiries"
        subtitle="All incoming enquiries submitted via the public form"
        action={
          <button
            onClick={fetchEnquiries}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-full text-xs font-bold hover:bg-slate-50 transition-all"
          >
            <RiRefreshLine size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        }
      />

      <TableWrap
        searchPlaceholder="Search by name, email, phone, course, mode…"
        onSearch={setSearch}
        headers={["#", "Name", "Email", "Phone", "Course", "Admission Mode", "Submitted", "Actions"]}
      >
        {loading ? (
          <tr>
            <td colSpan={8} className="bg-white rounded-2xl border border-slate-200/75 px-5 py-10 text-center text-xs text-slate-400">
              Loading enquiries…
            </td>
          </tr>
        ) : filtered.length === 0 ? (
          <tr>
            <td colSpan={8} className="bg-white rounded-2xl border border-slate-200/75 px-5 py-10 text-center text-xs text-slate-400">
              No enquiries found.
            </td>
          </tr>
        ) : (
          filtered.map((e, i) => (
            <AnimRow key={e._id}>
              <td className="text-xs text-slate-400 font-bold">{i + 1}</td>

              <td>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0 ${
                      i % 2 === 0 ? "bg-[#2667ff]" : "bg-[#181A1F]"
                    }`}
                  >
                    {e.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-bold text-slate-900 whitespace-nowrap">{e.name}</span>
                </div>
              </td>

              <td className="text-xs text-slate-500">{e.email}</td>
              <td className="text-xs font-medium text-slate-700">{e.phone}</td>
              <td className="text-xs text-slate-500">{e.course || "—"}</td>
              <td className="text-xs">
                {e.admissionMode ? (
                  <span className="inline-block px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#2667ff] font-bold text-[10px] whitespace-nowrap">
                    {e.admissionMode}
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>

              <td className="text-xs text-slate-400 whitespace-nowrap">
                {e.createdAt ? new Date(e.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit", month: "short", year: "numeric",
                }) : "—"}
              </td>

              <td>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelected(e)}
                    title="View"
                    className="w-8 h-8 rounded-full bg-[#F4F5F8] text-slate-600 hover:bg-[#2667ff] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <RiEyeLine size={14} />
                  </button>
                  <button
                    onClick={() => setConfirmId(e._id)}
                    title="Delete"
                    className="w-8 h-8 rounded-full bg-[#F4F5F8] text-slate-600 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <RiDeleteBin6Line size={14} />
                  </button>
                </div>
              </td>
            </AnimRow>
          ))
        )}
      </TableWrap>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ""}>
        {selected && (
          <div>
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-[#EEF3FF] flex items-center justify-center text-[#2667ff] text-xl font-black">
                {selected.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
            </div>

            <ModalRow label="Name" value={selected.name} />
            <ModalRow label="Email" value={selected.email} />
            <ModalRow label="Phone" value={selected.phone} />
            {selected.course && <ModalRow label="Course" value={selected.course} />}
            {selected.admissionMode && <ModalRow label="Admission Mode" value={selected.admissionMode} />}
            <ModalRow
              label="Submitted"
              value={selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-IN") : "—"}
            />

            <div className="flex flex-wrap gap-2.5 mt-6">
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex items-center gap-1.5 bg-[#EEF3FF] text-[#2667ff] px-4 py-2 rounded-full text-xs font-bold hover:bg-[#2667ff] hover:text-white transition-all"
              >
                <RiMailLine size={14} /> Send Email
              </a>
              <a
                href={`tel:${selected.phone}`}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all"
              >
                <RiPhoneLine size={14} /> Call
              </a>
              <button
                onClick={() => setConfirmId(selected._id)}
                className="inline-flex items-center gap-1.5 bg-rose-500 text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-rose-600 transition-all"
              >
                <RiDeleteBin6Line size={13} /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
