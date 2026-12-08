"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";

type Bubble = {
  label: string;
  kicker: string;
  src: string;
  href: string;
  position?: string;
  external?: boolean;
};

const bubbles: Bubble[] = [
  { label: "Graduation", kicker: "Category", src: "/images/graduation/grad-1.jpg", href: "/portfolio?category=graduation", position: "50% 30%" },
  { label: "Kelci Birthday", kicker: "Full Album", src: "/images/events/kelci-birthday.jpg", href: "https://clemedits.pixieset.com/kelicbirthday/", position: "50% 25%", external: true },
  { label: "Fashion", kicker: "Category", src: "/images/fashion/fashion-1.jpg", href: "/portfolio?category=fashion", position: "50% 30%" },
  { label: "Nana Birthday", kicker: "Full Album", src: "/images/events/nana-birthday.jpg", href: "https://clemedits.pixieset.com/nanabirthday/", position: "50% 15%", external: true },
  { label: "Events", kicker: "Category", src: "/images/artists/artist-1.jpg", href: "/portfolio?category=events", position: "50% 25%" },
  { label: "Clem Design", kicker: "Full Album", src: "/images/fashion/clem-design.jpg", href: "https://clemedits.pixieset.com/clemdesign/", position: "50% 22%", external: true },
];

function BubbleLink({
  bubble,
  className,
  children,
  onActivate,
  onMouseDown,
}: {
  bubble: Bubble;
  className: string;
  children: React.ReactNode;
  onActivate?: () => void;
  onMouseDown?: () => void;
}) {
  const shared = { className, onMouseEnter: onActivate, onFocus: onActivate, onMouseDown };
  return bubble.external ? (
    <a href={bubble.href} target="_blank" rel="noopener noreferrer" aria-label={`${bubble.label} — full album on Pixieset (opens in new tab)`} {...shared}>
      {children}
    </a>
  ) : (
    <Link href={bubble.href} aria-label={`${bubble.label} — view in portfolio`} {...shared}>
      {children}
    </Link>
  );
}

export default function AlbumOrbit() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [clickingIndex, setClickingIndex] = useState(-1);
  const active = bubbles[activeIndex];
  const orbitTiltRef = useRef<HTMLDivElement>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleBubbleMouseDown = (index: number) => {
    if (clickTimer.current) clearTimeout(clickTimer.current);
    setClickingIndex(index);
    clickTimer.current = setTimeout(() => setClickingIndex(-1), 900);
  };

  const handleOrbitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = orbitTiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transition = "transform 0.12s linear";
    el.style.transform = `rotateX(${22 + y * -10}deg) rotateY(${x * 10}deg)`;
  };
  const handleOrbitLeave = () => {
    const el = orbitTiltRef.current;
    if (!el) return;
    el.style.transition = "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)";
    el.style.transform = "rotateX(22deg)";
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="orbit-perspective"
        onMouseMove={handleOrbitMove}
        onMouseLeave={handleOrbitLeave}
      >
      <div ref={orbitTiltRef} className="orbit-tilt">
      <div className="orbit" data-paused={paused}>
        {/* Guide rings */}
        <div className="orbit-ring orbit-ring--outer" aria-hidden />
        <div className="orbit-ring orbit-ring--inner" aria-hidden />

        {/* Centre: preview of whichever bubble is hovered / focused */}
        <BubbleLink
          bubble={active}
          className="orbit-center group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.45)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
        >
          {bubbles.map((b, i) => (
            <Image
              key={b.src}
              src={b.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 300px, (min-width: 640px) 250px, 150px"
              className={`object-cover transition-opacity duration-500 ease-out ${i === activeIndex ? "opacity-100" : "opacity-0"}`}
              style={{ objectPosition: b.position }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-[16%] flex flex-col items-center text-center px-4">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C] mb-1">{active.kicker}</p>
            <p className="font-['Archivo',sans-serif] font-bold text-base sm:text-2xl text-white leading-tight">{active.label}</p>
            <span className="mt-1 hidden sm:inline-flex items-center gap-1 text-[10px] tracking-widest uppercase text-white/80 group-hover:text-[#C9A84C] transition-colors duration-200">
              {active.external ? "Open Album" : "View Work"} <ArrowUpRight size={12} />
            </span>
          </div>
        </BubbleLink>

        {/* Orbiting bubbles */}
        <div className="orbit-track absolute inset-0">
          {bubbles.map((b, i) => (
            <div
              key={b.label}
              className="orbit-slot"
              style={{ "--angle": `${(360 / bubbles.length) * i}deg` } as React.CSSProperties}
            >
              <div className="orbit-upright">
                <BubbleLink
                  bubble={b}
                  onActivate={() => setActiveIndex(i)}
                  className={`orbit-bubble group block relative w-full h-full rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C] ${
                    i === activeIndex ? "is-active" : ""
                  } ${i === clickingIndex ? "is-clicking" : ""}`}
                  onMouseDown={() => handleBubbleMouseDown(i)}
                >
                  <span className="ripple-ring" aria-hidden />
                  <span className="ripple-ring" aria-hidden />
                  <span className="ripple-ring" aria-hidden />
                  <span className="orbit-bubble-img absolute inset-0 rounded-full overflow-hidden ring-2 ring-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]">
                    <Image
                      src={b.src}
                      alt=""
                      fill
                      sizes="120px"
                      className="object-cover"
                      style={{ objectPosition: b.position }}
                    />
                  </span>
                  {b.external && (
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#C9A84C] text-[#0a0a0a] flex items-center justify-center shadow" aria-hidden>
                      <ArrowUpRight size={13} />
                    </span>
                  )}
                  <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#0a0a0a] shadow-sm">
                    {b.label}
                  </span>
                </BubbleLink>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>{/* orbit-tilt */}
      </div>{/* orbit-perspective */}

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="orbit-toggle mt-16 sm:mt-20 inline-flex items-center gap-2 min-h-11 px-5 border border-[#0a0a0a]/15 text-xs tracking-widest uppercase text-[#52525b] hover:border-[#C9A84C] hover:text-[#0a0a0a] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
        {paused ? "Resume rotation" : "Pause rotation"}
      </button>
    </div>
  );
}
