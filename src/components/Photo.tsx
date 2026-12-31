"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { useCalm } from "@/lib/calm";
import type { PhotoData } from "@/lib/catalog";

/** bump when the files in public/img are made again, so browsers drop their old copies */
const V = "?v=2";
export const srcSet = (p: PhotoData) => p.w.map((w) => `${p.src}-${w}.webp${V} ${w}w`).join(", ");
export const srcMid = (p: PhotoData) => `${p.src}-${p.w[Math.min(1, p.w.length - 1)]}.webp${V}`;

type Props = {
  photo: PhotoData;
  alt: string;
  sizes: string;
  /** نسبت قاب، مثلاً "3/4". بدون آن، خود کلاس قاب اندازه را تعیین می‌کند */
  ratio?: string;
  /** شدت پارالاکس به درصد قد قاب. صفر یعنی بدون حرکت */
  depth?: number;
  priority?: boolean;
  className?: string;
};

/** عکس داخل قاب: پارالاکس داخل قاب و زوم خیلی کم با هاور */
export function Photo({ photo, alt, sizes, ratio, depth = 8, priority, className = "" }: Props) {
  const frame = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const still = useCalm();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  // the photo is taller than its frame, and never moves further than that spare part
  const far = still ? 0 : depth / 2 / (1.01 + depth / 100);
  const y = useTransform(scrollYProgress, [0, 1], [`${-far}%`, `${far}%`]);

  useEffect(() => {
    const el = img.current!;
    const on = () => el.setAttribute("data-on", "");
    if (el.complete) on();
    else {
      el.addEventListener("load", on, { once: true });
      el.addEventListener("error", on, { once: true });
    }
  }, []);

  return (
    <span ref={frame} className={`frame ${className}`} style={{ aspectRatio: ratio, backgroundColor: photo.c }}>
      <span className="zoom">
        <motion.span className="pan" style={{ y, inset: `${-depth / 2 - 0.5}% 0` }}>
          <img
            ref={img}
            src={srcMid(photo)}
            srcSet={srcSet(photo)}
            sizes={sizes}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            style={{ objectPosition: `${photo.focus[0]}% ${photo.focus[1]}%` }}
          />
        </motion.span>
      </span>
    </span>
  );
}
