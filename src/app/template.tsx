import type { ReactNode } from "react";

/** هر صفحه‌ی تازه آرام از دل مشکی پیدا می‌شود */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page">{children}</div>;
}
