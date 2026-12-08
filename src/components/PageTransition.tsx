"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<"idle" | "covering" | "revealing">("idle");
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPathname = useRef(pathname);

  // When pathname actually changes, switch from covering → revealing
  useEffect(() => {
    if (pathname !== prevPathname.current && phase === "covering") {
      prevPathname.current = pathname;
      setPhase("revealing");
      if (revealTimer.current) clearTimeout(revealTimer.current);
      revealTimer.current = setTimeout(() => setPhase("idle"), 560);
    } else {
      prevPathname.current = pathname;
    }
  }, [pathname, phase]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      // Skip external, hash, and mailto links
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("//") ||
        href.startsWith("#") ||
        href.startsWith("mailto")
      )
        return;

      e.preventDefault();
      e.stopPropagation();

      setOrigin({ x: e.clientX, y: e.clientY });
      setPhase("covering");

      setTimeout(() => router.push(href), 220);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, [router]);

  return (
    <>
      {children}
      {phase !== "idle" && (
        <div
          className={`page-ripple ${
            phase === "covering" ? "page-ripple--covering" : "page-ripple--revealing"
          }`}
          style={
            { "--rx": `${origin.x}px`, "--ry": `${origin.y}px` } as React.CSSProperties
          }
          aria-hidden
        />
      )}
    </>
  );
}
