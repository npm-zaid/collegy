'use client'

const UPDATES = [
  "JEE Main 2025 Session 2 registration is now open",
  "NEET-UG 2025 admit card released. Download now",
  "CUET (UG) 2026: important update for aspirants",
  "Download the model answer key for the JEE Main Jan session",
  "NIRF Rankings 2025: IIT Bombay retains the #1 spot",
  "CAT 2025 registration begins. Apply before the deadline",
  "Scholarship portal now open for SC/ST students",
];

export default function NewsBanner() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&display=swap');

        @keyframes nb-scroll { to { transform: translateX(-50%); } }
        @keyframes nb-drop   { from { transform: translateY(-100%); } to { transform: none; } }
        @keyframes nb-ping   { 0% { transform: scale(1); opacity: .8; } 100% { transform: scale(2.8); opacity: 0; } }

        .nb-wrap  { animation: nb-drop .6s cubic-bezier(.16,1,.3,1) both; }
        .nb-track { display: flex; width: max-content; animation: nb-scroll 45s linear infinite; }
        .nb-wrap:hover .nb-track,
        .nb-wrap:focus-within .nb-track { animation-play-state: paused; }
        .nb-ping  { animation: nb-ping 1.8s ease-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .nb-track, .nb-wrap, .nb-ping { animation: none; }
          .nb-track { overflow-x: auto; }
        }
      `}</style>

      <div
        className="nb-wrap relative overflow-hidden bg-gradient-to-r from-[#1c52e0] via-[#2667ff] to-[#1c52e0] text-white"
        role="region"
        aria-label="Latest updates"
      >
        {/* Fixed label */}
        <div className="absolute left-0 inset-y-0 z-20 flex items-center gap-2 pl-4 pr-6 bg-gradient-to-r from-[#1c52e0] from-70% to-transparent">
          <span className="relative flex w-2 h-2">
            <span className="nb-ping absolute inset-0 rounded-full bg-red-400" />
            <span className="relative w-2 h-2 rounded-full bg-red-400" />
          </span>
          <span className="text-xs font-bold tracking-wide" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Live
          </span>
        </div>

        {/* Right edge fade */}
        <div className="absolute right-0 inset-y-0 w-16 z-10 pointer-events-none bg-gradient-to-l from-[#1c52e0] to-transparent" />

        <div className="nb-track cursor-default select-none py-2.5 pl-20">
          {[...UPDATES, ...UPDATES].map((text, i) => (
            <div key={i} className="flex items-center gap-3 px-6 whitespace-nowrap" aria-hidden={i >= UPDATES.length}>
              <span className="text-[10px] font-bold bg-white text-[#2667ff] rounded-full px-2 py-0.5">NEW</span>
              <span className="text-xs font-semibold" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                {text}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/40 ml-3" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}