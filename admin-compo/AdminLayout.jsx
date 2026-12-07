"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import {
  RiDashboardLine,
  RiGraduationCapLine,
  RiAddCircleLine,
  RiMessage3Line,
  RiBriefcaseLine,
  RiNewspaperLine,
  RiFileAddLine,
  RiGroupLine,
  RiLogoutBoxRLine,
  RiVideoLine,
  RiUserStarLine,
  RiCalendarCheckLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiSearchLine,
  RiShareForwardLine,
  RiUserLine,
} from "react-icons/ri";

const NAV = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: RiDashboardLine, href: "/admin" },
      { id: "users", label: "Registered Users", icon: RiGroupLine, href: "/admin/users" },
    ],
  },
  {
    label: "Mentors",
    items: [
      { id: "mentors", label: "All Mentors", icon: RiUserStarLine, href: "/admin/mentors" },
      { id: "add-mentor", label: "Add Mentor", icon: RiAddCircleLine, href: "/admin/add-mentor" },
      { id: "sessions", label: "Sessions", icon: RiCalendarCheckLine, href: "/admin/sessions" },
    ],
  },
  {
    label: "Colleges",
    items: [
      { id: "colleges", label: "College List", icon: RiGraduationCapLine, href: "/admin/colleges" },
      { id: "add-college", label: "Add College", icon: RiAddCircleLine, href: "/admin/add-college" },
    ],
  },
  {
    label: "Requests",
    items: [
      { id: "consultations", label: "Consultations", icon: RiMessage3Line, href: "/admin/consultations" },
      { id: "internships", label: "Internships", icon: RiBriefcaseLine, href: "/admin/internships" },
      { id: "referrals", label: "Referrals", icon: RiShareForwardLine, href: "/admin/referrals" },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "news", label: "Latest News", icon: RiNewspaperLine, href: "/admin/news" },
      { id: "add-news", label: "Add News", icon: RiFileAddLine, href: "/admin/add-news" },
      { id: "webinars", label: "Webinar List", icon: RiVideoLine, href: "/admin/webinars" },
      { id: "add-webinar", label: "Add Webinar", icon: RiAddCircleLine, href: "/admin/add-webinar" },
    ],
  },
];

