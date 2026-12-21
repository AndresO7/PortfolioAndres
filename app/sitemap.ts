import type { MetadataRoute } from "next";
import { projectIds, type Locale } from "./lib/content";
import { homeCard } from "./lib/seo";
import { aboutPath, cardPath, casePath, homePath, LOCALES, SITE_URL, UPDATED, workPath } from "./lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: (l: Locale) => string; priority: number; images: (l: Locale) => string[] }[] = [
    { path: homePath, priority: 1, images: (l) => [homeCard(l), "/andres-ortiz.webp"] },
    { path: aboutPath, priority: 0.9, images: () => ["/andres-ortiz.webp"] },
    { path: workPath, priority: 0.9, images: () => projectIds.map((id) => `/figures/${id}.png`) },
    ...projectIds.map((id) => ({
      path: (l: Locale) => casePath(l, id),
      priority: 0.8,
      images: (l: Locale) => [`/figures/${id}.png`, cardPath(l, id)],
    })),
  ];
  return pages.flatMap(({ path, priority, images }) =>
    LOCALES.map((l) => ({
      url: SITE_URL + path(l),
      lastModified: UPDATED,
      priority,
      images: images(l).map((src) => SITE_URL + src),
      alternates: { languages: { en: SITE_URL + path("en"), es: SITE_URL + path("es"), "x-default": SITE_URL + path("en") } },
    })),
  );
}
