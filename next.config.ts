
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components hang on Cloudflare Workers with the current OpenNext
  // adapter (`@opennextjs/cloudflare` warns they are not fully supported).
  // Keep data fetching uncached so HTML pages can finish rendering.
  serverExternalPackages: [
    "@prisma/client",
    ".prisma/client",
    "@prisma/adapter-pg",
    "pg",
    "jose",
  ],

  experimental: {
    agentUpgrade: "security",
    // Server Actions default to a 1 MB body, which rejects most phone photos
    // before our 5 MB image check runs (vehicle + gallery uploads).
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },

  poweredByHeader: false,

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1440, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async redirects() {
    return [
      {
        source: "/admin",
        destination: "/admin/dashboard",
        permanent: false,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Wrangler emulates Hyperdrive locally and throws without a connection string
// (`CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`). Skip during
// `next build` so Cloudflare Workers CI does not start miniflare.
if (process.env.NODE_ENV === "development") {
  if (
    !process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE &&
    process.env.DATABASE_URL
  ) {
    process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE =
      process.env.DATABASE_URL;
  }
  initOpenNextCloudflareForDev();
}
