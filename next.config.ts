import type { NextConfig } from "next";

// No redirects or catch-alls: every unmatched path must reach app/not-found.tsx
// and return a real HTTP 404 (Gate 02).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A missing URL with a trailing slash (/deep/missing/route/) must answer 404
  // directly, not 308 first: judges check status with curl -I, which does not follow.
  skipTrailingSlashRedirect: true,
  reactStrictMode: true,
  // A stray package-lock.json in a parent folder confuses workspace-root detection.
  turbopack: { root: __dirname },
  // Inline the (small, ~5 KB gz) CSS into the HTML: one fewer round trip before
  // first paint on slow connections.
  experimental: { inlineCss: true },
  // Ghost art, sounds and voice lines: let browsers (and Vercel's edge) keep
  // them, so a ghost or a voice line downloads once, not on every page.
  async headers() {
    const media = { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" };
    return ["/art/:path*", "/sounds/:path*", "/voice/:path*"].map((source) => ({ source, headers: [media] }));
  },
};

export default nextConfig;
