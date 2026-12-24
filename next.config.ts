import type { NextConfig } from "next";

/**
 * Production security headers (M7) and a Content-Security-Policy (SEC-06).
 * Everything loads from this origin.
 * ponytail: script-src keeps 'unsafe-inline' because Next's per-page inline bootstrap
 * scripts and the JSON-LD blocks have no stable hash; a nonce needs a proxy and makes
 * every page dynamic. Switch to nonces if the site ever renders user-supplied content.
 */
const csp = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': StoneVision's floor model runs in WebAssembly (it allows compiling Wasm only, not JS eval)
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // The marketing site needs none of these powerful features.
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Renames every content-hashed /_next/static file once. Browsers keep those files for a year (immutable),
  // and a copy fetched before /stonevision was cross-origin isolated has no COEP header: the isolated page
  // can't start a worker from it (the engine's turbopack-worker bootstrap has the same name in every build).
  // Change it again only if a header that a worker script needs changes.
  outputHashSalt: "coep-1",
  experimental: { globalNotFound: true, agentUpgrade: "security" },
  // Resized pictures are kept a month, not four hours: on a quiet site they were being made again for
  // almost every visitor.
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 60 * 60 * 24 * 31 },
  // The ERP app links to /privacy, /terms and /refund (VITE_LEGAL_BASE_URL).
  async redirects() {
    const go = (source: string, destination: string) => ({ source, destination, permanent: false });
    return [
      ...["privacy", "terms", "refund"].map((slug) => go(`/${slug}`, `/legal/${slug}`)),
      // The pages the site had until December 2026: old links and search results land on the page
      // that took over.
      go("/legal/:slug(cookies|disclaimer)", "/legal/privacy"),
      go("/legal", "/legal/privacy"),
      go("/security", "/legal/privacy"),
      go("/product/showroom", "/showroom"),
      go("/showroom-powered-by", "/showroom"),
      go("/product", "/stonex-erp"),
      // by name: public/product holds the screens' pictures
      go("/product/:slug(inventory-qr|sales-gst|worker-app)", "/stonex-erp"),
      go("/docs/:path*", "/stonex-erp"),
      go("/why/:path*", "/stonex-erp"),
      go("/contact", "/#contact"),
      ...["demo", "pricing", "about", "faq", "resources", "guides", "industries", "b", "kerf"].map(
        (old) => go(`/${old}/:path*`, "/"),
      ),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Films and pictures: the browser keeps them a week. Give a changed file a new name.
      ...["film", "stone", "product", "vision-demo", "showroom-demo"].map((dir) => ({
        source: `/${dir}/:file(.*\\.(?:mp4|jpg|png))`,
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      })),
      // StoneVision's floor finder (~27 MB): every path carries its version, so a browser keeps it for good
      // and a returning visitor's demo is ready at once, with no request at all.
      {
        source: "/vision-assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // StoneVision's page only: cross-origin isolated, so the floor model runs on 4 Wasm threads
      // (samOrt.js checks self.crossOriginIsolated). Safe here because the page loads nothing from
      // another origin (the CSP above: no frames, images or fonts from elsewhere).
      // 'require-corp', not 'credentialless': Safari supports only require-corp.
      {
        source: "/stonevision",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      // An isolated page may only start workers whose script says require-corp too: the engine's worker
      // (a /_next/static chunk) and ORT's thread workers (/vision-assets/ort). On a script or model file the
      // header changes nothing else, so every other page is unaffected.
      ...["/_next/static/:path*", "/vision-assets/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cross-Origin-Embedder-Policy", value: "require-corp" }],
      })),
    ];
  },
};

export default nextConfig;
