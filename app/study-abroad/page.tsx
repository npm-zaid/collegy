"use client";
// Save as app/study-abroad/page.jsx
// Pattern: EDITORIAL chapters (big numerals, eyebrow + italic headline) + BENTO grids inside each chapter. Brand blue: #2667ff (design.md §2.1).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import RoundCarousel from "../../components/RoundCarousel";
import {
  Globe2, ArrowRight, Plane,
  GraduationCap, ChevronDown, FileText, Landmark,
  Search, Quote, Star, ShieldCheck, X, Compass,
  Award, ExternalLink,
} from "lucide-react";

// ─── helpers (design.md §10) ──────────────────────────────────────────────────

// ─── content ──────────────────────────────────────────────────────────────────
const OVERSEAS_CHOICES = [
  {
    id: "canada",
    name: "Canada",
    shortName: "Canada",
    flag: "🇨🇦",
    tag: "3 Yrs PGWP",
    pswork: "Up to 3 yrs (PGWP)",
    exploreTerm: "Canada",
    src: "https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=800&auto=format&fit=crop",
    cardBg: "bg-[#FFE4E6]/80",
    headline: "Study in Canada",
    subtitle: "Destination overview, tuition, intakes, PGWP & requirements",
    overview: [
      "Canada is a premier destination for international students seeking globally recognized degrees, paid co-op programs, and structured immigration pathways across tech, business, healthcare, and engineering.",
      "With bilingual cosmopolitan cities and strong employer-backed institutions, graduates benefit from transparent work authorization under the Post-Graduation Work Permit (PGWP).",
    ],
    modules: [
      {
        title: "Co-op & Work-Integrated Learning",
        description: "Many Canadian universities integrate paid industrial co-op terms directly into undergraduate and graduate curricula.",
      },
      {
        title: "Designated Learning Institutions (DLI)",
        description: "Check DLI status and field-of-study PGWP eligibility before applying for a Canadian Study Permit.",
      },
    ],
    detailsTitle: "Canada Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Fall (September), Winter (January), and Summer (May/June – limited programs)"] },
      { label: "Avg. Tuition Fees", values: ["CAD $20,000 – $35,000 / year (~₹13–30 Lakhs), depending on program"] },
      { label: "Living Cost / Funds", values: ["Approx. CAD $22,895 / year proof of living funds (excluding tuition)"] },
      { label: "Accepted Exams", values: ["IELTS (6.0–6.5+ overall), TOEFL iBT, PTE Academic; GMAT/GRE for select PG"] },
      { label: "Academic Eligibility", values: ["High school transcripts for UG; 3 or 4-year Bachelor's (60–70%+) for PG"] },
      { label: "Post-Study Work Visa", values: ["PGWP up to 3 years (subject to eligible degree/field-of-study rules)"] },
      { label: "Popular Fields", values: ["Computer Science, Data Analytics, Business/MBA, Engineering, Supply Chain"] },
      { label: "Top Universities", values: ["University of Toronto, UBC, McGill University, University of Waterloo"] },
    ],
    formatTables: [
      {
        title: "Canada Key Study Pathways",
        columns: ["Level", "Typical Duration", "Key Entry Requirements", "Post-Study Permit"],
        rows: [
          ["Bachelor's / UG Diploma", "3 – 4 years", "Class 12 transcripts + IELTS 6.0+ (no band < 6.0)", "Up to 3 yrs PGWP (DLI eligible)"],
          ["Master's / PG Diploma", "1 – 2 years", "Bachelor's degree (60–70%+) + IELTS 6.5+", "Up to 3 yrs PGWP"],
        ],
      },
    ],
  },
  {
    id: "uk",
    name: "United Kingdom",
    shortName: "UK",
    flag: "🇬🇧",
    tag: "2 Yrs PSW",
    pswork: "2 yrs (Graduate Route)",
    exploreTerm: "UK",
    src: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800&auto=format&fit=crop",
    cardBg: "bg-[#E0F2FE]/80",
    headline: "Study in United Kingdom",
    subtitle: "Destination overview, 1-year Master's, Russell Group & Graduate Route",
    overview: [
      "The United Kingdom offers centuries-old academic heritage paired with intensive, industry-focused 1-year Master's degrees that significantly reduce overall tuition and living expenditure.",
      "Home to Russell Group research universities and global financial and creative hubs, the UK provides a straightforward 2-year post-study Graduate Route visa.",
    ],
    modules: [
      {
        title: "1-Year Fast-Track Master's",
        description: "Most full-time UK Master's programs are completed in 12 months, enabling faster entry into the workforce.",
      },
      {
        title: "UCAS & Direct PG Portals",
        description: "Undergraduate courses apply via UCAS while postgraduate programs apply directly to universities.",
      },
    ],
    detailsTitle: "United Kingdom Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Autumn (September/October) and Spring (January/February – select courses)"] },
      { label: "Avg. Tuition Fees", values: ["Classroom: £15,000 – £22,000 / yr | Lab/Russell Group: £22,000 – £38,000+ / yr"] },
      { label: "Living Cost / Funds", values: ["Approx. £1,376/month (Inner London) or £1,023/month (outside London, up to 9 months)"] },
      { label: "Accepted Exams", values: ["IELTS for UKVI (6.5 overall, min 5.5/band), PTE Academic, TOEFL iBT"] },
      { label: "Academic Eligibility", values: ["Class 12 / A-Levels for UG; 60%+ / 2:1 Honors Bachelor's for PG"] },
      { label: "Post-Study Work Visa", values: ["Graduate Route Visa — 2 years (3 years for PhD graduates)"] },
      { label: "Popular Fields", values: ["Finance & Management, AI & Data Science, Law, Media, Life Sciences"] },
      { label: "Top Universities", values: ["Oxford, Cambridge, Imperial College London, UCL, University of Edinburgh"] },
    ],
    formatTables: [
      {
        title: "UK Degree Structure & Visa Snapshot",
        columns: ["Degree Level", "Duration", "English Requirement", "Post-Study Rights"],
        rows: [
          ["Undergraduate (BA/BSc/BEng)", "3 years (4 in Scotland)", "IELTS 6.0 – 6.5 overall", "2 yrs Graduate Route"],
          ["Postgraduate (MA/MSc/MBA)", "1 year (12 months)", "IELTS 6.5 – 7.0 overall", "2 yrs Graduate Route (3 yrs PhD)"],
        ],
      },
    ],
  },
  {
    id: "australia",
    name: "Australia",
    shortName: "Australia",
    flag: "🇦🇺",
    tag: "2–3 Yrs 485",
    pswork: "2–3 yrs (Subclass 485)",
    exploreTerm: "Australia",
    src: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=800&auto=format&fit=crop",
    cardBg: "bg-[#FEF3C7]/80",
    headline: "Study in Australia",
    subtitle: "Destination overview, Go8 universities, GS test & Subclass 485 visa",
    overview: [
      "Australia stands out for its Group of Eight (Go8) research universities, high graduate employability, and multicultural cities like Melbourne, Sydney, Brisbane, and Perth.",
      "Applications require fulfilling the Genuine Student (GS) assessment alongside proof of living funds and Overseas Student Health Cover (OSHC).",
    ],
    detailsTitle: "Australia Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Semester 1 (February/March) and Semester 2 (July/August)"] },
      { label: "Avg. Tuition Fees", values: ["AUD $30,000 – $45,000+ / year (higher for medicine/engineering)"] },
      { label: "Living Cost / Funds", values: ["Minimum annual living proof set at AUD $29,710 + OSHC health cover"] },
      { label: "Accepted Exams", values: ["IELTS (6.5 overall, no band < 6.0), PTE Academic, TOEFL iBT"] },
      { label: "Academic Eligibility", values: ["Recognized Class 12 for UG; Bachelor's degree + Genuine Student (GS) check for PG"] },
      { label: "Post-Study Work Visa", values: ["Temporary Graduate Visa (Subclass 485): 2 yrs (UG/Master's coursework), up to 3 yrs (Research/PhD)"] },
      { label: "Popular Fields", values: ["Business Analytics, IT & Cybersecurity, Engineering, Nursing, Hospitality"] },
      { label: "Top Universities", values: ["University of Melbourne, UNSW Sydney, University of Sydney, ANU, Monash"] },
    ],
    formatTables: [
      {
        title: "Australia Study & Graduate Visa Matrix",
        columns: ["Qualification", "Duration", "Work During Study", "Post-Study Work (Subclass 485)"],
        rows: [
          ["Bachelor's / Coursework Master's", "2 – 4 years", "Up to 48 hrs / fortnight", "2 years (extensions in select regional/skill zones)"],
          ["Research Master's / PhD", "2 – 4 years", "Unlimited research/term flex", "Up to 3 years"],
        ],
      },
    ],
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    shortName: "New Zealand",
    flag: "🇳🇿",
    tag: "3 Yrs Visa",
    pswork: "Up to 3 yrs (PSWV)",
    exploreTerm: "New Zealand",
    src: "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=80&w=800&auto=format&fit=crop",
    cardBg: "bg-[#CCFBF1]/80",
    headline: "Study in New Zealand",
    subtitle: "Destination overview, 8 state universities & 3-year post-study work rights",
    overview: [
      "New Zealand blends all-public, QS-ranked research universities with low student-to-faculty ratios, safe campuses, and clear skill-shortage employment pathways.",
      "Graduates completing Level 7 Bachelor's or higher postgraduate qualifications can access up to 3 years of open Post-Study Work Visa rights.",
    ],
    detailsTitle: "New Zealand Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Semester 1 (February/March) and Semester 2 (July)"] },
      { label: "Avg. Tuition Fees", values: ["NZD $28,000 – $45,000+ / year across UG and PG programs"] },
      { label: "Living Cost / Funds", values: ["Approx. NZD $20,000 / year proof of living funds + return airfare"] },
      { label: "Accepted Exams", values: ["IELTS 6.0 (UG) – 6.5 (PG), PTE Academic, TOEFL iBT"] },
      { label: "Academic Eligibility", values: ["University entrance equivalent for UG; recognized Bachelor's for PG"] },
      { label: "Post-Study Work Visa", values: ["Up to 3 years for Bachelor's (Level 7) or higher degrees"] },
      { label: "Popular Fields", values: ["IT & Software, Agriculture & AgriTech, Hospitality, Supply Chain, Civil Engg"] },
      { label: "Top Universities", values: ["University of Auckland, University of Otago, Victoria University of Wellington, Canterbury"] },
    ],
    formatTables: [
      {
        title: "New Zealand Qualification Levels",
        columns: ["Level", "Program Type", "Typical IELTS", "Post-Study Visa"],
        rows: [
          ["NZQF Level 7", "Bachelor's Degree / Grad Diploma", "6.0 overall (no band < 5.5)", "Up to 3 years (for Level 7+ degrees)"],
          ["NZQF Level 8–10", "PG Diploma / Master's / PhD", "6.5 overall (no band < 6.0)", "Up to 3 years"],
        ],
      },
    ],
  },
  {
    id: "france",
    name: "France",
    shortName: "France",
    flag: "🇫🇷",
    tag: "2 Yrs RECE",
    pswork: "Up to 24 mos (RECE)",
    exploreTerm: "France",
    src: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?q=80&w=800&auto=format&fit=crop",
    cardBg: "bg-[#FCE7F3]/80",
    headline: "Study in France",
    subtitle: "Destination overview, subsidized public universities, Grandes Écoles & Campus France",
    overview: [
      "France is a European powerhouse for management, luxury, fashion, engineering, and AI research, offering heavily subsidized public university tuition alongside elite Grandes Écoles.",
      "Non-EU applicants apply through the official Campus France (Études en France) portal and Master's graduates qualify for up to a 24-month post-study job-search visa (APS / RECE).",
    ],
    detailsTitle: "France Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Fall (September/October) and Spring (January/February – select programs)"] },
      { label: "Avg. Tuition Fees", values: ["Public: ~€2,902/yr (UG) & ~€3,950/yr (Master's) | Grandes Écoles: €8,000 – €30,000+/yr"] },
      { label: "Living Cost / Funds", values: ["€800 – €1,200 / month (€615+/month minimum visa financial proof + Campus France)"] },
      { label: "Accepted Exams", values: ["IELTS 6.5+ / TOEFL (English programs); DELF/DALF B1–B2 (French programs); GMAT/GRE for MiM/MBA"] },
      { label: "Application Portal", values: ["Mandatory Campus France CEF procedure prior to French student visa"] },
      { label: "Post-Study Work Visa", values: ["APS / RECE Job Search Visa — up to 24 months for accredited Master's graduates"] },
      { label: "Popular Fields", values: ["Luxury Management, Finance, Data Science, Aerospace, Culinary & Hospitality"] },
      { label: "Top Universities", values: ["HEC Paris, ESSEC, Sorbonne University, École Polytechnique, Sciences Po"] },
    ],
    formatTables: [
      {
        title: "France Institution Types Comparison",
        columns: ["Institution Type", "Annual Tuition (Approx.)", "Language Options", "Post-Study Pathway"],
        rows: [
          ["Public Universities", "€2,902 – €3,950 / yr", "French & growing English PG tracks", "Up to 24 months RECE (Master's)"],
          ["Grandes Écoles / Business", "€8,000 – €30,000+ / yr", "100% English MiM / MSc / MBA available", "Up to 24 months RECE (Master's)"],
        ],
      },
    ],
  },
  {
    id: "usa",
    name: "United States",
    shortName: "USA",
    flag: "🇺🇸",
    tag: "Up to 36m OPT",
    pswork: "1–3 yrs (OPT/STEM)",
    exploreTerm: "USA",
    src: "https://images.pexels.com/photos/64271/queen-of-liberty-statue-of-liberty-new-york-liberty-statue-64271.jpeg",
    cardBg: "bg-[#E0F2FE]/85",
    headline: "Study in United States",
    subtitle: "Destination overview, R1 research universities, holistic admissions & STEM OPT",
    overview: [
      "The United States hosts the world's largest concentration of top-ranked R1 research universities, offering unmatched flexibility in majors, research funding, and graduate assistantships.",
      "Under F-1 student regulations, graduates receive 12 months of Optional Practical Training (OPT), plus a 24-month STEM extension totaling up to 36 months of US work experience.",
    ],
    detailsTitle: "United States Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Fall (August/September – primary), Spring (January), Summer (May/June – limited)"] },
      { label: "Avg. Tuition Fees", values: ["Public: $20,000 – $45,000 / yr | Private: $35,000 – $70,000+ / yr"] },
      { label: "Living Cost / Funds", values: ["Approx. $15,000 – $25,000+ / yr proof of funds required for I-20 issuance"] },
      { label: "Accepted Exams", values: ["SAT/ACT (UG), GRE/GMAT (PG/MBA – test-optional at many), TOEFL (80–100+) or IELTS (6.5–7.0+)"] },
      { label: "Application Materials", values: ["Transcripts, Statement of Purpose (SOP), Letters of Recommendation (LORs), Financial Affidavit"] },
      { label: "Post-Study Work Visa", values: ["OPT: 12 months standard + 24-month STEM extension (up to 36 months total)"] },
      { label: "Popular Fields", values: ["Computer Science, AI/ML, Finance & Analytics, Bioengineering, Semiconductor Engg"] },
      { label: "Top Universities", values: ["MIT, Stanford, UC Berkeley, Carnegie Mellon, Columbia, University of Michigan"] },
    ],
    formatTables: [
      {
        title: "USA Admissions & Work Timeline",
        columns: ["Track", "Duration", "Standardized Exams", "Post-Graduation OPT"],
        rows: [
          ["Undergraduate (BS/BA)", "4 years", "SAT / ACT (plus TOEFL / IELTS)", "12 mos (up to 36 mos for STEM majors)"],
          ["Graduate (MS / MBA / PhD)", "1.5 – 5 years", "GRE / GMAT (plus TOEFL / IELTS)", "12 mos (up to 36 mos for STEM majors)"],
        ],
      },
    ],
  },
  {
    id: "italy",
    name: "Italy",
    shortName: "Italy",
    flag: "🇮🇹",
    tag: "Low Public Fee",
    pswork: "12 mos Job Seeker",
    exploreTerm: "Italy",
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Colosseum,_Rome,_Italy.jpg?width=800",
    cardBg: "bg-[#FEF3C7]/75",
    headline: "Study in Italy",
    subtitle: "Destination overview, ISEE income-based tuition, DSU scholarships & engineering hubs",
    overview: [
      "Italy offers historic European universities alongside specialized global leaders in engineering, architecture, industrial design, economics, and medicine—often with income-adjusted public tuition.",
      "Eligible international students frequently secure regional DSU scholarships covering tuition waivers, housing, and annual stipends, plus a 12-month post-study job-seeker permit.",
    ],
    detailsTitle: "Italy Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Fall (September/October – main), Spring (February/March – select universities)"] },
      { label: "Avg. Tuition Fees", values: ["Public: €900 – €4,000 / yr (income-based ISEE) | Private: €6,000 – €25,000+ / yr"] },
      { label: "Living Cost / Funds", values: ["Approx. €6,000 – €10,000+ / year proof of funds for student visa"] },
      { label: "Accepted Exams", values: ["IELTS (6.0–6.5+) or TOEFL; IMAT (Medicine), TOLC (Engineering/Economics)"] },
      { label: "Document Equivalency", values: ["Dichiarazione di Valore (DOV) or CIMEA comparability certificate via Universitaly"] },
      { label: "Post-Study Work Visa", values: ["12-month job-seeker residence permit (convertible to work permit on employment)"] },
      { label: "Popular Fields", values: ["Architecture, Automotive & Mechanical Engg, Fashion & Design, Medicine, Economics"] },
      { label: "Top Universities", values: ["Politecnico di Milano, University of Bologna, Sapienza Rome, University of Padua"] },
    ],
    formatTables: [
      {
        title: "Italy Application & Funding Snapshot",
        columns: ["Category", "Requirement / Range", "Key Note"],
        rows: [
          ["Regional Scholarships (DSU)", "Based on family income (ISEE Parificato)", "Covers tuition waiver, free meals & annual stipend"],
          ["Pre-Enrollment Portal", "Universitaly portal before VFS visa slot", "Required for non-EU national student visa"],
        ],
      },
    ],
  },
  {
    id: "ukraine",
    name: "Ukraine",
    shortName: "Ukraine",
    flag: "🇺🇦",
    tag: "Affordable MD",
    pswork: "Employer Sponsored",
    exploreTerm: "Ukraine",
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Kyiv_-_Saint_Sophia_cathedral.jpg?width=800",
    cardBg: "bg-[#E0F2FE]/80",
    headline: "Study in Ukraine",
    subtitle: "Destination overview, affordable medical & engineering degrees & Type D admission rules",
    overview: [
      "Ukraine has long been recognized for affordable English-taught medical (MBBS/MD), pharmacy, aviation, and engineering programs across state universities.",
      "Due to current conditions, institutions operate across safe western-region campuses, hybrid modes, or online delivery formats—applicants should confirm delivery mode and travel advisories.",
    ],
    detailsTitle: "Ukraine Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Autumn Semester (September/October) and Spring Semester (February/March)"] },
      { label: "Avg. Tuition Fees", values: ["Medical / MBBS: €1,500 – €5,000 / yr | Engineering / Business / MBA: €1,200 – €6,000 / yr"] },
      { label: "Living Cost / Funds", values: ["Approx. €200 – €500 / month (shared/dormitory housing, food & transit)"] },
      { label: "Accepted Exams", values: ["High school / degree transcripts; NEET required for Indian medical aspirants planning home practice"] },
      { label: "Visa Requirement", values: ["Type D long-term student visa backed by official University Invitation Letter"] },
      { label: "Post-Study Work Rights", values: ["Employer-sponsored work permits evaluated case-by-case based on regional safety"] },
      { label: "Popular Fields", values: ["General Medicine (MBBS/MD), Dentistry, Computer Engineering, Aerospace"] },
      { label: "Top Universities", values: ["Taras Shevchenko National University of Kyiv, Kyiv Polytechnic Institute (KPI)"] },
    ],
    formatTables: [
      {
        title: "Ukraine Program Overview",
        columns: ["Stream", "Typical Annual Fee", "Degree Duration", "Delivery Note"],
        rows: [
          ["Medicine (MBBS / MD)", "€1,500 – €5,000", "6 years", "Verify clinical campus status & medical council recognition"],
          ["Engineering / IT / MBA", "€1,200 – €6,000", "2 – 4 years", "Check online / hybrid vs in-person western campus"],
        ],
      },
    ],
  },
  {
    id: "cyprus",
    name: "Cyprus",
    shortName: "Cyprus",
    flag: "🇨🇾",
    tag: "EU Tuition Value",
    pswork: "Up to 12 mos Permit",
    exploreTerm: "Cyprus",
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Castle_Paphos_Cyprus.jpg?width=800",
    cardBg: "bg-[#FFE4E6]/75",
    headline: "Study in Cyprus",
    subtitle: "Destination overview, English-taught EU degrees, affordable living & part-time work",
    overview: [
      "Cyprus offers an English-friendly, budget-conscious European Union higher education environment with recognized degrees aligned to the Bologna Process.",
      "With lower living expenses than Western Europe, students gain EU academic credentials, up to 20 hours/week part-time work rights during term, and a 12-month post-study job-search window.",
    ],
    detailsTitle: "Cyprus Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Fall (September/October), Spring (February/March), select Summer (June) intakes"] },
      { label: "Avg. Tuition Fees", values: ["Bachelor's: €3,000 – €8,000 / yr | Master's: €4,000 – €10,000+ / yr (MBA up to €13,000+)"] },
      { label: "Living Cost / Funds", values: ["Approx. €500 – €900 / month (shared apartment, utilities & groceries)"] },
      { label: "Accepted Exams", values: ["IELTS (5.5–6.5), TOEFL, or university institutional English placement tests"] },
      { label: "Part-Time Work Rights", values: ["Up to 20 hours/week during semesters (typically after first semester) in approved sectors"] },
      { label: "Post-Study Work Visa", values: ["Up to 12-month job-search / post-study residence permit to transition to full-time sponsorship"] },
      { label: "Popular Fields", values: ["Hospitality & Tourism, Maritime & Logistics, Business/MBA, Computer Science"] },
      { label: "Top Universities", values: ["University of Cyprus, Cyprus University of Technology, University of Nicosia"] },
    ],
    formatTables: [
      {
        title: "Cyprus Degree & Fee Tiers",
        columns: ["Level", "Typical Duration", "Annual Tuition Range", "Credit System"],
        rows: [
          ["Bachelor's Degree", "4 years (240 ECTS)", "€3,000 – €8,000", "EU Bologna ECTS accredited"],
          ["Master's / MBA", "1 – 2 years (90–120 ECTS)", "€4,000 – €13,000", "EU Bologna ECTS accredited"],
        ],
      },
    ],
  },
  {
    id: "ireland",
    name: "Ireland",
    shortName: "Ireland",
    flag: "🇮🇪",
    tag: "2 Yrs Stamp 1G",
    pswork: "1–2 yrs (Stamp 1G)",
    exploreTerm: "Ireland",
    src: "https://images.pexels.com/photos/13352084/pexels-photo-13352084.jpeg",
    cardBg: "bg-[#CCFBF1]/80",
    headline: "Study in Ireland",
    subtitle: "Destination overview, EU tech headquarters, 1-year Master's & Stamp 1G stay-back",
    overview: [
      "Ireland is Europe's fastest-growing English-speaking tech and biopharma hub, hosting the European headquarters of global companies across software, cloud, and life sciences.",
      "Under the Third Level Graduate Scheme (Stamp 1G), Bachelor's (Level 8) graduates get 1 year and Master's/PhD (Level 9/10) graduates get 2 years of post-study work rights.",
    ],
    detailsTitle: "Ireland Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Autumn (September – main), Spring (January – select programs)"] },
      { label: "Avg. Tuition Fees", values: ["Undergraduate: €10,000 – €25,000 / yr | Postgraduate (Master's): €12,000 – €35,000 / yr"] },
      { label: "Living Cost / Funds", values: ["Minimum €10,000 proof of living funds alongside tuition payment proof"] },
      { label: "Accepted Exams", values: ["IELTS (6.5+ overall), TOEFL iBT, PTE Academic; CAO (UG) or Direct / PAC (PG)"] },
      { label: "Academic Eligibility", values: ["Strong academic profile (~75%+ or upper second-class honors equivalent)"] },
      { label: "Post-Study Work Visa", values: ["Stamp 1G: 1 year for Level 8 Bachelor's; 2 years for Level 9 Master's & Level 10 PhD"] },
      { label: "Popular Fields", values: ["Software & Cloud Engineering, Data Analytics, Pharma & Biotech, FinTech"] },
      { label: "Top Universities", values: ["Trinity College Dublin, University College Dublin (UCD), University of Galway, UCC"] },
    ],
    formatTables: [
      {
        title: "Ireland Stay-Back (Stamp 1G) Framework",
        columns: ["NFQ Qualification Level", "Program Duration", "Stamp 1G Stay-Back", "Work Rights During Study"],
        rows: [
          ["NFQ Level 8 (Honours Bachelor's)", "3 – 4 years", "12 months", "20 hrs/week (term), 40 hrs/week (holidays)"],
          ["NFQ Level 9 / 10 (Master's / PhD)", "1 – 4 years", "24 months", "20 hrs/week (term), 40 hrs/week (holidays)"],
        ],
      },
    ],
  },
  {
    id: "denmark",
    name: "Denmark",
    shortName: "Denmark",
    flag: "🇩🇰",
    tag: "3 Yrs Job Visa",
    pswork: "Up to 3 yrs Stay",
    exploreTerm: "Denmark",
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Nyhavn,_Copenhagen,_Denmark.jpg?width=800",
    cardBg: "bg-[#F3E8FF]/80",
    headline: "Study in Denmark",
    subtitle: "Destination overview, Scandinavian research, English programs & 3-year job-seeking permit",
    overview: [
      "Denmark combines problem-based Scandinavian learning, high quality of life, and global leadership in green energy, life sciences, robotics, and sustainable architecture.",
      "Graduates from state-approved Danish higher education programs are eligible for a 3-year job-seeking residence permit to transition into skilled Nordic careers.",
    ],
    detailsTitle: "Denmark Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Autumn / September (primary; major deadlines close January–February)"] },
      { label: "Avg. Tuition Fees", values: ["Non-EU/EEA: €6,000 – €16,000 / yr (DKK 45,000 – 120,000; free for EU/EEA)"] },
      { label: "Living Cost / Funds", values: ["Approx. DKK 8,000 – 10,000 (€1,100 – €1,300) / month"] },
      { label: "Accepted Exams", values: ["IELTS (6.5+ overall) or TOEFL iBT; relevant Bachelor's ECTS credits for MSc"] },
      { label: "Part-Time Work Rights", values: ["Up to 90 hours/month during academic year + full-time during June–August"] },
      { label: "Post-Study Work Visa", values: ["3-year post-study job-seeking residence permit for state-approved graduates"] },
      { label: "Popular Fields", values: ["Renewable Energy, Sustainable Design, Computer Science, Biotech, Shipping"] },
      { label: "Top Universities", values: ["University of Copenhagen, Technical University of Denmark (DTU), Aarhus University"] },
    ],
    formatTables: [
      {
        title: "Denmark Work & Residence Snapshot",
        columns: ["Phase", "Permit / Rule", "Allowed Work / Validity"],
        rows: [
          ["During Degree", "Danish Student Residence Permit", "Up to 90 hrs/month (Sep–May) & full-time (Jun–Aug)"],
          ["After Graduation", "Post-Study Job-Seeking Permit", "Valid up to 3 years for state-approved higher ed degrees"],
        ],
      },
    ],
  },
  {
    id: "finland",
    name: "Finland",
    shortName: "Finland",
    flag: "🇫🇮",
    tag: "2 Yrs Work Visa",
    pswork: "2 yrs Job Seeking",
    exploreTerm: "Finland",
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Helsinki_Cathedral.jpg?width=800",
    cardBg: "bg-[#E0F2FE]/80",
    headline: "Study in Finland",
    subtitle: "Destination overview, Studyinfo.fi admissions, tuition waivers & 2-year post-study permit",
    overview: [
      "Finland is internationally acclaimed for student-centered pedagogy, cutting-edge engineering and gaming ecosystems, and merit-based scholarships or early-bird tuition waivers.",
      "Applying happens centrally via Studyinfo.fi, and international graduates qualify for a 2-year post-study residence permit plus generous 30 hrs/week term work flexibility.",
    ],
    detailsTitle: "Finland Study Details",
    detailsTable: [
      { label: "Major Intakes", values: ["Autumn (August/September; joint national application open in January on Studyinfo.fi)"] },
      { label: "Avg. Tuition Fees", values: ["Non-EU/EEA: €8,000 – €20,000 / yr (waivers available; PhD tuition-free)"] },
      { label: "Living Cost / Funds", values: ["€800 – €1,200 / month (Migri proof ~€800–€900/mo or €9,600/yr + first-year tuition)"] },
      { label: "Accepted Exams", values: ["IELTS (6.0–6.5), TOEFL, or SAT (accepted by many Finnish UAS/Universities for UG)"] },
      { label: "Part-Time Work Rights", values: ["Up to an average of 30 hours/week during semesters + full-time during holidays"] },
      { label: "Post-Study Work Visa", values: ["2-year post-study work / job-seeking residence permit after graduation"] },
      { label: "Popular Fields", values: ["AI & 5G Telecom, CleanTech, Game Design, Business Innovation, Forestry & Arctic"] },
      { label: "Top Universities", values: ["University of Helsinki, Aalto University, Tampere University, LUT University"] },
    ],
    formatTables: [
      {
        title: "Finland Study & Funding Matrix",
        columns: ["Program Type", "Annual Tuition (Non-EU)", "Scholarships / Waivers", "Post-Study Permit"],
        rows: [
          ["Bachelor's / Master's", "€8,000 – €20,000", "25%–100% merit/early-bird waivers common", "2-year job-seeking residence permit"],
          ["Doctoral (PhD)", "Tuition-free", "Salaried researcher positions / grants available", "2-year post-study residence permit"],
        ],
      },
    ],
  },
];

