const nf = new Intl.NumberFormat("fa-IR");
export const fa = (n: number) => nf.format(n);
export const toman = (n: number) => `${nf.format(n)} تومان`;

/** یکدست کردن متن فارسی برای جست‌وجو */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا")
    .replace(/ۀ|هٔ/g, "ه")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\u200f\u00a0\-_،.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
