import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing } from "@/components/Listing";
import { categories, category, section } from "@/lib/catalog";

type Props = { params: Promise<{ section: string; category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ section: c.section, category: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  return { title: category(p.section, p.category)?.title };
}

export default async function CategoryPage({ params }: Props) {
  const p = await params;
  const c = category(p.section, p.category);
  const s = section(p.section);
  if (!c || !s) notFound();
  return (
    <Listing
      title={c.title}
      path={c.href}
      wide={c.wide}
      items={c.items}
      links={[...s.categories.map((x) => ({ label: x.label, href: x.href })), { label: "همه", href: s.href }]}
    />
  );
}