const EXAMS = [
  {
    id: "gmat",
    code: "GMAT",
    title: "GMAT",
    fullName: "Graduate Management Admission Test",
    headline: "GMAT (Graduate Management Admission Test)",
    desc: "A global computer-adaptive exam for MBA and business applicants assessing analytical, verbal, quantitative, and data skills.",
    cardBg: "bg-[#FEF3C7]/75 hover:bg-[#FEF3C7]",
    badgeBg: "bg-zinc-900 text-white",
    badgeSub: "",
    overview: [
      "The GMAT, or Graduate Management Admission Test, is a computer-adaptive test specifically designed for applicants to MBA and similar business programs. It assesses analytical, writing, quantitative, and verbal skills through a variety of question types. This adaptive format means the difficulty of questions adjusts based on your performance, ensuring an accurate assessment of your abilities.",
    ],
    detailsTitle: "GMAT Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["Graduate Management Admission Council"] },
      { label: "Formats", values: ["Computer based test, Centre Test"] },
      { label: "Result declaration", values: ["3–5 days"] },
      {
        label: "Scoring range",
        values: [
          "Total Score – Score range: 205–805",
          "Quantitative Reasoning – Score range: 60–90",
          "Verbal Reasoning – Score range: 60–90",
          "Data Insights – Score range: 60–90",
        ],
      },
      {
        label: "Date And Frequency",
        values: [
          "The GMAT exam can be taken or retaken every 16 calendar days. The maximum frequency for taking the exam is five times each year (within a span of 12 months) and a total of eight times throughout one's lifetime.",
        ],
      },
      {
        label: "Exam Fees approx.",
        values: [
          "Computer based test – $300 or INR 25,000 (approx.)",
          "Centre Test – $275 or INR 23,000 (approx.)",
        ],
      },
      { label: "Eligibility", values: ["Valid passport and candidate must be 18 years of age."] },
      { label: "Score Validity", values: ["5 years"] },
    ],
    formatTables: [
      {
        title: "GMAT Test Format",
        columns: ["Type", "Subsections", "Duration", "Score Range"],
        rows: [
          ["Quantitative Reasoning", "21 Questions", "45 minutes", "Score range: 60–90"],
          ["Verbal Reasoning", "23 Questions", "45 minutes", "Score range: 60–90"],
          ["Data Insights", "20 Questions", "45 minutes", "Score range: 60–90"],
        ],
      },
    ],
  },
  {
    id: "gre",
    code: "GRE",
    title: "GRE",
    fullName: "Graduate Record Examinations",
    headline: "GRE (Graduate Record Examinations)",
    desc: "A standardized test required by graduate and business programs in the US and globally to assess graduate-level readiness.",
    cardBg: "bg-[#F3E8FF]/80 hover:bg-[#F3E8FF]",
    badgeBg: "bg-purple-800 text-white",
    badgeSub: "ETS",
    overview: [
      "The GRE is a standardized test that is often necessary for admission to graduate and business programmes in the United States and other countries. Its purpose is to determine a test taker's readiness for graduate-level academic work.",
      "Broadly GRE can be taken in 2 different methods. Either one can attempt the offline test by going at the test center or can also opt for Home Proctored test which is an online GRE test one can give sitting at the comfort of home.",
    ],
    detailsTitle: "GRE Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["Education Testing Service (ETS)"] },
      { label: "Formats", values: ["Computer-delivered test", "Paper-delivered test", "GRE at Home"] },
      { label: "Result declaration", values: ["10–15 days"] },
      {
        label: "Scoring range",
        values: [
          "Verbal Reasoning score range: 130–170",
          "Quantitative Reasoning score range: 130–170",
          "Analytical Writing score range: 0–6",
        ],
      },
      { label: "Date And Frequency", values: ["Once every 21 days and maximum 5 times a year"] },
      {
        label: "Exam Fees approx.",
        values: [
          "GRE General Test: ₹22,550 INR (approx.)",
          "GRE Subject Test: ₹14,500 INR (approx.)",
        ],
      },
      { label: "Eligibility", values: ["Valid passport and candidate must be 16 years of age."] },
      { label: "Score Validity", values: ["5 years"] },
    ],
    formatTables: [
      {
        title: "GRE Test Format",
        columns: ["Type", "Section", "Subsections", "Duration", "Score Range"],
        rows: [
          ["Verbal", "2", "27 Questions", "41 minutes", "200–800"],
          ["Quantitative", "2", "27 Questions", "47 minutes", "200–800 (combined with writing section)"],
          ["Analytical Writing Essay", "1", "1 Essay", "35 minutes", "200–800 (combined with reading section)"],
        ],
      },
    ],
  },
  {
    id: "ielts",
    code: "IELTS",
    title: "IELTS",
    fullName: "International English Language Testing System Exam",
    headline: "IELTS (International English Language Testing System Exam)",
    desc: "A widely recognized English proficiency exam assessing reading, listening, writing, and speaking for study and migration.",
    cardBg: "bg-[#FFE4E6]/75 hover:bg-[#FFE4E6]",
    badgeBg: "bg-[#DC2626] text-white",
    badgeSub: "",
    overview: [
      "The International English Language Testing System (IELTS) is the key to accessing global opportunities. IELTS is one of the most widely recognized and regarded English proficiency exams in the world, with thousands of colleges, companies, and immigration organizations accepting it.",
      "IELTS is a standardized test meant to measure non-native English speakers' language proficiency. It assesses four key language abilities: reading, listening, writing, and speaking. The exam is divided into two modules:",
    ],
    modules: [
      {
        title: "Academic Module",
        description: "This module is appropriate for anyone seeking higher education or professional registration in an English-speaking country.",
      },
      {
        title: "General Training Module",
        description: "This module is appropriate for students looking to migrate to English-speaking nations or get work-related experience.",
      },
    ],
    detailsTitle: "IELTS Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["IDP IELTS"] },
      { label: "Formats", values: ["Computer-delivered and Paper-based"] },
      { label: "Result declaration", values: ["3–5 days (Computer-delivered); 13 days (Paper-based)"] },
      { label: "Scoring range", values: ["Band score (0–9)"] },
      {
        label: "Date And Frequency",
        values: [
          "The test is administered up to four times per month, for a total of 48 fixed test dates every year. Academic, General Training, and computer-based tests may have different dates.",
        ],
      },
      { label: "Exam Fees approx.", values: ["₹16,250"] },
      { label: "Eligibility", values: ["Valid passport and candidate must be 16 years of age."] },
      { label: "Score Validity", values: ["2 years"] },
    ],
    formatTables: [
      {
        title: "IELTS Test Format",
        columns: ["Test", "Questions", "Time"],
        rows: [
          ["Listening", "40 questions", "30 minutes + 10 minutes transfer time"],
          ["Reading", "40 questions", "60 minutes"],
          ["Writing", "2 questions", "60 minutes"],
          ["Speaking", "3 Parts", "11–14 minutes"],
        ],
      },
    ],
  },
  {
    id: "toefl",
    code: "TOEFL",
    title: "TOEFL",
    fullName: "Test of English as a Foreign Language",
    headline: "TOEFL (Test of English as a Foreign Language)",
    desc: "An academic English proficiency test measuring reading, listening, speaking, and writing for university admissions.",
    cardBg: "bg-[#CCFBF1]/75 hover:bg-[#CCFBF1]",
    badgeBg: "bg-teal-700 text-white",
    badgeSub: "ETS",
    overview: [
      "The TOEFL exam is a highly recognized and regarded English proficiency examination that assesses non-native speakers' language skills. It assesses four fundamental language skills: reading, listening, speaking, and writing. The test is intended to assess your ability to understand and apply English in an academic setting, making it a relevant assessment tool for students seeking admission to English-speaking universities or colleges.",
      "The exam is divided in two types:",
    ],
    modules: [
      {
        title: "TOEFL iBT (Internet-based Test)",
        description: "The TOEFL iBT is the most widely used version of the exam. It is totally online and uses integrated tasks to assess all four language abilities. The exam is completed on a computer by test takers, and the speaking component involves recording comments that are then analyzed by qualified examiners.",
      },
      {
        title: "TOEFL Paper-based Test (PBT)",
        description: "The TOEFL PBT is less widespread and is mostly given in locations with restricted internet connectivity. This edition assesses listening, structure and written expression, as well as reading comprehension. Unlike the iBT, the PBT does not feature a speaking component and instead demands you to write essays in response to specified prompts.",
      },
    ],
    detailsTitle: "TOEFL Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["Education Testing Service (ETS)"] },
      { label: "Formats", values: ["Computer-delivered and Paper-based"] },
      { label: "Result declaration", values: ["10 days"] },
      { label: "Scoring range", values: ["Score (0–120)"] },
      {
        label: "Date And Frequency",
        values: [
          "The TOEFL exam has over 50 test dates each year at authorized test centers worldwide. You can retake the test as many times as you want, but you can only do it once per three days. If you already have a test appointment, you cannot register for another test date that is less than three days away. Each time you register for a test date, you must pay the registration cost.",
        ],
      },
      { label: "Exam Fees approx.", values: ["₹16,134"] },
      { label: "Eligibility", values: ["Student must have passed 10+2 from any recognized Indian board or University."] },
      { label: "Score Validity", values: ["2 years"] },
    ],
    formatTables: [
      {
        title: "TOEFL Test Format",
        columns: ["Section", "Questions", "Time"],
        rows: [
          ["Listening", "28 – 39 questions", "41–57 minutes"],
          ["Reading", "30–40 questions", "54–72 minutes"],
          ["Writing", "2 questions", "50 minutes"],
          ["Speaking", "4 Parts", "17 minutes"],
        ],
      },
      {
        title: "New test format w.e.f 26 July 2023",
        columns: ["Section", "Questions", "Time"],
        rows: [
          ["Listening", "28 questions", "36 minutes"],
          ["Reading", "20 questions", "35 minutes"],
          ["Writing", "2 questions", "29 minutes"],
          ["Speaking", "4 Parts", "16 minutes"],
        ],
      },
    ],
  },
  {
    id: "sat",
    code: "SAT",
    title: "SAT",
    fullName: "Scholastic Aptitude Test",
    headline: "SAT (Scholastic Aptitude Test)",
    desc: "A standardized College Board test evaluating written, verbal, and mathematical abilities for undergraduate programs overseas.",
    cardBg: "bg-[#E0F2FE]/80 hover:bg-[#E0F2FE]",
    badgeBg: "bg-gradient-to-b from-sky-500 to-zinc-900 text-white",
    badgeSub: "",
    overview: [
      "Students applying to undergraduate programmes overseas must take the SAT, a standardized test offered by the College Board with multiple-choice questions. The Scholastic Assessment Test, formerly known as the Scholastic Aptitude Test, is the full name of the SAT. The purpose of the SATs is to assess a candidate's written, verbal, and mathematical abilities.",
    ],
    detailsTitle: "SAT Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["College Board"] },
      { label: "Formats", values: ["Computer based"] },
      { label: "Result declaration", values: ["4–5 weeks"] },
      { label: "Scoring range", values: ["1600 scale point"] },
      { label: "Date And Frequency", values: ["The exam is conducted at designated test centers across the country throughout the year."] },
      { label: "Exam Fees approx.", values: ["$60 + $43 = ₹8,540 (approx.)"] },
      { label: "Eligibility", values: ["Valid passport and candidate must be 16 years of age."] },
      { label: "Score Validity", values: ["5 years"] },
    ],
    formatTables: [
      {
        title: "SAT Test Format",
        columns: ["Subject", "Duration", "Subsections", "Questions", "Score Range"],
        rows: [
          [
            "Math",
            "80 minutes",
            "Calculator allowed for 38 questions, calculator not allowed for 20 questions",
            "Problem-solving and data analysis, 'The Heart of Algebra', 'Passport to Advanced Math'",
            "200–800",
          ],
          [
            "Reading",
            "65 minutes",
            "52 questions",
            "No sentence completion – Tests understanding of passages from the US and world Literature, History/Social Studies, and Sciences (500–750 words)",
            "200–800 (combined with writing section)",
          ],
          [
            "Writing and Language",
            "35 minutes",
            "44 questions",
            "Tests 'Expression of Ideas' and 'Standard English Conventions' through passages related to Careers, History/Social Studies, Humanities and Science. All questions from extended prose (400–450 words)",
            "200–800 (combined with reading section)",
          ],
          [
            "Essay (Optional)",
            "50 minutes",
            "One 50 minutes optional essay",
            "This section requires students to evaluate an argument through analysis of evidence",
            "Not scored",
          ],
        ],
      },
    ],
  },
  {
    id: "pte",
    code: "PTE",
    title: "PTE",
    fullName: "Pearson Test of English Academic",
    headline: "PTE (Pearson Test of English Academic)",
    desc: "A fast, computer-based English test used for global study and visa applications.",
    cardBg: "bg-[#FCE7F3]/75 hover:bg-[#FCE7F3]",
    badgeBg: "bg-[#E11D48] text-white",
    badgeSub: "",
    overview: [
      "PTE Academic is a computer-based English language proficiency test accepted by thousands of universities and governments worldwide for study abroad and visa applications, known for rapid automated scoring.",
    ],
    detailsTitle: "PTE Exam Details",
    detailsTable: [
      { label: "Conducting Body", values: ["Pearson PLC"] },
      { label: "Formats", values: ["Computer-based test at authorized test centers"] },
      { label: "Result declaration", values: ["Typically within 48 hours"] },
      { label: "Scoring range", values: ["10–90 Global Scale of English"] },
      { label: "Date And Frequency", values: ["Conducted year-round across authorized test centers globally."] },
      { label: "Exam Fees approx.", values: ["₹17,000 INR (approx.)"] },
      { label: "Eligibility", values: ["Valid passport and candidate must be at least 16 years of age."] },
      { label: "Score Validity", values: ["2 years"] },
    ],
    formatTables: [
      {
        title: "PTE Test Format",
        columns: ["Part", "Skills Tested", "Duration"],
        rows: [
          ["Part 1", "Speaking & Writing", "54–67 minutes"],
          ["Part 2", "Reading", "29–30 minutes"],
          ["Part 3", "Listening", "30–43 minutes"],
        ],
      },
    ],
  },
];

