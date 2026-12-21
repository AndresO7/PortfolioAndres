import type { MetadataRoute } from "next";
import { projectIds, type Locale } from "./lib/content";
import { casePath, homePath, LOCALES, SITE_URL } from "./lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: (l: Locale) => string; priority: number }[] = [
    { path: homePath, priority: 1 },
    ...projectIds.map((id) => ({ path: (l: Locale) => casePath(l, id), priority: 0.8 })),
  ];
  return pages.flatMap(({ path, priority }) =>
    LOCALES.map((l) => ({
      url: SITE_URL + path(l),
      priority,
      alternates: { languages: { en: SITE_URL + path("en"), es: SITE_URL + path("es"), "x-default": SITE_URL + path("en") } },
    })),
  );
}
