import type { NextConfig } from "next";

/**
 * pdf.js (used by react-pdf for the agenda viewer and the flipbook) ships its
 * main build as a webpack bundle with free variables named __webpack_require__
 * and __webpack_exports__. Under webpack's dev mode those names collide with
 * webpack's own module wrapper and the import throws
 * "Object.defineProperty called on non-object". The minified build renames
 * them, so point the bare "pdfjs-dist" import at it. Deep imports such as
 * "pdfjs-dist/build/pdf.worker.min.mjs" are untouched.
 */
const PDFJS_ENTRY = "pdfjs-dist/build/pdf.min.mjs";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/past-years/:year(\\d{4})",
        destination: "/past-editions/:year",
        permanent: true,
      },
    ];
  },
  // Applies to `npm run dev` (webpack). `npm run build` uses Turbopack, which
  // bundles pdf.js without this problem.
  webpack: (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "pdfjs-dist$": PDFJS_ENTRY,
    };
    return config;
  },
  // Required by Next 16 alongside a `webpack` config; no Turbopack changes needed.
  turbopack: {},
};

export default nextConfig;
