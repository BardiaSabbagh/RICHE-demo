import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { toman } from "@/lib/format";
import { Photo } from "./Photo";
import { Word } from "./Word";

export function Card({
  p,
  sizes,
  ratio,
  depth,
  className = "",
}: {
  p: Product;
  sizes: string;
  ratio?: string;
  depth?: number;
  className?: string;
}) {
  return (
    <Link href={p.href} className={`card ${className}`}>
      <Photo photo={p.photo} alt="" sizes={sizes} ratio={ratio} depth={depth} />
      <span className="card-text">
        <Word>{p.name}</Word>
        <span className="price">{toman(p.price)}</span>
      </span>
    </Link>
  );
}

/** زیر عکس تمام‌صفحه: سه‌تا، بعد چهارتا (با خود عکس تمام‌صفحه می‌شود یک، سه، چهار) */
export function Grid({ items }: { items: Product[] }) {
  return (
    <ul className="grid">
      {items.slice(0, 7).map((p, i) => (
        <li key={p.id} className={i < 3 ? "g-3" : "g-4"}>
          <Card p={p} sizes={`(max-width: 700px) ${i ? 60 : 110}vw, ${i < 3 ? 40 : 30}vw`} ratio="3/4" />
        </li>
      ))}
    </ul>
  );
}
