"use client";
import { useSyncExternalStore } from "react";

export type Line = { id: string; choice: string; qty: number };
type Notice = { key: number; text: string } | null;

const KEY = "riche:cart";
export const MAX_QTY = 10;
const EMPTY: Line[] = [];
let lines: Line[] = EMPTY;
let notice: Notice = null;
let loaded = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    lines = Array.isArray(v) ? v.filter((l) => l && typeof l.id === "string" && l.qty > 0) : EMPTY;
  } catch {
    lines = EMPTY;
  }
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  read();
  addEventListener("storage", (e) => {
    if (e.key === KEY) {
      read();
      emit();
    }
  });
}
function save(next: Line[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  emit();
}
const same = (a: Line, id: string, choice: string) => a.id === id && a.choice === choice;
const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, n));

export const cart = {
  add(id: string, choice: string, qty: number, name: string) {
    load();
    const hit = lines.find((l) => same(l, id, choice));
    save(
      hit
        ? lines.map((l) => (l === hit ? { ...l, qty: clamp(l.qty + qty) } : l))
        : [...lines, { id, choice, qty: clamp(qty) }],
    );
    notice = { key: Date.now(), text: `${name} به سبد اضافه شد.` };
    clearTimeout(timer);
    timer = setTimeout(cart.dismiss, 6000);
    emit();
  },
  setQty(id: string, choice: string, qty: number) {
    save(lines.map((l) => (same(l, id, choice) ? { ...l, qty: clamp(qty) } : l)));
  },
  /** حذف می‌کند و تابع برگرداندن را پس می‌دهد */
  remove(id: string, choice: string) {
    const before = lines;
    save(lines.filter((l) => !same(l, id, choice)));
    return () => save(before);
  },
  dismiss() {
    notice = null;
    emit();
  },
};

const subscribe = (f: () => void) => {
  load();
  subs.add(f);
  return () => void subs.delete(f);
};
export const useCart = () =>
  useSyncExternalStore(
    subscribe,
    () => (load(), lines),
    () => EMPTY,
  );
export const useNotice = () =>
  useSyncExternalStore(
    subscribe,
    () => notice,
    () => null,
  );
