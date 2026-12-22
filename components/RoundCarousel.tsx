// Round Carousel — Originkit

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export interface RoundCarouselImage {
  src: string;
  name?: string;
  flag?: string;
  tag?: string;
}

interface RoundCarouselProps {
  images?: RoundCarouselImage[];
  imageWidth?: number;
  imageHeight?: number;
  spacing?: number;
  speed?: number;
  direction?: "right" | "left";
  drag?: boolean;
  sensitivity?: number;
  tilt?: number;
  perspective?: number;
  cornerRadius?: number;
  innerDim?: number;
  background?: string;
  style?: React.CSSProperties;
  onSelect?: (item: RoundCarouselImage) => void;
}

const DEFAULT_IMAGES: RoundCarouselImage[] = [
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/e60dd7f7-a44f-40a7-df62-095b19cd8700/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/eec164e9-23f8-4f87-b48a-a208fa806100/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/859c75ea-953e-489e-be61-91a03a35d700/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/933a7615-f4b6-4eae-8ed1-705fa0e24400/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/7d4d2641-d6a8-4fef-e85c-b12ed100d500/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/ed7b1c40-3332-43d8-a9eb-4615ef341b00/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/31afae9c-5ba3-4ec3-2534-ed8198ed1100/w=800" },
  { src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/bd541261-75be-469c-7dc0-dae0ce81c400/w=800" },
];

export default function RoundCarousel({
  images = DEFAULT_IMAGES,
  imageWidth = 260,
  imageHeight = 285,
  spacing = 2.6,
  speed = 6,
  direction = "right",
  drag = true,
  sensitivity = 4.5,
  tilt = -6,
  perspective = 2400,
  cornerRadius = 26,
  innerDim = 4.2,
  background = "transparent",
  style = {},
  onSelect,
}: RoundCarouselProps) {
  const items = images.length > 0 ? images : DEFAULT_IMAGES;
  const count = items.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const rotYRef = useRef(0);
  const velRef = useRef(0);
  const lastRef = useRef(0);
  const hoverRef = useRef(false);
  const dragRef = useRef({ active: false, x: 0, startX: 0, moved: false });
  const [stageW, setStageW] = useState(1200);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => setStageW(el.clientWidth || window.innerWidth);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const responsiveW = stageW < 480 ? Math.min(imageWidth, 170) : stageW < 768 ? Math.min(imageWidth, 210) : imageWidth;
  const responsiveH = Math.round((responsiveW / imageWidth) * imageHeight);
  const responsiveSpacing = stageW < 640 ? Math.min(spacing, 1.9) : spacing;

  const angle = 360 / count;
  const factor = 1 + responsiveSpacing * 0.15;
  const radius = (responsiveW * factor) / (2 * Math.tan(Math.PI / count));
  const radiusPx = cornerRadius;
  const degPerSec = speed * 6 * (direction === "left" ? -1 : 1);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const apply = () =>
      (ring.style.transform = `translateZ(${-radius}px) rotateY(${rotYRef.current}deg)`);
    apply();

    const draw = (now: number) => {
      const dt = lastRef.current ? (now - lastRef.current) / 1000 : 0;
      lastRef.current = now;
      const f = Math.min(dt, 0.1);
      const d = dragRef.current;
      if (!d.active && !reduce) {
        if (Math.abs(velRef.current) > 0.01) {
          rotYRef.current += velRef.current * f;
          velRef.current *= 0.94;
        } else if (!hoverRef.current) {
          rotYRef.current += degPerSec * f;
        }
      }
      apply();
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [radius, degPerSec, count]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!drag) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, startX: e.clientX, moved: false };
    velRef.current = 0;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    if (Math.abs(e.clientX - d.startX) > 6) d.moved = true;
    const dx = e.clientX - d.x;
    d.x = e.clientX;
    const k = 0.3 * sensitivity;
    rotYRef.current += dx * k;
    velRef.current = dx * k * 60;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    dragRef.current.active = false;
  };

  const faceBase: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: radiusPx,
    overflow: "hidden",
    backfaceVisibility: "hidden",
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div
      ref={containerRef}
      style={{
        ...style,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background,
        perspective: `${perspective}px`,
        cursor: drag ? "grab" : "default",
        touchAction: "pan-y",
        userSelect: "none",
      }}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt}deg)`,
        }}
      >
        <div
          ref={ringRef}
          style={{
            position: "relative",
            width: responsiveW,
            height: responsiveH,
            transformStyle: "preserve-3d",
          }}
        >
          {items.map((img, i) => {
            const src = img?.src;
            return (
              <div
                key={i}
                onClick={() => {
                  if (!dragRef.current.moved && onSelect) onSelect(img);
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `rotateY(${i * angle}deg) translateZ(${radius}px)`,
                  transformStyle: "preserve-3d",
                  cursor: onSelect ? "pointer" : "inherit",
                }}
              >
                {/* Front Face */}
                <div
                  style={{
                    ...faceBase,
                    backgroundColor: src ? "#0f172a" : "#222",
                    backgroundImage: src ? `url(${src})` : undefined,
                    border: "3px solid rgba(255,255,255,0.95)",
                    boxShadow: "0 20px 45px -10px rgba(38,103,255,0.28)",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(9,13,26,0.86) 0%, rgba(9,13,26,0.22) 52%, rgba(9,13,26,0.08) 100%)",
                    }}
                  />
                  {img.tag && (
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#2667ff] text-[9px] font-black uppercase tracking-wider shadow-sm">
                      {img.tag}
                    </span>
                  )}
                  {img.name && (
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {img.flag && (
                          <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-2xl leading-none shrink-0 shadow">
                            {img.flag}
                          </span>
                        )}
                        <span className="text-white font-black text-sm sm:text-base tracking-tight truncate">
                          {img.name}
                        </span>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-white/20 border border-white/35 text-white flex items-center justify-center shrink-0">
                        <ArrowUpRight size={13} />
                      </span>
                    </div>
                  )}
                </div>

                {/* Inner Back Face */}
                <div
                  style={{
                    ...faceBase,
                    transform: "rotateY(180deg)",
                    backgroundColor: src ? "#0f172a" : "#181818",
                    backgroundImage: src ? `url(${src})` : undefined,
                    filter: `brightness(${innerDim / 10})`,
                    border: "2px solid rgba(255,255,255,0.25)",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
