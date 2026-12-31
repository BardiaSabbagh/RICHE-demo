"use client";
import { animate, AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/catalog";
import { useCalm } from "@/lib/calm";
import { fa, toman } from "@/lib/format";
import { Stage, type StageHandle } from "./Stage";
import { Word } from "./Word";

const STAY = 6000;

/** بالای هر بخش: سه محصول تازه که با شیدر پارچه جای هم را می‌گیرند */
export function Rotator({ items, label }: { items: Product[]; label: string }) {
  const stage = useRef<StageHandle>(null);
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const from = useRef(0);
  const wanted = useRef<number | null>(null);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const still = useCalm();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => (still ? 0 : v * 0.24));

  const go = useCallback(
    (to: number, dir = 1) => {
      if (run.current) {
        wanted.current = to;
        return;
      }
      const a = from.current;
      if (to === a) return;
      if (!stage.current?.ready(to)) {
        // the photo is still on its way, try again in a moment
        setTimeout(() => go(to, dir), 300);
        return;
      }
      setAt(to);
      run.current = animate(0, 1, {
        duration: still ? 0.4 : 1.7,
        ease: [0.55, 0, 0.2, 1],
        onUpdate: (p) => stage.current?.set(a, to, p, dir),
        onComplete: () => {
          from.current = to;
          stage.current?.set(to, to, 0);
          run.current = null;
          const next = wanted.current;
          wanted.current = null;
          if (next !== null && next !== to) go(next, dir);
        },
      });
    },
    [still],
  );

  useEffect(() => () => run.current?.stop(), []);

  // it waits while the mouse or keyboard focus is on it
  const auto = !hold && !still;
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => {
      if (!document.hidden && document.documentElement.classList.contains("seen") && scrollY.get() < innerHeight * 0.8)
        go((from.current + 1) % items.length);
    }, STAY);
    return () => clearInterval(t);
  }, [auto, at, go, items.length, scrollY]);

  const p = items[at];
  return (
    <section
      className="hero"
      aria-label={`تازه‌های ${label}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHold(true)}
      onBlur={() => setHold(false)}
    >
      <Link href={p.href} className="hero-media" tabIndex={-1} aria-hidden="true">
        <motion.div className="hero-move" style={{ y }}>
          <Stage ref={stage} items={items.map((i) => ({ photo: i.photo, alt: i.name }))} />
        </motion.div>
      </Link>

      <div className="caption">
        <div className="caption-main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.38, ease: [0.22, 0.8, 0.2, 1] }}
            >
              <Link href={p.href} className="caption-name tap">
                <Word>{p.name}</Word>
              </Link>
              <p>{p.desc}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="price caption-price">{toman(p.price)}</p>
        <div className="steps" role="group" aria-label="محصول‌های تازه">
          {items.map((it, i) => (
            <button
              key={it.id}
              className="tap"
              aria-label={it.name}
              aria-current={i === at ? "true" : undefined}
              onClick={() => go(i, i < at ? -1 : 1)}
            >
              <Word>{fa(i + 1)}</Word>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
