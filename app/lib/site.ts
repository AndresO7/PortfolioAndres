import { projectIds, type ArtifactKind, type Locale } from "./content";

/**
 * The public address, without a trailing slash. Set NEXT_PUBLIC_SITE_URL to
 * override it; otherwise Vercel supplies the production domain at build time, so
 * a custom domain is picked up by the next deploy with no code change.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://portfolio-andres-sandy.vercel.app")
).replace(/\/$/, "");

export const LOCALES: Locale[] = ["en", "es"];
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", es: "Español" };

export const homePath = (locale: Locale) => (locale === "es" ? "/es" : "/");
export const casePath = (locale: Locale, id: ArtifactKind) => (locale === "es" ? `/es/proyectos/${id}` : `/work/${id}`);
/** the reel, opened on this project's shot */
export const stagePath = (locale: Locale, id: ArtifactKind) => `${homePath(locale)}#work-${id}`;

export const isProjectId = (slug: string): slug is ArtifactKind => (projectIds as string[]).includes(slug);
export const nextProject = (id: ArtifactKind) => projectIds[(projectIds.indexOf(id) + 1) % projectIds.length];
