/** چیزهایی که صفحه‌ی لودینگ منتظرشان می‌ماند: فونت، عکس‌های اول و شیدر */
type Item = { done: boolean; critical: boolean };
const items: Item[] = [];
const subs = new Set<() => void>();

export const boot = {
  add(p: Promise<unknown>, critical = false) {
    const it: Item = { done: false, critical };
    items.push(it);
    const end = () => {
      it.done = true;
      subs.forEach((f) => f());
    };
    p.then(end, end);
  },
  get progress() {
    return items.length ? items.filter((i) => i.done).length / items.length : 0;
  },
  get criticalReady() {
    return items.every((i) => i.done || !i.critical);
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
