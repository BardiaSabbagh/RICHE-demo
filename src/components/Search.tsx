"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { NavSection, SlimProduct } from "@/lib/catalog";
import { BASE } from "@/lib/base";
import { fa, normalize, toman } from "@/lib/format";
import { Photo } from "./Photo";
import { Sheet } from "./Sheet";
import { Word } from "./Word";

type Entry = { p: SlimProduct; name: string; all: string };
let cache: Promise<Entry[]> | null = null;
export const loadCatalog = () =>
  (cache ??= fetch(`${BASE}/catalog.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((list: SlimProduct[]) =>
      list.map((p) => ({ p, name: normalize(p.name), all: normalize(`${p.name} ${p.title} ${p.words}`) })),
    )
    .catch((e) => {
      cache = null;
      throw e;
    }));

export function Search({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavSection[] }) {
  const [q, setQ] = useState("");
  const [data, setData] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const fetchAll = () => {
    setFailed(false);
    loadCatalog().then(setData, () => setFailed(true));
  };
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    input.current?.select();
    if (!data) fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const results = useMemo(() => {
    const words = normalize(q).split(" ").filter(Boolean);
    if (!words.length || !data) return null;
    return data
      .filter((e) => words.every((w) => e.all.includes(w)))
      .sort((a, b) => Number(words.every((w) => b.name.includes(w))) - Number(words.every((w) => a.name.includes(w))))
      .map((e) => e.p);
  }, [q, data]);

  return (
    <Sheet open={open} onClose={onClose} label="جست‌وجو" className="search">
      <div className="search-top">
        <input
          ref={input}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="دنبال چه هستید؟"
          aria-label="جست‌وجو در محصول‌ها"
          autoComplete="off"
          enterKeyHint="search"
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        <button className="tap" onClick={onClose}>
          <Word>بستن</Word>
        </button>
      </div>

      <p className="search-count" role="status">
        {failed ? (
          <>
            فهرست محصول‌ها باز نشد.{" "}
            <button className="tap" onClick={fetchAll}>
              <Word>دوباره امتحان کنید</Word>
            </button>
          </>
        ) : results ? (
          results.length ? (
            `${fa(results.length)} محصول`
          ) : (
            `برای «${q.trim()}» چیزی پیدا نشد. یکی از دسته‌ها را ببینید.`
          )
        ) : q.trim() ? (
          "در حال گشتن…"
        ) : (
          ""
        )}
      </p>

      {results?.length ? (
        <ul className="search-grid">
          {results.slice(0, 40).map((p) => (
            <li key={p.id}>
              <Link href={p.href} className="card" onClick={onClose}>
                <Photo photo={p.photo} alt="" sizes="(max-width: 700px) 45vw, 18vw" ratio="3/4" depth={0} />
                <span className="card-text">
                  <Word>{p.name}</Word>
                  <span className="price">{toman(p.price)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="search-sections">
          {nav.map((s) => (
            <ul key={s.slug} aria-label={s.label}>
              <li>
                <Link href={s.href} className="tap big" onClick={onClose}>
                  <Word>{s.label}</Word>
                </Link>
              </li>
              {s.options.slice(0, -1).map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className="tap" onClick={onClose}>
                    <Word>{o.label}</Word>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      )}
    </Sheet>
  );
}
