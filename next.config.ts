import type { NextConfig } from "next";
import { OLD_HOSTS, SITE } from "./site.config.mjs";

// Assets in public/ keep their names between deploys: cache them for a day, then refresh in the background.
const DAY = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // one address for every page: the others hand their visitors, and their ranking, to it
  async redirects() {
    return OLD_HOSTS.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
      destination: `${SITE}/:path*`,
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
      ...["/statue.glb", "/me.png", "/andres-ortiz.webp", "/og.png", "/og-es.png", "/fonts/:path*", "/figures/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: DAY }],
      })),
    ];
  },
};

export default nextConfig;
