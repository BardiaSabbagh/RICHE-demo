import Link from "next/link";
import { Card } from "@/components/Grid";
import { HomeStage } from "@/components/HomeStage";
import { Photo } from "@/components/Photo";
import { Word } from "@/components/Word";
import { SITE } from "@/data/site";
import { get } from "@/lib/catalog";

const STAGE = [
  "women-suits/ivory-jacket",
  "men-suits/olive-lounge-suit",
  "women-hats/red-wide-brim-hat",
  "perfume-women/golden-hour",
  "beauty-lips/matte-cherry",
];
const WORKS: [id: string, ratio: string, depth: number][] = [
  ["men-suits/brown-double-breasted-suit", "4/5", 10],
  ["women-hats/black-fedora", "3/4", 16],
  ["women-suits/plaid-suit", "3/4", 16],
  ["men-suits/rust-suit", "4/5", 10],
  ["women-accessories/sunglasses-and-gold-rings", "4/5", 10],
  ["perfume-women/crystal-noir", "3/4", 16],
];
const DOORS: [label: string, href: string, id: string][] = [
  ["مردانه", "/men", "men-suits/navy-suit"],
  ["زنانه", "/women", "women-suits/cream-suit"],
  ["عطر", "/perfume", "perfume-men/onyx"],
  ["آرایشی", "/beauty", "beauty-lips/velvet-wine"],
];

export default function Home() {
  return (
    <main id="main">
      <HomeStage items={STAGE.map(get)} headline={SITE.headline} />

      <section className="works" aria-label="انتخاب‌های دیگر">
        {WORKS.map(([id, ratio, depth]) => (
          <Card key={id} p={get(id)} ratio={ratio} depth={depth} sizes="(max-width: 700px) 92vw, 50vw" />
        ))}
      </section>

      <nav className="doors" aria-label="بخش‌ها">
        {DOORS.map(([label, href, id]) => (
          <Link key={href} href={href} className="door">
            <Photo photo={get(id).photo} alt="" sizes="(max-width: 700px) 50vw, 25vw" depth={12} />
            <Word>{label}</Word>
          </Link>
        ))}
      </nav>
    </main>
  );
}
