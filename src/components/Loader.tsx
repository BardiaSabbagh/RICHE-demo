"use client";
import { useEffect, useRef } from "react";
import { boot } from "@/lib/boot";
import { Crest } from "./Logo";
import { scroller } from "./SmoothScroll";

/** لودینگ: نشان لوگو با پیشرفت واقعی پر می‌شود، بعد به جای خودش در نوار بالا می‌رود. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current!;
    if (html.classList.contains("seen")) return;
    scroller.hold("loader");
    boot.add(document.fonts.ready, true);

    const t0 = performance.now();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = 0;
    let raf = 0;
    let leaving = false;

    const leave = async () => {
      leaving = true;
      const target = document.querySelector<HTMLElement>("[data-crest]");
      if (!calm && target) {
        const a = mark.current!.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const ease = "cubic-bezier(.7,0,.15,1)";
        mark.current!.animate(
          [
            { transform: "none" },
            {
              transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.height / a.height})`,
            },
          ],
          { duration: 1050, easing: ease, fill: "forwards" },
        );
        await el
          .querySelector(".loader-bg")!
          .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 300, easing: "ease-in-out", fill: "forwards" })
          .finished.catch(() => {});
      } else await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.catch(() => {});
      html.classList.add("seen");
      try {
        sessionStorage.setItem("riche:seen", "1");
      } catch {}
      scroller.release("loader");
    };

    const tick = () => {
      const goal = boot.progress;
      const age = performance.now() - t0;
      const open = goal >= 1 || (age > 8000 && boot.criticalReady && goal >= 0.7) || age > 20000;
      shown += ((open ? 1 : goal) - shown) * 0.12;
      fill.current!.style.clipPath = `inset(${(1 - shown) * 100}% 0 0 0)`;
      if (open && shown > 0.992 && !leaving) return void leave();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // a hidden tab gets no animation frames: never leave the visitor stuck
    const safety = setTimeout(() => !leaving && leave(), 21000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      scroller.release("loader");
    };
  }, []);

  return (
    <div ref={root} className="loader" role="status" aria-label="در حال باز شدن">
      <div className="loader-bg" />
      <div ref={mark} className="loader-mark">
        <Crest className="loader-base" />
        <div ref={fill} className="loader-fill" style={{ clipPath: "inset(100% 0 0 0)" }}>
          <Crest />
        </div>
      </div>
    </div>
  );
}
