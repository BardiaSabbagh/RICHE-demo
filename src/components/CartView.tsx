"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SlimProduct } from "@/lib/catalog";
import { cart, useCart } from "@/lib/cart";
import { fa, toman } from "@/lib/format";
import { priceOf } from "@/lib/price";
import { Photo } from "./Photo";
import { Qty } from "./Qty";
import { KeepShopping } from "./Remember";
import { Word } from "./Word";

export function CartView({ products }: { products: Record<string, SlimProduct> }) {
  const lines = useCart().filter((l) => products[l.id]);
  const [ready, setReady] = useState(false);
  const [undo, setUndo] = useState<{ name: string; back: () => void } | null>(null);
  const [soon, setSoon] = useState(false);
  const undoBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (undo) undoBtn.current?.focus({ preventScroll: true });
  }, [undo]);

  const priced = lines.map((l) => {
    const p = products[l.id];
    return { ...l, p, each: priceOf(p.price, p.options, l.choice) };
  });
  const total = priced.reduce((n, l) => n + l.each * l.qty, 0);
  const count = priced.reduce((n, l) => n + l.qty, 0);

  if (!ready) return <div className="cart-wait" />;

  return (
    <>
      <div className="undo" role="status">
        {undo && (
          <>
            <span>{undo.name} از سبد برداشته شد.</span>
            <button
              ref={undoBtn}
              className="tap"
              onClick={() => {
                undo.back();
                setUndo(null);
              }}
            >
              <Word>برگرداندن</Word>
            </button>
          </>
        )}
      </div>

      {!priced.length ? (
        <div className="cart-empty">
          <p>سبد شما خالی است.</p>
          <KeepShopping className="tap big" />
        </div>
      ) : (
        <div className="cart">
          <ul className="cart-list">
            <AnimatePresence initial={false}>
              {priced.map((l) => (
                <motion.li key={l.id + l.choice} layout="position" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <Link href={l.p.href} className="cart-photo" tabIndex={-1} aria-hidden="true">
                    <Photo photo={l.p.photo} alt="" sizes="(max-width: 700px) 32vw, 180px" ratio="3/4" depth={0} />
                  </Link>
                  <div className="cart-info">
                    <Link href={l.p.href} className="tap cart-name">
                      <Word>{l.p.name}</Word>
                    </Link>
                    <p>
                      {l.p.title}، {l.p.options.label} {l.choice}
                    </p>
                    <Qty value={l.qty} onChange={(n) => cart.setQty(l.id, l.choice, n)} label={`تعداد ${l.p.name}`} />
                  </div>
                  <div className="cart-end">
                    <p className="price">{toman(l.each * l.qty)}</p>
                    <button
                      className="tap"
                      aria-label={`حذف ${l.p.name}`}
                      onClick={() => setUndo({ name: l.p.name, back: cart.remove(l.id, l.choice) })}
                    >
                      <Word>حذف</Word>
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <aside className="cart-sum" aria-label="جمع سبد">
            <dl>
              <div>
                <dt>تعداد</dt>
                <dd>{fa(count)}</dd>
              </div>
              <div className="cart-total">
                <dt>جمع</dt>
                <dd>{toman(total)}</dd>
              </div>
            </dl>
            <button className="solid" onClick={() => setSoon(true)}>
              <Word>پرداخت</Word>
            </button>
            <p className="soon" role="status">
              {soon ? "پرداخت هنوز فعال نشده است. سبد شما همین‌جا می‌ماند." : ""}
            </p>
            <KeepShopping />
          </aside>
        </div>
      )}
    </>
  );
}
