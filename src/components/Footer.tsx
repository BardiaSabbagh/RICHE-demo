import Link from "next/link";
import { SITE } from "@/data/site";
import { nav } from "@/lib/catalog";
import { Crest, Wordmark } from "./Logo";
import { Word } from "./Word";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-links">
        <nav aria-label="بخش‌های سایت">
          <ul>
            {nav.map((s) => (
              <li key={s.slug}>
                <Link href={s.href} className="tap">
                  <Word>{s.label}</Word>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/about" className="tap">
                <Word>درباره‌ی ما</Word>
              </Link>
            </li>
          </ul>
        </nav>
        <ul aria-label="شبکه‌های اجتماعی">
          <li>
            <a href={SITE.instagram} className="tap" target="_blank" rel="noreferrer">
              <Word>اینستاگرام</Word>
            </a>
          </li>
          <li>
            <a href={SITE.telegram} className="tap" target="_blank" rel="noreferrer">
              <Word>تلگرام</Word>
            </a>
          </li>
        </ul>
        <ul aria-label="تماس">
          <li>
            <a href={SITE.phone.href} className="tap" dir="ltr">
              <Word>{SITE.phone.show}</Word>
            </a>
          </li>
          <li>
            <a href={SITE.email.href} className="tap" dir="ltr">
              <Word>{SITE.email.show}</Word>
            </a>
          </li>
          <li className="foot-address">{SITE.address}</li>
        </ul>
      </div>
      <div className="foot-logo">
        <Crest />
        <Wordmark />
      </div>
    </footer>
  );
}
