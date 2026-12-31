import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { slim } from "@/lib/catalog";

export const metadata: Metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <main id="main" className="plain">
      <h1>سبد خرید</h1>
      <CartView products={Object.fromEntries(slim().map((p) => [p.id, p]))} />
    </main>
  );
}
