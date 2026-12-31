"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/catalog";
import { fa, toman } from "@/lib/format";
import { scroller } from "./SmoothScroll";
import { Stage, type StageHandle } from "./Stage";
import { Word } from "./Word";

/** اگر کمتر از این مقدار اسکرول شود، عکس برمی‌گردد. بیشتر از آن، تغییر خودش کامل می‌شود. */
const COMMIT = 0.3;

/** فاصله‌ی بخش از زیر نوار بالا، و مقدار اسکرولی که در آن ثابت می‌ماند */
const measure = (el: HTMLElement) => {
  const hero = el.firstElementChild as HTMLElement;
  const bar = parseFloat(getComputedStyle(hero).top) || 0;
  return { top: el.getBoundingClientRect().top - bar, room: el.offsetHeight - hero.offsetHeight };
};

/** صفحه‌ی خانه: یک عکس تمام‌صفحه که با اسکرول و شیدر پارچه به عکس بعدی تبدیل می‌شود */
export function HomeStage({ items, headline }: { items: Product[]; headline: string }) {
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const stage = useRef<StageHandle>(null);
  const [at, setAt] = useState(0);
  const last = items.length - 1;

  useEffect(() => {
    const el = root.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pos = 0;
    let speed = 0;
    let target = 0;
    let lean = 0;
    let raf = 0;
    let prev = 0;
    let shown = 0;
    let idle: ReturnType<typeof setTimeout>;

    const raw = () => {
      const { top, room } = measure(el);
      return Math.max(0, Math.min(1, -top / room)) * last;
    };

    const paint = () => {
      const a = Math.min(last, Math.floor(pos + 1e-4));
      const p = Math.max(0, pos - a);
      stage.current?.set(a, Math.min(last, a + 1), p < 0.0015 ? 0 : p);
      const t = Math.min(1, pos * 2.4);
      if (title.current) {
        title.current.style.opacity = String(1 - t);
        title.current.style.transform = calm ? "" : `translate3d(0, ${-t * 40}px, 0)`;
        title.current.style.visibility = t >= 1 ? "hidden" : "";
      }
      const i = Math.round(pos);
      if (i !== shown) setAt((shown = i));
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - prev) / 1000 || 0.016);
      prev = t;
      let goal = target + lean;
      // do not move on to a photo that has not arrived yet
      const next = goal > pos ? Math.ceil(goal) : Math.floor(goal);
      if (!stage.current?.ready(Math.max(0, Math.min(last, next)))) goal = Math.round(pos);
      // a critically damped spring: starts softly, ends softly, never overshoots
      const w = calm ? 16 : 4.6;
      const e = Math.exp(-w * dt);
      const off = pos - goal;
      const k = (speed + w * off) * dt;
      pos = goal + (off + k) * e;
      speed = (speed - w * k) * e;
      const done = Math.abs(goal - pos) < 0.0012 && Math.abs(speed) < 0.01;
      if (done) {
        pos = goal;
        speed = 0;
      }
      paint();
      raf = done && goal === target + lean ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const onScroll = () => {
      const r = raw();
      if (r - target > COMMIT) target = Math.min(last, Math.floor(r - COMMIT) + 1);
      else if (target - r > COMMIT) target = Math.max(0, Math.ceil(r + COMMIT) - 1);
      lean = calm ? 0 : Math.max(-COMMIT, Math.min(COMMIT, r - target)) * 0.35;
      clearTimeout(idle);
      idle = setTimeout(() => {
        lean = 0;
        wake();
      }, 150);
      wake();
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    onScroll();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, [last]);

  const jump = (i: number) => {
    const { top, room } = measure(root.current!);
    scroller.to(scrollY + top + (room * i) / last);
  };

  const p = items[at];
  return (
    <section ref={root} className="home-stage" style={{ height: `calc(${last * 75}svh + 100svh)` }} aria-label="کارهای منتخب">
      <div className="hero home-hero">
        <Link href={p.href} className="hero-media" tabIndex={-1} aria-hidden="true">
          <Stage ref={stage} items={items.map((i) => ({ photo: i.photo, alt: i.name }))} />
        </Link>
        <h1 ref={title} className="headline">
          {headline}
        </h1>
        <div className="caption">
          <div className="caption-main">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 0.8, 0.2, 1] }}
              >
                <Link href={p.href} className="caption-name tap">
                  <Word>{p.name}</Word>
                </Link>
                <p>{p.desc}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="price caption-price">{toman(p.price)}</p>
          <div className="steps" role="group" aria-label="کارهای منتخب">
            {items.map((it, i) => (
              <button
                key={it.id}
                className="tap"
                aria-label={it.name}
                aria-current={i === at ? "true" : undefined}
                onClick={() => jump(i)}
              >
                <Word>{fa(i + 1)}</Word>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