const TESTIMONIALS = [
  {
    id: "t1",
    name: "Aarav Mehta",
    verified: true,
    university: "Technical University of Munich · Germany",
    program: "M.Sc. Computer Science",
    aspect: "Tuition & ROI",
    rating: 5,
    tags: ["Zero Tuition", "Blocked Account", "DAAD Guide"],
    text: "Switching focus to German public universities saved over ₹35L in tuition. Planning APS verification and blocked account timelines early made the visa seamless.",
  },
  {
    id: "t2",
    name: "Niharika Nair",
    verified: true,
    university: "University of Toronto · Canada",
    program: "B.Sc. Data Science",
    aspect: "Admissions & Funding",
    rating: 5,
    tags: ["IELTS 8.0", "Co-op Track", "Merit Award"],
    text: "Having transparent fee breakdowns alongside co-op timelines helped me shortlist Toronto early and secure an entrance scholarship before winter deadlines.",
  },
  {
    id: "t3",
    name: "Rohan Deshmukh",
    verified: true,
    university: "University of Melbourne · Australia",
    program: "Master of Business Analytics",
    aspect: "Campus & Work Rights",
    rating: 4,
    tags: ["PTE Accepted", "Post-Study Work", "Part-time Roles"],
    text: "Melbourne's structured intake schedule and PTE score turnaround let me complete both university applications and student visa paperwork well ahead of orientation.",
  },
];

