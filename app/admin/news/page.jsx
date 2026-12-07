"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiAddLine,
  RiDeleteBin6Line,
  RiExternalLinkLine,
  RiSearchLine,
  RiNewspaperLine,
} from "react-icons/ri";
import { PageHeader, Chip, ToastProvider, useToast } from "../../../admin-compo/AdminUi";

const API = "https://finale-beacon-backend.vercel.app";

const CAT_COLOR_MAP = {
  Exam: "blue",
  Admission: "purple",
  Academics: "green",
  All: "gray",
};

function NewsCard({ article, onDelete }) {
  const ref = useRef(null);

  const handleDelete = async () => {
    gsap.to(ref.current, {
      opacity: 0,
      x: 24,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => onDelete(article._id || article.id),
    });
  };

  return (
    <div
      ref={ref}
      className="news-card bg-white border border-slate-200/75 rounded-[22px] p-5 flex items-start gap-4 shadow-sm hover:border-[#2667ff]/35 hover:shadow-md transition-all duration-200"
    >
      <div className="w-10 h-10 rounded-full bg-[#EEF3FF] text-[#2667ff] flex items-center justify-center shrink-0 mt-0.5">
        <RiNewspaperLine size={18} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <Chip label={article.category} color={CAT_COLOR_MAP[article.category] || "gray"} />
          <span className="text-[11px] text-slate-500 font-semibold">{article.source}</span>
          <span className="text-[11px] text-slate-300">·</span>
          <span className="text-[11px] text-slate-400 font-semibold">{article.date}</span>
        </div>
        <h3 className="font-black text-sm text-slate-900 leading-snug mb-1">
          {article.title}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
          {article.summary}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {article.url && article.url !== "#" && (
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-600 hover:bg-[#2667ff] hover:text-white transition-colors"
          >
            <RiExternalLinkLine size={14} />
          </a>
        )}
        <button
          onClick={handleDelete}
          className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center text-slate-600 hover:bg-rose-500 hover:text-white transition-colors"
        >
          <RiDeleteBin6Line size={14} />
        </button>
      </div>
    </div>
  );
}

export default function NewsPage() {
  const router = useRouter();
  const toast = useToast();
  const listRef = useRef(null);
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");

  const CATS = ["All", "Academics", "Exam", "Admission"];

  useEffect(() => {
    fetch(`${API}/api/notifications`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setArticles(data.data);
      })
      .catch((err) => console.error(err));
  }, []);

  const filtered = articles.filter((a) => {
    const matchSearch = [a.title, a.summary, a.source].some((f) =>
      f?.toLowerCase().includes(search.toLowerCase())
    );
    const matchCat = catFilter === "All" || a.category === catFilter || a.tag === catFilter;
    return matchSearch && matchCat;
  });

  useLayoutEffect(() => {
    if (!listRef.current) return;
    const cards = listRef.current.querySelectorAll(".news-card");
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, stagger: 0.035, duration: 0.32, ease: "power3.out", clearProps: "all" }
      );
    }, listRef);
    return () => ctx.revert();
  }, [catFilter, filtered.length]);

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/api/notifications/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => (a._id || a.id) !== id));
        toast("Article deleted", "success");
      } else {
        toast("Failed to delete", "error");
      }
    } catch (err) {
      console.error(err);
      toast("Network error", "error");
    }
  };

  return (
    <>
      <ToastProvider />
      <PageHeader
        title="Latest News"
        subtitle={`${articles.length} articles published`}
        action={
          <button
            onClick={() => router.push("/admin/add-news")}
            className="inline-flex items-center gap-1.5 bg-[#2667ff] text-white px-5 py-2.5 rounded-full text-xs font-black hover:bg-[#1a52db] transition-colors shadow-md shadow-[#2667ff]/20"
          >
            <RiAddLine size={16} /> Add News
          </button>
        }
      />

      {/* Pill Search + Category pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5 rounded-full bg-[#EFEFF3] border border-slate-200/60 px-4 py-2.5 w-full sm:max-w-sm">
          <RiSearchLine size={15} className="text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                catFilter === c
                  ? "bg-[#181A1F] text-white shadow-sm"
                  : "bg-white border border-slate-200/80 text-slate-600 hover:border-[#2667ff]/40 hover:text-[#2667ff]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div ref={listRef} className="flex flex-col gap-3">
        {filtered.length > 0 ? (
          filtered.map((article) => (
            <NewsCard key={article._id || article.id} article={article} onDelete={handleDelete} />
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-[24px] border border-slate-200/75 text-slate-400">
            <RiNewspaperLine size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="font-bold text-sm text-slate-600">No articles match your search.</p>
            <button
              onClick={() => { setSearch(""); setCatFilter("All"); }}
              className="mt-3 text-[#2667ff] text-xs font-bold hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </>
  );
}
