"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BASE, trim } from "@/lib/base";
import { scroller } from "./SmoothScroll";
import { Word } from "./Word";

const LAST = "riche:last";
const RESUME = "riche:resume";
const yKey = (path: string) => `riche:y:${path}`;

/** آخرین بخشی که کاربر در آن بوده و جای اسکرولش را نگه می‌دارد */
export function Remember({ path }: { path: string }) {
  useEffect(() => {
    localStorage.setItem(LAST, path);
    if (sessionStorage.getItem(RESUME) === path) {
      const y = Number(sessionStorage.getItem(yKey(path))) || 0;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          scroller.to(y, true);
          sessionStorage.removeItem(RESUME);
        }),
      );
    }
    let t: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      t ??= setTimeout(() => {
        t = undefined;
        if (trim(location.pathname) === BASE + path) sessionStorage.setItem(yKey(path), String(Math.round(scrollY)));
      }, 200);
    };
    addEventListener("scroll", save, { passive: true });
    return () => {
      removeEventListener("scroll", save);
      clearTimeout(t);
    };
  }, [path]);
  return null;
}

/** ادامه‌ی خرید: برمی‌گردد به همان بخش و همان جایی که کاربر بود */
export function KeepShopping({ className = "tap" }: { className?: string }) {
  const [href, setHref] = useState("/");
  useEffect(() => setHref(localStorage.getItem(LAST) ?? "/"), []);
  return (
    <Link href={href} className={className} onClick={() => href !== "/" && sessionStorage.setItem(RESUME, href)}>
      <Word>ادامه‌ی خرید</Word>
    </Link>
  );
}
