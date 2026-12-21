import { projectIds, type ArtifactKind, type Locale } from "./content";
import { SITE } from "../../site.config.mjs";

/** The public address, without a trailing slash. Set in `site.config.mjs`. */
export const SITE_URL: string = SITE;

/**
 * When the site was first published, and when its content last changed. They go
 * into the sitemap and the structured data: move UPDATED only when the words or
 * the projects change, because crawlers stop trusting dates that always move.
 */
export const CREATED = "2025-12-17";
export const PUBLISHED = "2026-12-21";
export const UPDATED = "2026-12-21";

export const LOCALES: Locale[] = ["en", "es"];
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", es: "Español" };

export const homePath = (locale: Locale) => (locale === "es" ? "/es" : "/");
export const workPath = (locale: Locale) => (locale === "es" ? "/es/proyectos" : "/work");
export const aboutPath = (locale: Locale) => (locale === "es" ? "/es/sobre-mi" : "/about");
export const casePath = (locale: Locale, id: ArtifactKind) => `${workPath(locale)}/${id}`;
/** a case file's share card */
export const cardPath = (locale: Locale, id: ArtifactKind) => `/cards/${id}.${locale}.png`;
/** the reel, opened on this project's shot */
export const stagePath = (locale: Locale, id: ArtifactKind) => `${homePath(locale)}#work-${id}`;

export const isProjectId = (slug: string): slug is ArtifactKind => (projectIds as string[]).includes(slug);
export const nextProject = (id: ArtifactKind) => projectIds[(projectIds.indexOf(id) + 1) % projectIds.length];
