import type { NextConfig } from "next";

/** set by .github/workflows/pages.yml, e.g. "/RICHE-demo"; empty on a normal server */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  ...(base
    ? { output: "export", basePath: base, trailingSlash: true }
    : {
        headers: async () => [
          {
            source: "/img/:path*",
            headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
          },
        ],
      }),
};

export default config;
