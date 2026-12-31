"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

let lenis: Lenis | null = null;
const holds = new Set<string>();

export const scroller = {
  /** اسکرول نرم به یک نقطه */
  to(y: number, instant = false) {
    if (lenis) {
      lenis.resize(); // the page may have just changed its height
      lenis.scrollTo(y, { immediate: instant, force: true, duration: 1.4 });
    } else scrollTo({ top: y, behavior: "instant" });
  },
  /** قفل کردن اسکرول تا وقتی منو، جست‌وجو یا لودینگ باز است */
  hold(name: string) {
    holds.add(name);
    lenis?.stop();
  },
  release(name: string) {
    holds.delete(name);
    if (!holds.size) lenis?.start();
  },
};

export function SmoothScroll() {
  const path = usePathname();
  const back = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
    if (holds.size) lenis.stop();
    const pop = () => (back.current = true);
    addEventListener("popstate", pop);
    return () => {
      removeEventListener("popstate", pop);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // a new page starts at the top; Back and Forward keep their place
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!back.current && !sessionStorage.getItem("riche:resume")) lenis?.scrollTo(0, { immediate: true, force: true });
    back.current = false;
  }, [path]);

  return null;
}