const COLLAPSED_W = 64; // px (px-3 = 12px*2 + 40px button = 64px)
const EXPANDED_W = 232; // px

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const sidebarRef = useRef(null);
  const canvasRef = useRef(null);
  const headerRef = useRef(null);
  const mainRef = useRef(null);
  const tlRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [pendingVerifyCount, setPendingVerifyCount] = useState(0);

  const isLoginPage = pathname === "/admin/login";

  const cleanPath = (pathname || "/admin").replace(/\/$/, "") || "/admin";
  const isDashboard = cleanPath === "/admin";
  const allItems = NAV.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.href === cleanPath);
  const pageTitle = activeItem ? activeItem.label : "Dashboard";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin_token");
    document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; Max-Age=0";
    router.push("/admin/login");
  };

  useEffect(() => {
    if (isLoginPage) return;
    let active = true;
    (async () => {
      try {
        const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
        if (!token) return;
        const res = await fetch("/api/sessions?status=pending_verification", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.data)) {
          setPendingVerifyCount(json.data.length);
        }
      } catch { /* ignore */ }
    })();
    return () => { active = false; };
  }, [isLoginPage, pathname]);

  // Initial mount setup: set collapsed width & hide labels cleanly; cinematic entrance when arriving from /admin/login
  useLayoutEffect(() => {
    if (isLoginPage || !sidebarRef.current) return;
    const cinematicTs =
      typeof window !== "undefined" ? sessionStorage.getItem("admin_cinematic_enter") : null;
    const isCinematic = Boolean(cinematicTs && Date.now() - Number(cinematicTs) < 6000);

    const ctx = gsap.context(() => {
      gsap.set(sidebarRef.current, { width: COLLAPSED_W });
      gsap.set(".sidebar-label", { opacity: 0, x: -6 });
      gsap.set(".sidebar-divider", { opacity: 1 });

      if (isCinematic) {
        gsap.fromTo(
          sidebarRef.current,
          { x: -28, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            force3D: true,
            clearProps: "transform,opacity",
          }
        );
        gsap.fromTo(
          ".rail-item",
          { opacity: 0, x: -12 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.024,
            delay: 0.12,
            duration: 0.42,
            ease: "power3.out",
            clearProps: "opacity,transform",
          }
        );
        if (canvasRef.current) {
          gsap.fromTo(
            canvasRef.current,
            { opacity: 0, scale: 0.93, y: 24, filter: "blur(6px)" },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.85,
              ease: "power4.out",
              force3D: true,
              clearProps: "all",
              onComplete: () => {
                sessionStorage.removeItem("admin_cinematic_enter");
              },
            }
          );
        }
        if (headerRef.current) {
          gsap.fromTo(
            headerRef.current,
            { opacity: 0, y: -14 },
            {
              opacity: 1,
              y: 0,
              delay: 0.18,
              duration: 0.55,
              ease: "power3.out",
              clearProps: "all",
            }
          );
        }
      } else {
        gsap.fromTo(
          ".rail-item",
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.018,
            duration: 0.28,
            ease: "power3.out",
            clearProps: "opacity,transform",
          }
        );
      }
    }, sidebarRef);
    return () => ctx.revert();
  }, [isLoginPage]);

  // Buttery GSAP toggle without React style overrides
  const toggleSidebar = () => {
    if (isLoginPage || !sidebarRef.current) return;
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);

    if (tlRef.current) tlRef.current.kill();

    const sidebar = sidebarRef.current;
    const labels = sidebar.querySelectorAll(".sidebar-label");
    const dividers = sidebar.querySelectorAll(".sidebar-divider");

    const tl = gsap.timeline();
    tlRef.current = tl;

    if (nextOpen) {
      tl.to(dividers, { opacity: 0, duration: 0.12, ease: "power1.out" }, 0)
        .to(sidebar, { width: EXPANDED_W, duration: 0.42, ease: "expo.out" }, 0)
        .fromTo(
          labels,
          { opacity: 0, x: -8 },
          { opacity: 1, x: 0, duration: 0.24, stagger: 0.01, ease: "power2.out" },
          0.1
        );
    } else {
      tl.to(labels, { opacity: 0, x: -6, duration: 0.14, ease: "power2.in" }, 0)
        .to(sidebar, { width: COLLAPSED_W, duration: 0.36, ease: "power3.inOut" }, 0.06)
        .to(dividers, { opacity: 1, duration: 0.18, ease: "power1.out" }, 0.22);
    }
  };

  // Subtle route-change content entrance
  useLayoutEffect(() => {
    if (isLoginPage || !mainRef.current) return;
    const cinematicTs =
      typeof window !== "undefined" ? sessionStorage.getItem("admin_cinematic_enter") : null;
    if (cinematicTs && Date.now() - Number(cinematicTs) < 6000) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.26, ease: "power2.out", clearProps: "all" }
      );
    });
    return () => ctx.revert();
  }, [pathname, isLoginPage]);

  const handleQuickJump = (e) => {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    const match = allItems.find((i) => i.label.toLowerCase().includes(q));
    if (match) {
      router.push(match.href);
      setQuickQuery("");
    }
  };

  if (isLoginPage) {
    return <div className="min-h-screen bg-[#181A1F]">{children}</div>;
  }

  return (
    <div className="flex h-screen max-h-screen bg-[#181A1F] p-2.5 sm:p-3.5 overflow-hidden">
      {/* Dark left rail / GSAP-animated expandable sidebar */}
      <aside
        ref={sidebarRef}
        className="w-16 flex flex-col h-full shrink-0 text-white overflow-hidden px-3"
      >
        {/* Logo — blends cleanly into dark frame */}
        <div
          onClick={() => router.push("/admin")}
          className="flex items-center h-14 mt-1 mb-3 cursor-pointer shrink-0 overflow-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center shrink-0 overflow-hidden">
            <img src="/finale-b-lgo.png" alt="FinaleBeacon" className="w-9 h-9 object-contain" />
          </div>
          <span className="sidebar-label ml-2.5 text-xs font-black tracking-wide text-white/95 whitespace-nowrap">
            FinaleBeacon
          </span>
        </div>

        {/* Nav Icons / Items (identical geometry in open & collapsed states so zero layout jump) */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 py-1 no-scrollbar">
          {NAV.map((group, gi) => (
            <div key={group.label}>
              {gi > 0 && (
                <div className="relative h-5 flex items-center mt-1">
                  <div className="sidebar-divider absolute left-2 right-2 h-px bg-white/10 pointer-events-none" />
                  <span className="sidebar-label pl-2.5 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 whitespace-nowrap">
                    {group.label}
                  </span>
                </div>
              )}
              {gi === 0 && (
                <div className="relative h-5 flex items-center">
                  <span className="sidebar-label pl-2.5 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 whitespace-nowrap">
                    {group.label}
                  </span>
                </div>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = cleanPath === item.href;
                  const showBadge = item.id === "sessions" && pendingVerifyCount > 0;

                  return (
                    <button
                      key={item.id}
                      onClick={() => router.push(item.href)}
                      title={!isOpen ? item.label : undefined}
                      className={`rail-item relative w-full h-10 rounded-xl flex items-center overflow-hidden transition-colors duration-150 ${
                        active
                          ? "bg-[#2667ff] text-white shadow-md shadow-[#2667ff]/30 font-bold"
                          : "text-zinc-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="w-10 h-10 flex items-center justify-center shrink-0">
                        <Icon size={18} />
                      </span>
                      <span className="sidebar-label flex-1 text-left text-[13px] whitespace-nowrap truncate pr-2">
                        {item.label}
                      </span>
                      {showBadge && isOpen && (
                        <span className="sidebar-label mr-2 bg-amber-400 text-zinc-950 text-[10px] font-black px-2 py-0.5 rounded-full shrink-0">
                          {pendingVerifyCount}
                        </span>
                      )}
                      {showBadge && !isOpen && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout pinned bottom */}
        <div className="pt-2.5 pb-1.5 border-t border-white/10 shrink-0">
          <button
            onClick={handleLogout}
            title={!isOpen ? "Logout" : undefined}
            className="rail-item w-full h-10 rounded-xl flex items-center overflow-hidden transition-colors duration-150 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
          >
            <span className="w-10 h-10 flex items-center justify-center shrink-0">
              <RiLogoutBoxRLine size={18} />
            </span>
            <span className="sidebar-label text-[13px] font-semibold whitespace-nowrap">
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Nested Light Rounded App Canvas */}
      <div
        ref={canvasRef}
        className="flex-1 flex flex-col h-full min-h-0 min-w-0 bg-[#F7F8FB] rounded-[28px] overflow-hidden shadow-2xl"
      >
        <header
          ref={headerRef}
          className="h-[68px] px-6 sm:px-7 flex items-center justify-between gap-4 border-b border-slate-200/60 bg-white/85 backdrop-blur shrink-0"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-[#EEF3FF] hover:text-[#2667ff] hover:border-[#2667ff]/30 transition-colors shrink-0"
            >
              {isOpen ? <RiMenuFoldLine size={17} /> : <RiMenuUnfoldLine size={17} />}
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-tight truncate">
                {pageTitle}
              </h1>
              <p className="text-[11px] font-medium text-slate-400 hidden sm:block truncate">
                FinaleBeacon Admin Workspace
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickJump} className="hidden md:flex items-center gap-2 bg-[#EFEFF3] rounded-full px-4 py-2 w-72 lg:w-80">
            <RiSearchLine size={15} className="text-slate-400 shrink-0" />
            <input
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Jump to section (e.g. Mentors, Sessions)…"
              className="w-full bg-transparent text-xs font-medium text-slate-700 outline-none placeholder:text-slate-400"
            />
          </form>

          <button
            onClick={() => router.push("/admin/sessions")}
            className="flex items-center gap-2 bg-[#181A1F] text-white rounded-full pl-2.5 pr-4 py-1.5 text-xs font-bold hover:bg-[#2667ff] transition-colors shrink-0"
          >
            <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
              <RiUserLine size={13} />
            </span>
            <span>Admin</span>
            {pendingVerifyCount > 0 && (
              <span className="ml-0.5 bg-amber-400 text-zinc-950 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {pendingVerifyCount}
              </span>
            )}
          </button>
        </header>

        <main
          ref={mainRef}
          className={`flex-1 min-h-0 overflow-x-hidden p-5 sm:p-6 ${
            isDashboard ? "overflow-y-auto lg:overflow-hidden" : "overflow-y-auto"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
