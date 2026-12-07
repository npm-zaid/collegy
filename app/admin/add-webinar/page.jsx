"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiSendPlaneLine,
  RiRestartLine,
  RiCheckboxCircleLine,
  RiMicLine,
  RiCalendarLine,
  RiPlayFill,
  RiTimeLine,
  RiGroupLine,
  RiArrowLeftLine,
  RiLightbulbLine,
} from "react-icons/ri";
import {
  PageHeader,
  FormCard,
  FormGroup,
  Input,
  Select,
  Textarea,
  Btn,
  ToastProvider,
  useToast,
} from "../../../admin-compo/AdminUi";
import { createWebinarApi } from "../../../lib/webinarApi";

const STATUS_OPTIONS = ["UPCOMING", "LIVE", "RECORDED"];
const CATEGORY_OPTIONS = [
  "Engineering",
  "Medical",
  "Management",
  "Admissions",
  "Scholarship",
  "Law",
  "Design",
  "Study Abroad",
  "General",
];
const POPULAR_ICONS = ["🎯", "🔬", "📝", "🏆", "⚙️", "💼", "📚", "✈️", "💰", "⚖️", "🎓", "🚀"];

const EMPTY_FORM = {
  title: "",
  name: "",
  url: "",
  status: "UPCOMING",
  category: "Engineering",
  time: "Tomorrow · 5:00 PM",
  viewers: "500+ registered",
  icon: "🎯",
  description: "",
};

