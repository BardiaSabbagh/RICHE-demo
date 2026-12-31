import Link from "next/link";
import { Word } from "@/components/Word";

export default function NotFound() {
  return (
    <main id="main" className="plain">
      <h1>این صفحه پیدا نشد</h1>
      <p className="lead">شاید نشانی عوض شده باشد.</p>
      <p>
        <Link href="/" className="tap big">
          <Word>برگشت به خانه</Word>
        </Link>
      </p>
    </main>
  );
}