const SCHOLARSHIP_COUNTRIES = [
  {
    id: "australia",
    name: "Australia",
    flag: "🇦🇺",
    scholarships: [
      {
        id: "au-rotary",
        badge: "Rotary",
        title: "Rotary International Ambassadorial & Global Grant Scholarships",
        intro: "Supports international understanding and high-impact graduate study across Rotary's key focus areas for candidates pursuing degrees abroad.",
        officialLabel: "rotary.org — Rotary Global Grant Scholarships",
        officialUrl: "https://www.rotary.org/en/our-programs/scholarships",
        courses: "Graduate-level coursework or research degrees (1 to 4 academic years) aligned with peace, education, health, or sustainable development.",
        benefits: "Minimum grant funding starting from USD $30,000 covering tuition, room and board, international travel, and study supplies at partner universities.",
      },
      {
        id: "au-awards",
        badge: "AU",
        title: "Australia Awards Scholarships (DFAT)",
        intro: "Prestigious long-term awards administered by the Australian Government's Department of Foreign Affairs and Trade for emerging leaders from partner countries.",
        officialLabel: "dfat.gov.au — Australia Awards Scholarships",
        officialUrl: "https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships",
        courses: "Full-time Undergraduate or Postgraduate Master's / PhD programs across participating Australian institutions.",
        benefits: "Full tuition fee coverage, return economy air travel, establishment allowance, fortnightly living stipend (CLE), and Overseas Student Health Cover (OSHC).",
      },
    ],
  },
  {
    id: "canada",
    name: "Canada",
    flag: "🇨🇦",
    scholarships: [
      {
        id: "ca-vanier",
        badge: "Vanier",
        title: "Vanier Canada Graduate Scholarships (Vanier CGS)",
        intro: "Flagship Government of Canada doctoral fellowship designed to attract world-class graduate researchers demonstrating leadership and scholarly excellence.",
        officialLabel: "vanier.gc.ca — Vanier CGS Portal",
        officialUrl: "https://vanier.gc.ca/en/home-accueil.html",
        courses: "Doctoral (PhD) and combined MD/PhD programs in health research, natural sciences, engineering, social sciences, and humanities.",
        benefits: "Valued at CAD $50,000 per year for up to 3 years during doctoral studies at nominating Canadian institutions.",
      },
      {
        id: "ca-pearson",
        badge: "UofT",
        title: "Lester B. Pearson International Scholarships",
        intro: "Merit scholarship recognizing international students with exceptional academic achievement and community leadership pursuing undergraduate study at University of Toronto.",
        officialLabel: "future.utoronto.ca — Pearson Scholarship",
        officialUrl: "https://future.utoronto.ca/pearson/about/",
        courses: "First-entry 4-year Undergraduate programs across Arts, Science, Engineering, and Commerce at University of Toronto.",
        benefits: "Covers full tuition, books, incidental fees, and full residence support for 4 years.",
      },
    ],
  },
  {
    id: "cyprus",
    name: "Cyprus",
    flag: "🇨🇾",
    scholarships: [
      {
        id: "cy-ikyk",
        badge: "IKYK",
        title: "Cyprus State Scholarships (IKYK Foundation)",
        intro: "Administered by the Cyprus State Scholarship Foundation to support talented undergraduate and postgraduate candidates studying in Cyprus.",
        officialLabel: "gov.cy — Cyprus Government Portal",
        officialUrl: "https://www.gov.cy",
        courses: "Accredited Bachelor's (first-cycle) and Master's (second-cycle) programs across recognized Cypriot institutions.",
        benefits: "Merit and socioeconomic-based annual financial grants reaching up to €3,000/year (UG) and €4,000/year (PG).",
      },
    ],
  },
  {
    id: "denmark",
    name: "Denmark",
    flag: "🇩🇰",
    scholarships: [
      {
        id: "dk-govt",
        badge: "DK",
        title: "Danish Government Scholarships for Non-EU Students",
        intro: "Awarded through the Danish Ministry of Higher Education and Science via participating Danish universities to top-performing non-EU/EEA applicants.",
        officialLabel: "studyindenmark.dk — Danish Scholarships",
        officialUrl: "https://studyindenmark.dk/study-options/tuition-fees-scholarships",
        courses: "Full-degree Master's programs taught in English at Danish public research universities (UCPH, DTU, Aarhus, SDU).",
        benefits: "Full or partial tuition fee waivers, with select universities providing an additional monthly living stipend.",
      },
    ],
  },
  {
    id: "finland",
    name: "Finland",
    flag: "🇫🇮",
    scholarships: [
      {
        id: "fi-uni",
        badge: "FI",
        title: "Finnish University Excellence & Early-Bird Tuition Waivers",
        intro: "Distributed directly by Finnish universities alongside Studyinfo.fi admissions to recognize high-achieving non-EU/EEA fee-paying students.",
        officialLabel: "studyinfinland.fi — Official Scholarship Guide",
        officialUrl: "https://www.studyinfinland.fi/scholarships",
        courses: "English-taught Bachelor's and Master's programs across Aalto University, University of Helsinki, Tampere, and LUT.",
        benefits: "25% to 100% annual tuition fee waivers plus early-bird acceptance fee discounts across partner faculties.",
      },
    ],
  },
  {
    id: "france",
    name: "France",
    flag: "🇫🇷",
    scholarships: [
      {
        id: "fr-eiffel",
        badge: "Eiffel",
        title: "France Excellence Eiffel Scholarship Program",
        intro: "Established by the French Ministry for Europe and Foreign Affairs to enable top international students to enroll in Master's and PhD programs in France.",
        officialLabel: "campusfrance.org — Eiffel Excellence Program",
        officialUrl: "https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program",
        courses: "Master's and Doctoral programs in Engineering, Science, Economics & Management, Law, and Political Science.",
        benefits: "Monthly allowance of €1,200 (Master's) or €2,000+ (PhD), plus return international transport, health insurance, and housing support.",
      },
    ],
  },
  {
    id: "ireland",
    name: "Ireland",
    flag: "🇮🇪",
    scholarships: [
      {
        id: "ie-goi",
        badge: "GOI",
        title: "Government of Ireland International Education Scholarships (GOI-IES)",
        intro: "Managed by the Higher Education Authority (HEA) to support high-calibre international students studying at Irish higher education institutions.",
        officialLabel: "hea.ie — GOI International Education Scholarships",
        officialUrl: "https://hea.ie/policy/internationalisation/goi-ies/",
        courses: "1 year of full-time Master's (NFQ Level 9) or PhD research across Irish universities and technological institutions.",
        benefits: "Full tuition fee waiver from the host Irish institution plus an annual student stipend up to €10,000 (higher research grants via Research Ireland).",
      },
    ],
  },
  {
    id: "italy",
    name: "Italy",
    flag: "🇮🇹",
    scholarships: [
      {
        id: "it-maeci",
        badge: "MAECI",
        title: "Italian Government Scholarships (MAECI) & Regional DSU Grants",
        intro: "National foreign affairs awards combined with regional DSU scholarships (EDISU, ER.GO, DSU Toscana) making Italian higher education highly accessible.",
        officialLabel: "studyinitaly.esteri.it — MAECI Official Portal",
        officialUrl: "https://studyinitaly.esteri.it",
        courses: "Master's (Laurea Magistrale), AFAM, PhD, and Bachelor's programs across Italian public universities.",
        benefits: "Full public tuition exemptions, health coverage, subsidized housing/meals, and €2,000 to €6,000+ annual DSU/MAECI stipends.",
      },
    ],
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    flag: "🇳🇿",
    scholarships: [
      {
        id: "nz-manaaki",
        badge: "Manaaki",
        title: "Manaaki New Zealand Scholarships",
        intro: "Funded by the New Zealand Government to empower global students to build leadership and technical expertise at New Zealand institutions.",
        officialLabel: "nzscholarships.govt.nz — Manaaki Official Portal",
        officialUrl: "https://www.nzscholarships.govt.nz/",
        courses: "Undergraduate diplomas/degrees and Postgraduate Master's & PhD programs in sustainable development, STEM, and governance.",
        benefits: "Full tuition fees, weekly living stipend, establishment allowance, medical/travel insurance, and return air travel.",
      },
    ],
  },
  {
    id: "uk",
    name: "United Kingdom",
    flag: "🇬🇧",
    scholarships: [
      {
        id: "uk-chevening",
        badge: "Chevening",
        title: "Chevening UK Government Scholarships",
        intro: "The UK Government's flagship global scholarship programme funded by the Foreign, Commonwealth and Development Office for future decision-makers.",
        officialLabel: "chevening.org — Official Chevening Portal",
        officialUrl: "https://www.chevening.org/scholarships/",
        courses: "Any eligible 1-year taught Master's degree across all accredited UK universities (MBA tuition cap applies).",
        benefits: "Fully funded university tuition fees, monthly living allowance, economy return flights, arrival/departure grants, and UK visa fees.",
      },
    ],
  },
  {
    id: "usa",
    name: "United States",
    flag: "🇺🇸",
    scholarships: [
      {
        id: "us-fulbright",
        badge: "Fulbright",
        title: "Fulbright-Nehru & Fulbright Foreign Student Program",
        intro: "Flagship international educational exchange program sponsored by the US Government (administered via USIEF in India) for graduate students and researchers.",
        officialLabel: "us.fulbrightonline.org — Fulbright Official Portal",
        officialUrl: "https://us.fulbrightonline.org/",
        courses: "Full-time Master's and PhD degrees across Arts, STEM, Public Policy, Business, and Social Sciences at US universities.",
        benefits: "J-1 visa support, round-trip airfare, full or partial tuition funding, monthly living stipend, and ASPE health coverage.",
      },
    ],
  },
];

