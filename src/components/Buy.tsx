"use client";
import { useRef, useState } from "react";
import { cart } from "@/lib/cart";
import { priceOf, type Options } from "@/lib/price";
import { toman } from "@/lib/format";
import { Qty } from "./Qty";
import { Word } from "./Word";

export function Buy({ id, name, price, options }: { id: string; name: string; price: number; options: Options }) {
  const single = options.choices.length === 1;
  // perfume starts on the smaller bottle, clothes must be chosen
  const [choice, setChoice] = useState(single || options.factor ? options.choices[0] : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(false);
  const group = useRef<HTMLFieldSetElement>(null);

  return (
    <form
      className="buy"
      onSubmit={(e) => {
        e.preventDefault();
        if (!choice) {
          setError(true);
          group.current?.querySelector("input")?.focus();
          return;
        }
        cart.add(id, choice, qty, name);
      }}
    >
      <p className="buy-price">{toman(priceOf(price, options, choice))}</p>

      {single ? (
        <p className="buy-single">
          {options.label}: <b>{options.choices[0]}</b>
        </p>
      ) : (
        <fieldset ref={group} className="sizes" aria-describedby={error ? "size-error" : undefined}>
          <legend>{options.label}</legend>
          <div>
            {options.choices.map((c) => (
              <label key={c} className="tap" data-on={choice === c ? "" : undefined}>
                <input
                  type="radio"
                  name="choice"
                  value={c}
                  checked={choice === c}
                  onChange={() => {
                    setChoice(c);
                    setError(false);
                  }}
                />
                <Word>{c}</Word>
              </label>
            ))}
          </div>
          <p id="size-error" className="error" role="alert">
            {error ? `اول ${options.label} را انتخاب کنید.` : ""}
          </p>
        </fieldset>
      )}

      <div className="buy-row">
        <span>تعداد</span>
        <Qty value={qty} onChange={setQty} label="تعداد" />
      </div>

      <button type="submit" className="solid">
        <Word>افزودن به سبد</Word>
      </button>
    </form>
  );
}
