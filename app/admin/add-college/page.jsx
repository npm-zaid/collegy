"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RiArrowLeftLine } from "react-icons/ri";
import { PageHeader, Btn, ToastProvider, useToast } from "../../../admin-compo/AdminUi";
import { getToken } from "../../../lib/auth";
import CollegeForm from "../../../admin-compo/CollegeForm";

const API = "https://finale-beacon-backend.vercel.app";

export default function AddCollegePage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (fd) => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API}/api/admin/colleges`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.errors?.join(", ") || data.message || "Failed to add college", "error");
        return;
      }
      setSaved(true);
      toast(`${data.data.collegeName} added successfully`, "success");
      setTimeout(() => setSaved(false), 2500);
    } catch {
      toast("Network error — please try again", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Add New College"
        subtitle="Fill in institute details, campus media, placements, and courses"
        action={
          <Btn variant="ghost" onClick={() => router.push("/admin/colleges")} className="!rounded-full">
            <RiArrowLeftLine size={14} /> All Colleges
          </Btn>
        }
      />
      <CollegeForm
        mode="add"
        onSubmit={handleSubmit}
        onBack={() => router.push("/admin/colleges")}
        loading={loading}
        saved={saved}
        toast={toast}
      />
    </>
  );
}
