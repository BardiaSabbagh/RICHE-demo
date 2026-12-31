export type Options = { label: string; choices: string[]; factor?: number[] };

/** قیمت هر گزینه (مثلاً حجم ۱۰۰ میل)، گرد شده به ده هزار تومان */
export const priceOf = (base: number, options: Options, choice: string) =>
  Math.round((base * (options.factor?.[options.choices.indexOf(choice)] ?? 1)) / 10000) * 10000;
