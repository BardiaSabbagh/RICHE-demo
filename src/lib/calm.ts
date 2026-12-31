"use client";
import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (fn: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

/** کاربر در تنظیمات سیستمش «حرکت کمتر» خواسته است؟ (خروجی سرور و مرورگر در شروع یکی می‌ماند) */
export const useCalm = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false,
  );
