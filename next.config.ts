import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

/** Old Vercel addresses that Google indexed before the custom domain; sent permanently to the real site. */
const LEGACY_HOSTS = ["zweisam-dusky.vercel.app", "klickberlin.vercel.app", "klickberlin.com"];
const CANONICAL_ORIGIN = "https://www.klickberlin.com";

/** Placeholder shoots removed on 30 Nov 2026; Google still asks for them, so they lead to the portfolio. */
const REMOVED_SHOOTS = [
  "golden-hour-at-tempelhofer-feld",
  "summer-party-in-the-park",
  "around-the-oberbaumbrucke",
  "museum-island-gendarmenmarkt",
  "sunday-by-the-spree",
  "evening-light-in-tiergarten",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      ...LEGACY_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true,
      })),
      {
        source: `/:locale(de|en)/work/:slug(${REMOVED_SHOOTS.join("|")})`,
        destination: "/:locale/work",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/brand/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost }]
        : []),
    ],
  },
};

export default withNextIntl(nextConfig);

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
