"use client";
import { animate, AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { trim } from "@/lib/base";
import type { NavSection } from "@/lib/catalog";
import { cart, useCart, useNotice } from "@/lib/cart";
import { fa } from "@/lib/format";
import { Crest, Wordmark } from "./Logo";
import { loadCatalog, Search } from "./Search";
import { Sheet } from "./Sheet";
import { Word } from "./Word";

/** چند لحظه صبر بعد از بیرون رفتن موس از نوار */
const CLOSE_AFTER = 750;
const EASE = [0.22, 0.8, 0.2, 1] as const;

export function Header({ nav }: { nav: NavSection[] }) {
  const path = trim(usePathname());
  const [menu, setMenu] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"search" | "menu" | null>(null);
  const origin = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const byKey = useRef(false);
  const count = useCart().reduce((n, l) => n + l.qty, 0);

  const show = (slug: string, el: HTMLElement) => {
    clearTimeout(timer.current);
    const r = el.getBoundingClientRect();
    origin.current = r.left + r.width / 2;
    setMenu(slug);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setMenu(null);
  };
  const mouse = (e: PointerEvent) => e.pointerType === "mouse";

  useEffect(() => {
    hide();
    setSheet(null);
  }, [path]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      document.querySelector<HTMLElement>(`[data-open-for="${menu}"]`)?.focus();
      hide();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);

  const current = nav.find((s) => s.slug === menu);
  const isIn = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <>
      <header
        className="bar"
        data-menu={menu ? "" : undefined}
        onPointerEnter={(e) => mouse(e) && clearTimeout(timer.current)}
        onPointerLeave={(e) => {
          if (!mouse(e)) return;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setMenu(null), CLOSE_AFTER);
        }}
        onBlur={(e) => {
          if (byKey.current && !e.currentTarget.contains(e.relatedTarget as Node)) hide();
        }}
      >
        <div className="bar-row">
          <Link href="/" className="brand" aria-label="RICHÉ، صفحه‌ی خانه">
            <span data-crest>
              <Crest />
            </span>
            <Wordmark />
          </Link>

          <nav className="bar-nav" aria-label="بخش‌ها">
            <ul>
              <li>
                <Link href="/" className="tap" aria-current={path === "/" ? "page" : undefined}>
                  <Word>خانه</Word>
                </Link>
              </li>
              {nav.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={s.href}
                    className="tap"
                    aria-current={isIn(s.href) ? "page" : undefined}
                    data-on={menu === s.slug ? "" : undefined}
                    onPointerEnter={(e) => {
                      if (!mouse(e)) return;
                      byKey.current = false;
                      show(s.slug, e.currentTarget);
                    }}
                    onClick={hide}
                  >
                    <Word>{s.label}</Word>
                  </Link>
                  <button
                    className="open-key"
                    data-open-for={s.slug}
                    aria-expanded={menu === s.slug}
                    aria-controls="mega"
                    onClick={(e) => {
                      byKey.current = true;
                      if (menu === s.slug) hide();
                      else show(s.slug, e.currentTarget.parentElement!);
                    }}
                  >
                    گزینه‌های {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="bar-tools">
            <button
              className="tap"
              onClick={() => {
                hide();
                setSheet("search");
              }}
              onPointerEnter={() => void loadCatalog().catch(() => {})}
            >
              <Word>جست‌وجو</Word>
            </button>
            <Link href="/cart" className="tap" aria-current={path === "/cart" ? "page" : undefined} onClick={hide}>
              <Word>سبد</Word>
              <span className="count" data-some={count ? "" : undefined}>
                {count ? fa(count) : ""}
                {count ? <span className="sr"> محصول</span> : null}
              </span>
            </Link>
            <button className="tap only-small" onClick={() => setSheet("menu")}>
              <Word>منو</Word>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {current && (
            <motion.div
              id="mega"
              className="mega"
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.4, ease: [0.6, 0, 0.3, 1] } }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <Options key={current.slug} section={current} origin={origin.current} focus={byKey.current} path={path} onPick={hide} />
            </motion.div>
          )}
        </AnimatePresence>
        <Notice />
      </header>

      <AnimatePresence>
        {current && (
          <motion.div
            className="veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />
        )}
      </AnimatePresence>

      <Search open={sheet === "search"} onClose={() => setSheet(null)} nav={nav} />
      <Sheet open={sheet === "menu"} onClose={() => setSheet(null)} label="منو" className="small-menu">
        <div className="small-top">
          <button className="tap" onClick={() => setSheet(null)}>
            <Word>بستن</Word>
          </button>
        </div>
        <nav aria-label="منوی موبایل">
          <Link href="/" className="tap big" onClick={() => setSheet(null)}>
            <Word>خانه</Word>
          </Link>
          {nav.map((s) => (
            <details key={s.slug} name="small-menu" open={isIn(s.href) || undefined}>
              <summary className="tap big">
                <Word>{s.label}</Word>
              </summary>
              <ul>
                {s.options.map((o) => (
                  <li key={o.label}>
                    <Link href={o.href} className="tap" onClick={() => setSheet(null)}>
                      <Word>{o.label}</Word>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </Sheet>
    </>
  );
}

/** گزینه‌ها یکی‌یکی می‌آیند و از نزدیک‌ترین گزینه به بخشی که موس روی آن است شروع می‌شوند */
function Options({
  section,
  origin,
  focus,
  path,
  onPick,
}: {
  section: NavSection;
  origin: number;
  focus: boolean;
  path: string;
  onPick: () => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...list.current!.children].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, gap: r.left + r.width / 2 - origin };
    });
    items.sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap));
    const runs = items.map(({ el, gap }, i) =>
      calm
        ? animate(el, { opacity: [0, 1] }, { duration: 0.2 })
        : animate(
            el,
            { opacity: [0, 1], x: [Math.max(-70, Math.min(70, -gap * 0.22)), 0], y: [-16, 0] },
            { duration: 0.6, delay: 0.08 + i * 0.07, ease: EASE },
          ),
    );
    if (focus) list.current!.querySelector("a")?.focus();
    return () => runs.forEach((r) => r.stop());
  }, [origin, focus]);

  return (
    <ul ref={list} className="mega-list" aria-label={section.label}>
      {section.options.map((o) => (
        <li key={o.label} style={{ opacity: 0 }}>
          <Link href={o.href} className="tap" aria-current={path === o.href ? "page" : undefined} onClick={onPick}>
            <Word>{o.label}</Word>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Notice() {
  const n = useNotice();
  return (
    <div className="notice-area" role="status">
      <AnimatePresence>
        {n && (
          <motion.div
            key={n.key}
            className="notice"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <span>{n.text}</span>
            <Link href="/cart" className="tap" onClick={cart.dismiss}>
              <Word>دیدن سبد</Word>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
