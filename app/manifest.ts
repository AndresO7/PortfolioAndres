import type { MetadataRoute } from "next";
import { content, identity } from "./lib/content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: content.en.seo.title,
    short_name: identity.name,
    description: content.en.seo.short,
    start_url: "/",
    display: "minimal-ui",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
