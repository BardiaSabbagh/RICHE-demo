import images from "@/data/images.json";
import { FOCUS } from "@/data/focus";
import { BASE } from "@/lib/base";
import { CATEGORIES, type CategoryRaw, type Row } from "@/data/products";

export type PhotoData = {
  /** آدرس بدون اندازه: /img/men-suits/navy-suit */
  src: string;
  /** عرض‌های موجود */
  w: number[];
  /** نسبت عرض به ارتفاع */
  r: number;
  /** رنگ میانگین، قبل از باز شدن عکس */
  c: string;
  focus: [number, number];
};

export type Product = {
  id: string;
  href: string;
  slug: string;
  name: string;
  /** تومان */
  price: number;
  desc: string;
  material: string;
  isNew: boolean;
  photo: PhotoData;
};

export type Category = Omit<CategoryRaw, "wide" | "items"> & {
  key: string;
  href: string;
  wide: Product[];
  items: Product[];
};

export type SectionSlug = CategoryRaw["section"];

const IMG = images as unknown as Record<string, { r: number; w: number[]; c: string }>;

export function photo(id: string): PhotoData {
  const m = IMG[id];
  if (!m) throw new Error(`No photo for product "${id}". Run photo-sources/tools/prepare.py`);
  return { src: `${BASE}/img/${id}`, w: m.w, r: m.r, c: m.c, focus: FOCUS[id] ?? [50, m.r > 1 ? 30 : 40] };
}

const build = (c: CategoryRaw): Category => {
  const key = `${c.section}-${c.slug}`;
  const href = `/${c.section}/${c.slug}`;
  const make = (isNew: boolean) => ([slug, name, price, desc, material]: Row): Product => ({
    id: `${key}/${slug}`,
    href: `${href}/${slug}`,
    slug,
    name,
    price: price * 1000,
    desc,
    material: material ?? c.material,
    isNew,
    photo: photo(`${key}/${slug}`),
  });
  return { ...c, key, href, wide: c.wide.map(make(true)), items: c.items.map(make(false)) };
};

export const categories: Category[] = CATEGORIES.map(build);

const byId = new Map<string, { product: Product; category: Category }>();
for (const category of categories)
  for (const product of [...category.wide, ...category.items]) byId.set(product.id, { product, category });

export const find = (id: string) => byId.get(id);
export const get = (id: string) => {
  const hit = byId.get(id);
  if (!hit) throw new Error(`Unknown product "${id}"`);
  return hit.product;
};
export const allProducts = () => [...byId.values()];
export const category = (section: string, slug: string) =>
  categories.find((c) => c.section === section && c.slug === slug);

/** صفحه‌ی اصلی هر بخش: سه محصول تمام‌صفحه و هشت محصول منتخب از همه‌ی دسته‌ها */
const SECTION_RAW: { slug: SectionSlug; label: string; title: string; wide: string[]; items: string[] }[] = [
  {
    slug: "men",
    label: "مردانه",
    title: "مردانه",
    wide: ["men-suits/olive-lounge-suit", "men-accessories/chronograph-set", "men-hats/grey-cable-beanie"],
    items: [
      "men-suits/brown-double-breasted-suit",
      "men-shirts/navy-striped-shirt",
      "men-t-shirts/green-back-print-tee",
      "men-pants/pinstripe-trousers",
      "men-accessories/watch-and-cufflinks",
      "men-hats/checked-cap",
      "men-suits/rust-suit",
    ],
  },
  {
    slug: "women",
    label: "زنانه",
    title: "زنانه",
    wide: ["women-suits/ivory-jacket", "women-hats/red-wide-brim-hat", "women-accessories/serpent-jewelry"],
    items: [
      "women-suits/red-suit",
      "women-shirts/dark-green-satin-blouse",
      "women-pants/charcoal-trousers",
      "women-accessories/brown-shoulder-bag",
      "women-hats/black-fedora",
      "women-t-shirts/cream-vintage-tee",
      "women-suits/plaid-suit",
    ],
  },
  {
    slug: "perfume",
    label: "عطر",
    title: "عطر",
    wide: ["perfume-women/golden-hour", "perfume-men/noir-gold", "perfume-women/blossom-crystal"],
    items: [
      "perfume-men/leather-night",
      "perfume-women/crystal-noir",
      "perfume-men/deep-blue",
      "perfume-women/night-rose",
      "perfume-women/velvet-gold",
      "perfume-men/onyx",
      "perfume-women/sunlit-glass",
    ],
  },
  {
    slug: "beauty",
    label: "آرایشی",
    title: "آرایشی",
    wide: ["beauty-lips/matte-cherry", "beauty-face/blush-and-brush", "beauty-lips/satin-red"],
    items: [
      "beauty-lips/deep-plum",
      "beauty-face/rose-blush",
      "beauty-lips/classic-red",
      "beauty-face/loose-powder",
      "beauty-lips/velvet-wine",
      "beauty-face/golden-powder",
      "beauty-lips/copper-line",
    ],
  },
];

export const sections = SECTION_RAW.map((s) => ({
  slug: s.slug,
  label: s.label,
  title: s.title,
  href: `/${s.slug}`,
  wide: s.wide.map(get),
  items: s.items.map(get),
  categories: categories.filter((c) => c.section === s.slug),
}));

export const section = (slug: string) => sections.find((s) => s.slug === slug);

/** فقط چیزهایی که منو لازم دارد */
export type NavSection = { slug: string; label: string; href: string; options: { label: string; href: string }[] };
export const nav: NavSection[] = sections.map((s) => ({
  slug: s.slug,
  label: s.label,
  href: s.href,
  options: [
    ...s.categories.map((c) => ({ label: c.label, href: c.href })),
    { label: "همه", href: s.href },
  ],
}));

/** نسخه‌ی سبک برای جست‌وجو و سبد خرید */
export type SlimProduct = Pick<Product, "id" | "href" | "name" | "price" | "photo"> & {
  title: string;
  words: string;
  options: CategoryRaw["options"];
};
export const slim = (): SlimProduct[] =>
  allProducts().map(({ product: p, category: c }) => ({
    id: p.id,
    href: p.href,
    name: p.name,
    price: p.price,
    photo: p.photo,
    title: c.title,
    words: `${p.desc} ${p.slug}`,
    options: c.options,
  }));
