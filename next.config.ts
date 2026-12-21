import type { NextConfig } from "next";

// Assets in public/ keep their names between deploys: cache them for a day, then refresh in the background.
const DAY = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      ...["/statue.glb", "/me.png", "/og.png", "/fonts/:path*", "/figures/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: DAY }],
      })),
    ];
  },
};

export default nextConfig;
