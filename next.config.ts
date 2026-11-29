import type { NextConfig } from "next";

// No rewrites, redirects or catch-alls: every unmatched path must reach
// app/not-found.tsx and return a real HTTP 404 (Gate 02).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // A stray package-lock.json in a parent folder confuses workspace-root detection.
  turbopack: { root: __dirname },
};

export default nextConfig;
