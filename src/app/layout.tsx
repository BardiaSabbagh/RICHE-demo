import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Loader } from "@/components/Loader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { nav } from "@/lib/catalog";
import "./globals.css";

const arabic = localFont({
  src: "../fonts/estedad-arabic-wght-normal.woff2",
  weight: "100 900",
  variable: "--f-ar",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+600-604, U+609-612, U+615-61C, U+61E-6FF, U+750-77F, U+8A0-8B4, U+8B6-8BD, U+200C-200E, U+2010-2011, U+FB50-FBB1, U+FBD3-FBE9, U+FBFC-FBFF, U+FE70-FE74, U+FE76-FEEE, U+FEF1-FEFC",
    },
  ],
});
const latin = localFont({
  src: "../fonts/estedad-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--f-la",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "RICHÉ", template: "%s | RICHÉ" },
  description: "پوشاک، عطر و آرایشی RICHÉ. کم، اما دقیق.",
};
export const viewport: Viewport = { themeColor: "#070808", colorScheme: "dark", viewportFit: "cover" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${arabic.variable} ${latin.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("riche:seen"))document.documentElement.classList.add("seen")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`.loader{display:none}`}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="skip">
          رفتن به محتوای اصلی
        </a>
        <SmoothScroll />
        <Header nav={nav} />
        {children}
        <Footer />
        <Loader />
      </body>
    </html>
  );
}