export default function AddWebinarPage() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const setIcon = (emoji) =>
    setForm((prev) => ({ ...prev, icon: emoji }));

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast("Webinar title is required", "warning");
      return;
    }
    if (!form.name.trim()) {
      toast("Speaker / Host name is required", "warning");
      return;
    }
    if (!form.url.trim()) {
      toast("Webinar URL is required", "warning");
      return;
    }

    setSaving(true);
    try {
      await createWebinarApi(form);
      setSaved(true);
      toast("Webinar published successfully", "success");
      setTimeout(() => {
        router.push("/admin/webinars");
      }, 1200);
    } catch (err) {
      console.error(err);
      toast(err.message || "Failed to publish webinar", "error");
    } finally {
      setSaving(false);
    }
  };

  const isLive = form.status === "LIVE";
  const isUpcoming = form.status === "UPCOMING";
  const isRecorded = form.status === "RECORDED";

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Add New Webinar"
        subtitle="Schedule live webinars, expert sessions, and recordings"
        action={
          <Btn
            variant="ghost"
            onClick={() => router.push("/admin/webinars")}
            className="!rounded-full"
          >
            <RiArrowLeftLine size={14} /> All Webinars
          </Btn>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form fields */}
        <div className="xl:col-span-2">
          <FormCard title="Webinar Details" index={0}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormGroup label="Webinar Title *" full>
                <Input
                  placeholder="e.g. IIT JEE 2025 Comprehensive Strategy"
                  value={form.title}
                  onChange={set("title")}
                />
              </FormGroup>

              <FormGroup label="Speaker / Host Name *">
                <Input
                  placeholder="e.g. Dr. Ramesh Kumar"
                  value={form.name}
                  onChange={set("name")}
                />
              </FormGroup>

              <FormGroup label="Status">
                <Select
                  options={STATUS_OPTIONS}
                  value={form.status}
                  onChange={set("status")}
                />
              </FormGroup>

              <FormGroup label="Webinar Link / URL *" full>
                <Input
                  placeholder="e.g. https://meet.google.com/xyz or https://collegy.in/register"
                  value={form.url}
                  onChange={set("url")}
                />
              </FormGroup>

              <FormGroup label="Schedule / Timing">
                <Input
                  placeholder="e.g. Tomorrow · 5:00 PM or Live now"
                  value={form.time}
                  onChange={set("time")}
                />
              </FormGroup>

              <FormGroup label="Registered / Viewers Count">
                <Input
                  placeholder="e.g. 850 registered or 1.2K watching"
                  value={form.viewers}
                  onChange={set("viewers")}
                />
              </FormGroup>

              <FormGroup label="Category">
                <Select
                  options={CATEGORY_OPTIONS}
                  value={form.category}
                  onChange={set("category")}
                />
              </FormGroup>

              <FormGroup label="Icon / Emoji">
                <div className="flex items-center gap-2.5">
                  <div className="w-20 shrink-0 text-center">
                    <Input value={form.icon} onChange={set("icon")} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_ICONS.map((emoji) => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => setIcon(emoji)}
                        className={`w-8 h-8 rounded-full border text-sm flex items-center justify-center transition-all ${
                          form.icon === emoji
                            ? "bg-[#2667ff] text-white border-[#2667ff] scale-105 shadow-sm"
                            : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </FormGroup>

              <FormGroup label="Description (Optional)" full>
                <Textarea
                  placeholder="Brief summary of what students will learn during this session…"
                  value={form.description}
                  onChange={set("description")}
                  rows={4}
                />
              </FormGroup>
            </div>
          </FormCard>

          <div className="flex flex-wrap items-center gap-3">
            <Btn
              onClick={handleSubmit}
              disabled={saving}
              className={`!rounded-full ${saved ? "!bg-emerald-500" : ""}`}
            >
              {saved ? (
                <>
                  <RiCheckboxCircleLine size={15} /> Published!
                </>
              ) : saving ? (
                "Publishing..."
              ) : (
                <>
                  <RiSendPlaneLine size={15} /> Publish Webinar
                </>
              )}
            </Btn>
            <Btn
              variant="ghost"
              onClick={() => setForm(EMPTY_FORM)}
              className="!rounded-full"
            >
              <RiRestartLine size={14} /> Reset
            </Btn>
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="xl:col-span-1">
          <div className="sticky top-24 space-y-5">
            <div className="bg-white rounded-[24px] border border-slate-200/75 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.03)]">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-4">
                Dashboard Card Preview
              </div>

              <div className="bg-[#EEF3FF]/60 p-5 rounded-[22px] border border-[#2667ff]/15 flex items-center justify-center">
                <div className="w-full max-w-[270px] bg-white rounded-[20px] p-5 border border-[#2667ff]/30 shadow-[0_10px_28px_rgba(38,103,255,0.08)]">
                  {/* Top: icon + status badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <span className="text-xl shrink-0 mt-0.5">{form.icon || "🎯"}</span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#181A1F] leading-tight line-clamp-2">
                          {form.title || "Webinar Headline"}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 truncate">
                          <RiMicLine size={11} className="shrink-0" />
                          <span className="truncate">{form.name || "Speaker Name"}</span>
                        </p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black shrink-0 ${
                        isLive
                          ? "bg-rose-50 text-rose-600"
                          : isUpcoming
                          ? "bg-[#EEF3FF] text-[#2667ff]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isLive && (
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
                        </span>
                      )}
                      {isUpcoming && <RiCalendarLine size={10} />}
                      {isRecorded && <RiPlayFill size={10} />}
                      {form.status}
                    </div>
                  </div>

                  {/* Meta row */}
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                    <div className="flex flex-col gap-0.5 text-[10px] text-slate-400 min-w-0">
                      <span className="flex items-center gap-1 truncate">
                        <RiGroupLine size={11} className="shrink-0" />{" "}
                        {form.viewers || "500+ registered"}
                      </span>
                      <span className="flex items-center gap-1 truncate">
                        <RiTimeLine size={11} className="shrink-0" />{" "}
                        {form.time || "Upcoming"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold shrink-0 transition-all ${
                        isLive
                          ? "bg-rose-500 text-white"
                          : isUpcoming
                          ? "bg-[#2667ff] text-white"
                          : "bg-[#181A1F] text-white"
                      }`}
                    >
                      {isLive ? "Join" : isUpcoming ? "Register" : "Watch"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Helper */}
            <div className="bg-[#EEF3FF] border border-[#2667ff]/15 rounded-[22px] p-5">
              <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#2667ff] mb-2">
                <RiLightbulbLine size={14} /> Pro Tip
              </div>
              <p className="text-[12px] text-slate-700 leading-relaxed font-medium">
                When students click <strong>Register</strong>, <strong>Join</strong>, or{" "}
                <strong>Watch</strong> on the home dashboard marquee, they are directed straight to
                your webinar link.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