const ROADMAP = [
  { icon: Search, title: "Research", text: "Pick a country, a course and a realistic budget. Shortlist 8–10 universities across safe, target and reach." },
  { icon: FileText, title: "Entrance & language exams", text: "IELTS / TOEFL / PTE for English, plus GRE, GMAT or SAT where required. Book slots early." },
  { icon: GraduationCap, title: "Apply", text: "Statement of purpose, recommendation letters, transcripts and portfolio. Track every deadline." },
  { icon: Landmark, title: "Funding", text: "Scholarships, education loans and proof of funds. Compare interest rates and moratorium periods." },
  { icon: Plane, title: "Visa", text: "Offer letter, financial documents, biometrics and interview preparation." },
  { icon: Globe2, title: "Fly out", text: "Housing, forex, insurance and a pre-departure plan so day one isn't a scramble." },
];

const FAQS = [
  { q: "When should I start preparing?", a: "Ideally 12–18 months before your intake. That leaves time for exams, shortlisting, applications, funding and the visa." },
  { q: "How much does it really cost?", a: "Tuition plus living costs vary widely by country and city. Check each university's official fee page and factor in housing, insurance, and currency exchange." },
  { q: "Can I work while studying?", a: "Most destinations allow limited part-time work during term and more during breaks, but hours differ per country and visa. Check the official immigration site." },
  { q: "Do I need an education loan?", a: "Many students combine savings, scholarships and a loan. Compare interest rates, collateral rules and moratorium periods before choosing." },
  { q: "Is an agent necessary?", a: "No. You can apply directly. If you use a consultant, verify credentials and never pay for guaranteed admission." },
];

