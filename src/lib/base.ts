/** Folder the site is served from: "" on its own domain, "/RICHE-demo" on GitHub Pages. next/link adds it by itself. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** "/men/shirts/" and "/men/shirts" are the same page */
export const trim = (path: string) => (path.length > 1 ? path.replace(/\/$/, "") : path);
