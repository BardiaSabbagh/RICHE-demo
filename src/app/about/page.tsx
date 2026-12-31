import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { SITE } from "@/data/site";
import { photo } from "@/lib/catalog";

export const metadata: Metadata = { title: "درباره‌ی ما" };

/** متن نمونه است. */
export default function About() {
  return (
    <main id="main" className="about">
      <Photo photo={photo("men-pants/olive-wide-trousers")} alt="" sizes="100vw" depth={18} priority className="about-photo" />
      <div className="about-text">
        <h1>درباره‌ی ما</h1>
        <p className="lead">RICHÉ لباس، عطر و آرایشی می‌سازد. کم، اما دقیق.</p>
        <p>
          هر فصل چند تکه بیشتر نمی‌سازیم. پارچه را اول انتخاب می‌کنیم، بعد فرم را، و آخر از همه رنگ را. اگر چیزی به لباس اضافه
          نکند، از آن کم می‌کنیم.
        </p>
        <p>
          برای دیدن کارها از نزدیک یا هر سؤالی، با <bdi dir="ltr">{SITE.phone.show}</bdi> تماس بگیرید. نشانی: {SITE.address}.
        </p>
      </div>
    </main>
  );
}