// ─── atoms (design.md §6) ─────────────────────────────────────────────────────
function Eyebrow({ children, icon: Icon = null }) {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border w-fit mb-5 bg-[#2667ff]/10 border-[#2667ff]/20 text-[#2667ff]">
      {Icon ? <Icon size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-[#2667ff]" />}
      <span className="text-[10px] font-black uppercase tracking-[0.3em]">{children}</span>
    </div>
  );
}

function Chapter({ n, eyebrow, title, accent, sub = undefined, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <span className="absolute -top-10 -left-2 text-[9rem] leading-none font-black italic tracking-tighter text-[#2667ff]/[0.07] select-none pointer-events-none">{n}</span>
      <div className="relative">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-[0.92]">
          {title}{" "}
          <span className="bg-gradient-to-r from-[#2667ff] to-[#3f8efc] bg-clip-text text-transparent italic">{accent}</span>
        </h2>
        {sub && <p className="text-zinc-500 text-base font-medium leading-relaxed mt-5 max-w-lg">{sub}</p>}
        <div className="w-28 h-1.5 bg-gradient-to-r from-zinc-900 to-[#2667ff] rounded-full mt-5" />
      </div>
    </div>
  );
}

// ─── shared modal component ───────────────────────────────────────────────────
function DetailsModal({
  item,
  items,
  isDestination = false,
  bodyRef,
  onSelect,
  onClose,
  onExplore,
}) {
  if (!item) return null;
  const ctaTarget = isDestination ? item.name : item.title;
  const footerNote = isDestination
    ? "Tuition, living costs & visa rules reflect 2025–2026 guidelines; verify official portals."
    : "Scores & fees are indicative; check official test portals before booking.";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      data-lenis-prevent
      className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6 overscroll-contain"
    >
      <div
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[2rem] sm:rounded-[2.5rem] bg-white border-2 border-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className={`px-5 sm:px-8 py-5 border-b border-zinc-200/70 shrink-0 ${item.cardBg}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {isDestination ? (
                <div className="w-14 h-14 rounded-2xl bg-white border border-white flex items-center justify-center text-3xl shrink-0 shadow-sm">
                  {item.flag}
                </div>
              ) : (
                <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black shrink-0 shadow-sm ${item.badgeBg}`}>
                  {item.badgeSub && <span className="text-[7px] leading-none opacity-80">{item.badgeSub}</span>}
                  <span className={item.code.length > 4 ? "text-[10px]" : "text-xs"}>{item.code}</span>
                </div>
              )}
              <div className="min-w-0">
                <h3 id="detail-modal-title" className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 leading-snug">
                  {item.headline}
                </h3>
                <p className="text-xs font-bold text-zinc-600 mt-0.5">
                  {item.subtitle || "Complete exam overview, details & test format"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="w-9 h-9 rounded-xl bg-white/90 text-zinc-500 hover:bg-zinc-900 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Quick Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pt-4 mt-4 border-t border-black/5">
            {items.map((entry) => {
              const active = entry.id === item.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelect(entry)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider shrink-0 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-zinc-900 text-white shadow-sm"
                      : "bg-white/85 text-zinc-700 hover:bg-white"
                  }`}
                >
                  {isDestination && <span className="text-lg leading-none">{entry.flag}</span>}
                  <span>{isDestination ? entry.shortName : entry.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          ref={bodyRef}
          data-lenis-prevent
          className="p-5 sm:p-8 min-h-0 flex-1 overflow-y-auto overscroll-contain space-y-7"
        >
          <div className="space-y-3">
            {item.overview.map((paragraph, idx) => (
              <p key={idx} className="text-sm sm:text-[15px] text-zinc-700 font-medium leading-relaxed">
                {paragraph}
              </p>
            ))}

            {item.modules && item.modules.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                {item.modules.map((mod) => (
                  <div key={mod.title} className="rounded-2xl bg-[#F7F9FF] border border-[#2667ff]/15 p-4">
                    <p className="text-sm font-black text-zinc-900">{mod.title}</p>
                    <p className="text-xs sm:text-sm text-zinc-600 font-medium leading-relaxed mt-1.5">
                      {mod.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2-Column Details Table */}
          <div>
            <h4 className="text-base sm:text-lg font-black tracking-tight text-zinc-900 mb-3">
              {item.detailsTitle}
            </h4>
            <div className="rounded-2xl border border-zinc-200 overflow-hidden bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {item.detailsTable.map((row) => (
                    <tr key={row.label} className="border-b border-zinc-200 last:border-b-0">
                      <th className="w-1/3 sm:w-56 align-top bg-[#F7F9FF] px-4 sm:px-5 py-3.5 text-xs sm:text-sm font-black text-zinc-800 border-r border-zinc-200">
                        {row.label}
                      </th>
                      <td className="align-top px-4 sm:px-5 py-3.5 text-xs sm:text-sm font-medium text-zinc-700 space-y-1">
                        {row.values.map((val, idx) => (
                          <div key={idx}>{val}</div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Multi-Column Breakdown Tables */}
          {item.formatTables?.map((table) => (
            <div key={table.title}>
              <h4 className="text-base sm:text-lg font-black tracking-tight text-zinc-900 mb-3">
                {table.title}
              </h4>
              <div className="rounded-2xl border border-zinc-200 overflow-hidden bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[540px]">
                    <thead>
                      <tr className="bg-[#F7F9FF] border-b border-zinc-200">
                        {table.columns.map((col) => (
                          <th
                            key={col}
                            className="px-4 sm:px-5 py-3.5 text-xs sm:text-sm font-black text-zinc-900 border-r border-zinc-200 last:border-r-0"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((cells, rIdx) => (
                        <tr key={rIdx} className="border-b border-zinc-200 last:border-b-0 hover:bg-zinc-50/70 transition-colors">
                          {cells.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`align-top px-4 sm:px-5 py-3.5 text-xs sm:text-sm border-r border-zinc-200 last:border-r-0 leading-relaxed ${
                                cIdx === 0 ? "font-bold text-zinc-900" : "font-medium text-zinc-700"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-8 py-4 border-t border-zinc-200 bg-zinc-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-xs font-medium text-zinc-500">{footerNote}</p>
          <button
            type="button"
            onClick={onExplore}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2667ff] hover:bg-zinc-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-colors active:scale-95 cursor-pointer shrink-0"
          >
            Explore {ctaTarget} Universities <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────
export default function StudyAbroadPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [activeScholarshipCountry, setActiveScholarshipCountry] = useState(SCHOLARSHIP_COUNTRIES[0].id);
  const [openScholarshipIdx, setOpenScholarshipIdx] = useState(0);
  const modalBodyRef = useRef(null);

  const openExam = (exam) => {
    setSelectedDestination(null);
    setSelectedExam(exam);
  };

  const openDestination = (dest) => {
    setSelectedExam(null);
    setSelectedDestination(dest);
  };

  useEffect(() => {
    if (!selectedExam && !selectedDestination) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalBodyRef.current?.scrollTo({ top: 0 });
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedExam(null);
        setSelectedDestination(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedExam, selectedDestination]);

  const marquee = useMemo(() => [...OVERSEAS_CHOICES, ...OVERSEAS_CHOICES], []);

  const goExplore = (term = "") => {
    const p = new URLSearchParams({ category: "Abroad" });
    if (term) p.set("search", term);
    router.push(`/explore?${p.toString()}`);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 selection:bg-[#2667ff]/20 overflow-x-hidden relative">
      <style>{`
        @keyframes float-y { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-12px) rotate(1.5deg); } }
        .float-card { animation: float-y 5s ease-in-out infinite; }
        @keyframes marquee-x { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .marquee-track { animation: marquee-x 28s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }
      `}</style>

      {/* ambient glow + grid (design.md §5) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[500px] h-[500px] bg-[#2667ff]/10 blur-[130px] rounded-full" />
        <div className="absolute top-[35%] right-[-10%] w-[450px] h-[450px] bg-[#2667ff]/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[5%] left-[20%] w-[300px] h-[300px] bg-amber-400/5 blur-[100px] rounded-full" />
      </div>
      <div className="absolute top-0 left-0 right-0 h-[100vh] z-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(to right,#829cec38 1px,transparent 1px),linear-gradient(to bottom,#829cec38 1px,transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
        }} />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">

        {/* ══════════ HERO: editorial copy + search + marquee ══════════ */}
        <section className="grid lg:grid-cols-12 gap-8 lg:gap-12 pt-8 sm:pt-12 lg:pt-20 pb-12 lg:pb-16 items-center">
          <div className="lg:col-span-7 min-w-0">
            <Eyebrow icon={Globe2}>Study Abroad</Eyebrow>
            <h1 className="text-[2.35rem] sm:text-5xl md:text-6xl font-black tracking-tighter leading-[0.98] mb-5 sm:mb-6">
              Your degree,{" "}
              <span className="bg-gradient-to-r from-[#2667ff] via-[#3f8efc] to-[#2667ff] bg-clip-text text-transparent italic">
                without borders
              </span>
            </h1>
            <p className="text-zinc-500 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl mb-7 sm:mb-10 font-medium">
              <span className="text-zinc-900">Find the country that fits your field, budget and priorities</span>{" "}
              — explore top global universities and follow a clear roadmap to the visa.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                goExplore(query.trim());
              }}
              className="flex items-center w-full bg-white rounded-[2rem] pl-4 sm:pl-6 pr-1.5 sm:pr-2 py-1.5 sm:py-2 gap-2 sm:gap-3 max-w-2xl border-2 border-white shadow-xl ring-1 ring-zinc-100 focus-within:ring-[#2667ff]/30 transition-all"
            >
              <Search size={17} className="text-zinc-400 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search universities, countries, or programs…"
                className="flex-1 bg-transparent outline-none text-sm sm:text-base font-bold text-zinc-900 placeholder:text-zinc-400 min-w-0"
              />
              <button
                type="submit"
                className="group/btn shrink-0 relative flex items-center gap-1.5 sm:gap-2 bg-[#2667ff] hover:bg-zinc-900 overflow-hidden px-4 sm:px-6 py-3 sm:py-4 rounded-full text-[10px] font-black uppercase tracking-[0.18em] sm:tracking-[0.2em] text-white transition-colors active:scale-95 shadow-lg shadow-blue-100"
              >
                Explore <ArrowRight size={14} />
              </button>
            </form>

            {/* Top Destinations Marquee */}
            <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-zinc-100 w-full min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-4 sm:mb-5">
                Top Destinations
              </p>
              <div
                className="w-full overflow-hidden max-w-2xl"
                style={{
                  maskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                }}
              >
                <div className="marquee-track flex gap-8 w-max">
                  {marquee.map((c, i) => (
                    <button
                      key={`${c.id}-${i}`}
                      type="button"
                      onClick={() => openDestination(c)}
                      className="flex items-center gap-3 shrink-0 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white border border-zinc-100 shadow-sm flex items-center justify-center text-3xl leading-none shrink-0">
                        {c.flag}
                      </div>
                      <div className="leading-tight text-left">
                        <p className="text-sm font-black text-zinc-800 uppercase tracking-tight">{c.shortName}</p>
                        <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest max-w-[120px] truncate">
                          {c.pswork}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: free-standing 3D illustration stage */}
          <div className="lg:col-span-5 min-w-0 relative flex flex-col sm:flex-row items-center sm:items-end justify-center pt-2 lg:pt-4">
            <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[430px] lg:max-w-[470px] flex items-end justify-center">
              <div className="pointer-events-none absolute top-8 w-[82%] h-[72%] rounded-full bg-[#2667ff]/12 blur-3xl" />
              <div className="pointer-events-none absolute bottom-2 w-[76%] h-7 rounded-full bg-[#2667ff]/15 blur-xl" />
              <img
                src="/pages-assets/study-abroad%20(1).png"
                alt="Study abroad destinations, passport and globe"
                className="relative z-10 w-full h-auto max-h-[340px] sm:max-h-[430px] lg:max-h-[510px] object-contain drop-shadow-[0_24px_40px_rgba(38,103,255,0.16)]"
              />
            </div>

            {/* Mobile quick-jump buttons */}
            <div className="flex sm:hidden flex-wrap items-center justify-center gap-2.5 mt-4 w-full">
              <button
                type="button"
                onClick={() => scrollToSection("destinations")}
                className="inline-flex items-center gap-2 bg-white hover:border-[#2667ff]/40 border border-zinc-200 shadow-md rounded-2xl px-4 py-2.5 text-left cursor-pointer active:scale-95 transition-all"
              >
                <span className="w-7 h-7 rounded-lg bg-[#2667ff] text-white flex items-center justify-center shrink-0">
                  <Compass size={14} />
                </span>
                <span className="text-xs font-black uppercase italic text-zinc-900">Destinations</span>
                <ArrowRight size={13} className="text-[#2667ff]" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("exams")}
                className="inline-flex items-center gap-2 bg-white hover:border-amber-400/50 border border-zinc-200 shadow-md rounded-2xl px-4 py-2.5 text-left cursor-pointer active:scale-95 transition-all"
              >
                <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <FileText size={14} />
                </span>
                <span className="text-xs font-black uppercase italic text-zinc-900">Exams</span>
                <ArrowRight size={13} className="text-amber-600" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection("destinations")}
              style={{ animationDelay: "0s" }}
              className="group float-card absolute top-[8%] left-0 lg:left-[-2%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white hover:border-emerald-400/50 shadow-xl hover:shadow-2xl transition-all text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shrink-0"><Compass size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic flex items-center gap-1.5">
                  Destinations <ArrowRight size={13} className="text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                </p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Overseas choices</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("exams")}
              style={{ animationDelay: "1.1s" }}
              className="group float-card absolute bottom-[12%] left-0 lg:left-[-3%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white hover:border-violet-400/50 shadow-xl hover:shadow-2xl transition-all text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shrink-0"><FileText size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic flex items-center gap-1.5">
                  Entrance Exams <ArrowRight size={13} className="text-violet-600 group-hover:translate-x-0.5 transition-transform" />
                </p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">GMAT · GRE · IELTS · SAT</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("roadmap")}
              style={{ animationDelay: "2s" }}
              className="group float-card absolute top-[46%] right-0 lg:right-[-3%] z-20 hidden sm:flex items-center gap-3 bg-white rounded-[1.5rem] px-4 py-3 border-2 border-white hover:border-[#2667ff]/35 shadow-xl hover:shadow-2xl transition-all text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#2667ff] flex items-center justify-center text-white shrink-0"><Plane size={18} /></div>
              <div className="leading-tight">
                <p className="text-sm font-black text-zinc-900 uppercase italic flex items-center gap-1.5">
                  Visa &amp; Roadmap <ArrowRight size={13} className="text-[#2667ff] group-hover:translate-x-0.5 transition-transform" />
                </p>
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">Clear admission steps</p>
              </div>
            </button>
          </div>
        </section>

        {/* ══════════ 01 · OVERSEAS CHOICES (3D Round Carousel) ══════════ */}
        <section id="destinations" className="mb-20 lg:mb-28 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <Chapter
              n="01"
              eyebrow="Destinations"
              title="Your Overseas"
              accent="Choices"
              sub="Drag the 3D carousel or click any country below to view tuition, intakes, visas & requirements."
            />
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-zinc-200/80 shadow-sm text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 self-start md:self-auto shrink-0">
              <Compass size={13} className="text-[#2667ff]" /> Drag to spin
            </span>
          </div>

          <div className="relative h-[320px] sm:h-[390px] lg:h-[430px] w-full">
            <div className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto w-2/3 max-w-xl h-10 rounded-full bg-[#2667ff]/15 blur-2xl" />
            <RoundCarousel
              images={OVERSEAS_CHOICES}
              imageWidth={210}
              imageHeight={235}
              spacing={1.8}
              speed={4.5}
              tilt={-6}
              perspective={2600}
              cornerRadius={26}
              innerDim={4.5}
              background="transparent"
              onSelect={(item) => {
                const found = OVERSEAS_CHOICES.find((c) => c.name === item?.name);
                if (found) openDestination(found);
              }}
            />
          </div>

          {/* 12 Study Destinations Quick Grid */}
          <div className="mt-6 sm:mt-8 bg-white rounded-[2rem] border-2 border-white shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] ring-1 ring-zinc-100 p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {OVERSEAS_CHOICES.map((country) => (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => openDestination(country)}
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFF] hover:bg-white border border-zinc-100 hover:border-[#2667ff]/35 hover:shadow-md px-4 py-3 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-full bg-white border border-zinc-200/80 shadow-sm flex items-center justify-center text-2xl leading-none shrink-0">
                      {country.flag}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-zinc-900 tracking-tight truncate">
                        Study in {country.name}
                      </p>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider truncate">
                        {country.pswork}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-zinc-400 group-hover:text-[#2667ff] group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ 02 · TOP EXAMS ══════════ */}
        <section id="exams" className="mb-20 lg:mb-32 scroll-mt-24">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 lg:mb-12">
            <div className="lg:col-span-6">
              <Chapter n="02" eyebrow="Entrance Exams" title="Top Exams," accent="One Place" />
            </div>
            <div className="lg:col-span-6">
              <p className="text-zinc-500 text-sm sm:text-base font-medium leading-relaxed max-w-xl">
                Access a comprehensive list of key entrance exams with structured details, scoring scales, and university acceptance — organized in a clear, scannable grid.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {EXAMS.map((exam) => (
              <button
                key={exam.id}
                type="button"
                onClick={() => openExam(exam)}
                className={`group text-left rounded-[1.75rem] border-2 border-white p-6 sm:p-7 shadow-[0_12px_30px_-10px_rgba(15,23,42,0.08)] hover:shadow-[0_20px_42px_-12px_rgba(38,103,255,0.2)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer ${exam.cardBg}`}
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-black tracking-tight shrink-0 shadow-sm ${exam.badgeBg}`}>
                      {exam.badgeSub && (
                        <span className="text-[7px] leading-none opacity-80 tracking-wider">{exam.badgeSub}</span>
                      )}
                      <span className={exam.code.length > 4 ? "text-[10px] leading-none" : "text-xs leading-none"}>
                        {exam.code}
                      </span>
                    </div>
                    <h3 className="text-xl font-black tracking-tight text-zinc-900">
                      {exam.title}
                    </h3>
                  </div>

                  <p className="text-sm text-zinc-600 font-medium leading-relaxed mb-6">
                    {exam.desc}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2667ff] group-hover:gap-2.5 transition-all">
                  Learn More <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ══════════ 03 · SCHOLARSHIPS ══════════ */}
        <section id="scholarships" className="mb-20 lg:mb-32 scroll-mt-24">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8 lg:mb-10">
            <div className="lg:col-span-6">
              <Chapter n="03" eyebrow="Financial Aid" title="Global" accent="Scholarships" />
            </div>
            <div className="lg:col-span-6">
              <p className="text-zinc-500 text-sm sm:text-base font-medium leading-relaxed max-w-xl">
                Browse government and international fellowships by destination — inspect eligibility, benefits, and official portals in one click.
              </p>
            </div>
          </div>

          {(() => {
            const currentGroup =
              SCHOLARSHIP_COUNTRIES.find((c) => c.id === activeScholarshipCountry) ||
              SCHOLARSHIP_COUNTRIES[0];
            return (
              <div>
                {/* Country Pill Filter Tabs (single scrollable row) */}
                <div className="flex items-center gap-2.5 overflow-x-auto pb-2 mb-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {SCHOLARSHIP_COUNTRIES.map((country) => {
                    const active = country.id === currentGroup.id;
                    return (
                      <button
                        key={country.id}
                        type="button"
                        onClick={() => {
                          setActiveScholarshipCountry(country.id);
                          setOpenScholarshipIdx(0);
                        }}
                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-black tracking-tight transition-all cursor-pointer ${
                          active
                            ? "bg-[#2667ff] border-[#2667ff] text-white shadow-lg shadow-blue-500/25"
                            : "bg-white border-zinc-200/80 text-zinc-700 hover:border-[#2667ff]/40 hover:bg-[#F7F9FF]"
                        }`}
                      >
                        <span className="text-2xl leading-none">{country.flag}</span>
                        <span>{country.name}</span>
                        <span
                          className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${
                            active
                              ? "bg-white/25 text-white"
                              : "bg-[#2667ff]/10 text-[#2667ff]"
                          }`}
                        >
                          {country.scholarships.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Scholarship Accordions */}
                <div className="space-y-4">
                  {currentGroup.scholarships.map((item, idx) => {
                    const isOpen = openScholarshipIdx === idx;
                    return (
                      <div
                        key={item.id}
                        className={`bg-white rounded-[2rem] border-2 transition-all overflow-hidden ${
                          isOpen
                            ? "border-[#2667ff]/35 shadow-xl shadow-blue-900/5"
                            : "border-white shadow-md hover:border-[#2667ff]/20"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenScholarshipIdx(isOpen ? -1 : idx)}
                          className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-5 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="px-3 py-1.5 rounded-xl bg-[#2667ff]/10 border border-[#2667ff]/20 text-[11px] font-black uppercase tracking-wider text-[#2667ff] inline-flex items-center gap-1.5 shrink-0">
                              <Award size={13} />
                              {item.badge}
                            </span>
                            <h3 className="text-base sm:text-lg font-black text-zinc-900 tracking-tight truncate">
                              {item.title}
                            </h3>
                          </div>
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                              isOpen
                                ? "bg-[#2667ff] text-white rotate-180"
                                : "bg-zinc-100 text-zinc-500"
                            }`}
                          >
                            <ChevronDown size={16} />
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-5 sm:px-7 pb-6 pt-2 border-t border-zinc-100 space-y-4">
                            <div className="grid gap-3 text-sm text-zinc-600 font-medium leading-relaxed">
                              <p>
                                <span className="font-black text-zinc-900">Introduction: </span>
                                {item.intro}
                              </p>
                              <p>
                                <span className="font-black text-zinc-900">Official Website: </span>
                                <a
                                  href={item.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#2667ff] hover:underline font-bold inline-flex items-center gap-1"
                                >
                                  {item.officialLabel}
                                  <ExternalLink size={12} />
                                </a>
                              </p>
                              <p>
                                <span className="font-black text-zinc-900">Courses Applicable: </span>
                                {item.courses}
                              </p>
                              <p>
                                <span className="font-black text-zinc-900">Benefits: </span>
                                {item.benefits}
                              </p>
                            </div>

                            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100">
                              <a
                                href={item.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#2667ff] hover:text-zinc-900 transition-colors"
                              >
                                Learn more <ExternalLink size={13} />
                              </a>
                              <button
                                type="button"
                                onClick={() => router.push("/contact-us?mode=100%25%20Scholarship")}
                                className="inline-flex items-center gap-2 bg-[#2667ff] hover:bg-zinc-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-colors active:scale-95 cursor-pointer shadow-sm"
                              >
                                Enquire now <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>

        {/* ══════════ 04 · ROADMAP (editorial sticky + stacked steps) ══════════ */}
        <section id="roadmap" className="mb-20 lg:mb-32 scroll-mt-24">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-28 h-fit">
              <Chapter n="04" eyebrow="Roadmap" title="Six steps to" accent="takeoff" sub="From first idea to landing day, in order." />
            </div>
            <div className="lg:col-span-8 min-w-0 space-y-4 sm:space-y-5">
              {ROADMAP.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className="group bg-white rounded-[2rem] sm:rounded-[2.5rem] border-2 border-white shadow-xl hover:shadow-2xl hover:border-[#2667ff]/20 transition-all p-5 sm:p-7 md:p-8 flex items-start gap-4 sm:gap-6">
                  <span className="text-4xl sm:text-6xl font-black italic tracking-tighter text-[#2667ff]/20 group-hover:text-[#2667ff] transition-colors leading-none w-11 sm:w-16 shrink-0">0{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-xl bg-[#2667ff]/10 flex items-center justify-center shrink-0"><Icon size={16} className="text-[#2667ff]" /></div>
                      <h3 className="text-lg sm:text-xl font-black uppercase italic tracking-tight">{title}</h3>
                    </div>
                    <p className="text-sm text-zinc-500 font-medium leading-relaxed">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ 05 · TESTIMONIALS ══════════ */}
        <section className="mb-20 lg:mb-32">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-10 lg:mb-14">
            <Chapter
              n="05"
              eyebrow="Student Voices"
              title="Real study abroad"
              accent="stories"
              sub="Experiences from students who navigated exams, funding, and visas."
            />
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {TESTIMONIALS.map((r) => (
              <div
                key={r.id}
                className="relative bg-white rounded-[2.5rem] border-2 border-[#2667ff]/10 shadow-xl hover:shadow-2xl hover:border-[#2667ff]/30 transition-all p-7 flex flex-col"
              >
                <Quote size={38} className="absolute top-7 right-7 text-[#2667ff]/15" />

                <div className="flex items-start gap-4 mb-6 pr-12">
                  <div className="w-14 h-14 rounded-2xl bg-[#2667ff] text-white flex items-center justify-center text-xl font-black shrink-0 shadow-md">
                    {r.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-base font-black text-zinc-900 tracking-tight">{r.name}</p>
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-black uppercase tracking-widest text-emerald-700">
                          <ShieldCheck size={10} /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-500 font-medium mt-1 leading-snug">{r.university}</p>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-1">{r.program}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-sm font-black text-[#2667ff]">{r.aspect}</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        className={n <= r.rating ? "fill-amber-500 text-amber-500" : "text-zinc-200 fill-zinc-200"}
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-black text-amber-700">{r.rating}/5</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-5">
                  {r.tags.map((t) => (
                    <span key={t} className="bg-zinc-50 border border-zinc-100 text-zinc-600 text-xs font-bold px-3.5 py-1.5 rounded-xl">
                      {t}
                    </span>
                  ))}
                </div>

                <p className="mt-auto text-zinc-600 text-sm font-medium italic leading-relaxed bg-[#F7F9FF] rounded-[1.75rem] border border-[#2667ff]/10 p-5">
                  &ldquo;{r.text}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════ 06 · FAQ ══════════ */}
        <section className="pb-20 lg:pb-28">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-28 h-fit">
              <Chapter n="06" eyebrow="FAQ" title="Quick" accent="answers" sub="Essential details on timelines, fees, and applications." />
            </div>
            <div className="lg:col-span-8 min-w-0 space-y-4">
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className={`bg-white rounded-[2rem] border-2 shadow-md transition-all ${open ? "border-[#2667ff]/30 shadow-xl" : "border-white hover:border-[#2667ff]/20"}`}>
                    <button onClick={() => setOpenFaq(open ? -1 : i)} className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-7 py-4 sm:py-5">
                      <span className="text-sm md:text-base font-black text-zinc-900 tracking-tight">{f.q}</span>
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${open ? "bg-[#2667ff] text-white rotate-180" : "bg-zinc-100 text-zinc-400"}`}><ChevronDown size={15} /></span>
                    </button>
                    {open && <p className="px-5 sm:px-7 pb-5 sm:pb-6 -mt-1 text-sm text-zinc-500 font-medium leading-relaxed">{f.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </div>

      <DetailsModal
        item={selectedExam}
        items={EXAMS}
        bodyRef={modalBodyRef}
        onSelect={openExam}
        onClose={() => setSelectedExam(null)}
        onExplore={() => {
          const examTitle = selectedExam.title;
          setSelectedExam(null);
          goExplore(examTitle);
        }}
      />

      <DetailsModal
        item={selectedDestination}
        items={OVERSEAS_CHOICES}
        isDestination
        bodyRef={modalBodyRef}
        onSelect={openDestination}
        onClose={() => setSelectedDestination(null)}
        onExplore={() => {
          const term = selectedDestination.exploreTerm || selectedDestination.name;
          setSelectedDestination(null);
          goExplore(term);
        }}
      />
    </div>
  );
}