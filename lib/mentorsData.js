// Shared mentor data + helpers
// Used by: app/mentors/page.tsx  (list)
//          app/mentors/[id]/page.tsx  (detail)

// All fetch calls go through the Next.js API proxy → FinaleBeaconBackend
export const API_BASE = "/api/mentors";

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

// Convert a backend path/URL to a full image src
const BACKEND = "https://finale-beacon-backend.vercel.app";
export const imgSrc = (v) =>
  !v ? null : v.startsWith("http") ? v : `${BACKEND}/uploads/${v}`;

const DEFAULT_QUOTE = "I still remember being clueless on day one, now I help others skip that phase";

const aboutFor = (name) =>
  `Hi, I'm ${name}. I've been through the same confusions many students face — adjusting to campus life, managing academics, and finding the right path. I'm here to guide you with honest, practical advice.`;

// Tolerant mapper — works with the Mongoose Mentor document shape
export const mapMentor = (m, i = 0) => {
  const name = m.name || "Mentor";
  return {
    id:        m._id || m.id || `api-${i}`,
    name,
    college:   m.college || "Unknown College",
    campus:    m.campus  || "India",
    expertise: m.expertise || [],
    year:      m.year    || null,
    languages: m.languages || ["English", "Hindi"],
    about:     m.about   || aboutFor(name),
    quote:     m.quote   || DEFAULT_QUOTE,
    price15:   m.price15 ?? 59,
    price30:   m.price30 ?? 99,
    price:     m.price15 ?? m.price ?? 59,  // alias used by the card component
    slots:       m.slots   || [],
    bookedSlots: m.bookedSlots || [],
    lockedSlots: m.lockedSlots || [],
    tone:        m.tone    || "from-[#2667ff] to-[#3f8efc]",
    cover:     imgSrc(m.cover),
    photo:     imgSrc(m.photo),
    logo:      imgSrc(m.logo),
  };
};

// Fallback mentors shown if the API is completely unreachable
export const FALLBACK_MENTORS = [
  { id: "m1", name: "Sharaj R Shetty",  college: "Intellipaat School of Technology", campus: "Bangalore, Karnataka", expertise: ["Campus Life", "Internship"],       year: "2nd Year", languages: ["English","Hindi"], price15: 59, price30: 99, price: 59, slots: [], tone: "from-fuchsia-600 via-purple-600 to-orange-500", about: aboutFor("Sharaj R Shetty"),  quote: DEFAULT_QUOTE, cover: null, photo: null, logo: null },
  { id: "m2", name: "Vidhu Mahajan",    college: "Scaler School of Technology",        campus: "Bangalore, Karnataka", expertise: ["Campus Life", "Academic Life"],    year: "2nd Year", languages: ["English","Hindi"], price15: 59, price30: 99, price: 59, slots: [], tone: "from-emerald-700 via-emerald-600 to-teal-500",   about: aboutFor("Vidhu Mahajan"),    quote: DEFAULT_QUOTE, cover: null, photo: null, logo: null },
  { id: "m3", name: "Laksh Bethariya", college: "Veloces Campus",                      campus: "Pune, Maharashtra",    expertise: ["Academic Life", "Campus Life"],    year: "3rd Year", languages: ["English","Hindi"], price15: 59, price30: 99, price: 59, slots: [], tone: "from-sky-400 via-sky-300 to-zinc-200",             about: aboutFor("Laksh Bethariya"), quote: DEFAULT_QUOTE, cover: null, photo: null, logo: null },
  { id: "m4", name: "Bhanu Agrawal",   college: "Vedam School of Technology",          campus: "Pune, Maharashtra",    expertise: ["Academic Life", "SAT/Interview"], year: "2nd Year", languages: ["English","Hindi"], price15: 59, price30: 99, price: 59, slots: [], tone: "from-orange-500 via-amber-500 to-zinc-800",         about: aboutFor("Bhanu Agrawal"),   quote: DEFAULT_QUOTE, cover: null, photo: null, logo: null },
];

// Fetch all mentors from the backend (via Next.js proxy)
export async function fetchMentors(queryParams = {}) {
  try {
    const qs  = new URLSearchParams(queryParams).toString();
    const url = qs ? `${API_BASE}?${qs}` : API_BASE;
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const list = json.data || json;
      if (Array.isArray(list) && list.length > 0) return list.map(mapMentor);
    }
  } catch (e) {
    console.error("fetchMentors failed:", e);
  }
  return FALLBACK_MENTORS;
}

// Fetch one mentor by id
export async function fetchMentorById(id) {
  if (!id) return null;
  try {
    const res = await fetch(`${API_BASE}?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const raw  = json?.data ?? json;
      if (raw && typeof raw === "object" && !Array.isArray(raw)) return mapMentor(raw);
    }
  } catch (e) {
    console.error("fetchMentorById failed:", e);
  }
  return FALLBACK_MENTORS.find((m) => m.id === id) || null;
}
