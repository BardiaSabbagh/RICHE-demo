"use client";
import { MAX_QTY } from "@/lib/cart";
import { fa } from "@/lib/format";
import { Word } from "./Word";

export function Qty({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" className="tap" aria-label="یکی کمتر" aria-disabled={value <= 1} onClick={() => value > 1 && onChange(value - 1)}>
        <Word>−</Word>
      </button>
      <output aria-live="polite">{fa(value)}</output>
      <button
        type="button"
        className="tap"
        aria-label="یکی بیشتر"
        aria-disabled={value >= MAX_QTY}
        onClick={() => value < MAX_QTY && onChange(value + 1)}
      >
        <Word>+</Word>
      </button>
    </div>
  );
}
