import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Buy } from "@/components/Buy";
import { Photo } from "@/components/Photo";
import { Word } from "@/components/Word";
import { allProducts, find, section } from "@/lib/catalog";

type P = { section: string; category: string; slug: string };
type Props = { params: Promise<P> };

const lookup = (p: P) => find(`${p.section}-${p.category}/${p.slug}`);

export const dynamicParams = false;
export const generateStaticParams = () =>
  allProducts().map(({ product, category }) => ({
    section: category.section,
    category: category.slug,
    slug: product.slug,
  }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hit = lookup(await params);
  return { title: hit?.product.name, description: hit?.product.desc };
}

export default async function ProductPage({ params }: Props) {
  const hit = lookup(await params);
  if (!hit) notFound();
  const { product: p, category: c } = hit;
  const s = section(c.section)!;
  const isWide = p.photo.r > 1;
  return (
    <main id="main" className="product" data-wide={isWide ? "" : undefined}>
      <div className="product-photo" style={{ "--r": Math.min(p.photo.r, 0.8) } as CSSProperties}>
        <Photo
          photo={p.photo}
          alt={p.name}
          sizes={isWide ? "(max-width: 900px) 160vw, 100vw" : "(max-width: 700px) 100vw, 78vh"}
          depth={0}
          priority
        />
      </div>
      <div className="product-info">
        <nav aria-label="مسیر">
          <ul className="path">
            <li>
              <Link href={s.href} className="tap">
                <Word>{s.label}</Word>
              </Link>
            </li>
            <li>
              <Link href={c.href} className="tap">
                <Word>{c.label}</Word>
              </Link>
            </li>
          </ul>
        </nav>
        <h1>{p.name}</h1>
        <p className="lead">{p.desc}</p>
        <Buy id={p.id} name={p.name} price={p.price} options={c.options} />
        <dl className="facts">
          <div>
            <dt>{c.section === "beauty" || c.section === "perfume" ? "ترکیب" : "جنس"}</dt>
            <dd>{p.material}</dd>
          </div>
          <div>
            <dt>کیفیت</dt>
            <dd>{c.quality}</dd>
          </div>
        </dl>
        <details className="care">
          <summary className="tap">
            <Word>{c.section === "beauty" || c.section === "perfume" ? "روش نگهداری" : "نگهداری و شست‌وشو"}</Word>
          </summary>
          <p>{c.care}</p>
        </details>
      </div>
    </main>
  );
}
