import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing } from "@/components/Listing";
import { section, sections } from "@/lib/catalog";

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sections.map((s) => ({ section: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: section((await params).section)?.title };
}

export default async function SectionPage({ params }: Props) {
  const s = section((await params).section);
  if (!s) notFound();
  return (
    <Listing
      title={s.title}
      path={s.href}
      wide={s.wide}
      items={s.items}
      links={s.categories.map((c) => ({ label: c.label, href: c.href }))}
    />
  );
}
