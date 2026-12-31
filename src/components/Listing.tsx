import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { Grid } from "./Grid";
import { Remember } from "./Remember";
import { Rotator } from "./Rotator";
import { Word } from "./Word";

/** قالب مشترک صفحه‌ی بخش‌ها و دسته‌ها */
export function Listing({
  title,
  path,
  wide,
  items,
  links,
}: {
  title: string;
  path: string;
  wide: Product[];
  items: Product[];
  links: { label: string; href: string }[];
}) {
  return (
    <main id="main">
      <Remember path={path} />
      <Rotator items={wide} label={title} />
      <div className="listing-head">
        <h1>{title}</h1>
        <nav aria-label="دسته‌ها">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="tap" aria-current={l.href === path ? "page" : undefined}>
                  <Word>{l.label}</Word>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <Grid items={items} />
    </main>
  );
}
