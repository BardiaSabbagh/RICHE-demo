"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { PhotoData } from "@/lib/catalog";
import { boot } from "@/lib/boot";
import { Cloth } from "@/lib/cloth";
import { srcSet } from "./Photo";

export type StageHandle = {
  /** a = عکس فعلی، b = عکس بعدی، p = از ۰ تا ۱ */
  set(a: number, b: number, p: number, dir?: number): void;
  /** عکس شماره‌ی i آماده‌ی نمایش است؟ */
  ready(i: number): boolean;
};

const loaded = async (img: HTMLImageElement) => {
  if (!img.complete)
    await new Promise<void>((r) => {
      img.addEventListener("load", () => r(), { once: true });
      img.addEventListener("error", () => r(), { once: true });
    });
  await img.decode().catch(() => {});
};

/** عکس‌های تمام‌صفحه روی هم. اگر WebGL نباشد یا کاربر حرکت کم بخواهد، ساده محو می‌شوند. */
export function Stage({ items, ref }: { items: { photo: PhotoData; alt: string }[]; ref: Ref<StageHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const cloth = useRef<Cloth | null>(null);
  const isReady = useRef<boolean[]>([]);
  const now = useRef<[number, number, number, number]>([0, 0, 0, 1]);

  const apply = () => {
    const [a, b, p, dir] = now.current;
    const c = cloth.current;
    const usable = c && !c.dead && c.has(a) && (p === 0 || c.has(b));
    if (usable) c.set(a, b, p, dir);
    // the shader is on screen only during a change, so a resting photo is always the sharp original
    if (usable && p > 0) canvas.current!.dataset.on = "";
    else delete canvas.current?.dataset.on;
    imgs.current.forEach((el, i) => {
      if (!el) return;
      const on = i === a ? 1 : i === b ? p : 0;
      el.style.opacity = String(on);
      el.style.zIndex = i === b && p > 0 ? "1" : "0";
    });
  };

  useImperativeHandle(ref, () => ({
    set(a, b, p, dir = 1) {
      now.current = [a, b, p, dir];
      apply();
    },
    ready: (i) => !!isReady.current[i],
  }));

  useEffect(() => {
    let alive = true;
    const el = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ro: ResizeObserver | undefined;

    const shader = (async () => {
      if (calm) return;
      try {
        const c = new Cloth(el);
        await c.ready();
        if (!alive) return c.destroy();
        cloth.current = c;
        ro = new ResizeObserver(() => c.resize());
        ro.observe(el);
      } catch (e) {
        console.warn("Shader is off, using a simple fade.", e);
      }
    })();
    boot.add(shader, true);

    const texture = (i: number) => {
      const img = imgs.current[i];
      if (alive && img?.naturalWidth && cloth.current) cloth.current.load(i, img, items[i].photo.focus);
    };
    items.forEach((_, i) => {
      const job = (async () => {
        const img = imgs.current[i];
        if (!img) return;
        await loaded(img);
        await shader;
        if (!alive) return;
        texture(i);
        isReady.current[i] = true;
        if (i === now.current[0]) {
          apply();
          cloth.current?.resize();
          cloth.current?.flush();
        }
        // a bigger file may arrive later, after the window grows
        img.addEventListener("load", () => texture(i));
      })();
      boot.add(job, i === 0);
    });

    return () => {
      alive = false;
      ro?.disconnect();
      cloth.current?.destroy();
      cloth.current = null;
      isReady.current = [];
      delete el.dataset.on;
    };
    // items never change during the life of a page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="stage">
      {items.map((it, i) => (
        <img
          key={it.photo.src}
          ref={(el) => void (imgs.current[i] = el)}
          src={`${it.photo.src}-${it.photo.w[0]}.webp`}
          srcSet={srcSet(it.photo)}
          sizes="(max-aspect-ratio: 1/1) 150vh, 100vw"
          alt={it.alt}
          fetchPriority={i === 0 ? "high" : "low"}
          style={{ objectPosition: `${it.photo.focus[0]}% ${it.photo.focus[1]}%`, opacity: i === 0 ? 1 : 0 }}
        />
      ))}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
