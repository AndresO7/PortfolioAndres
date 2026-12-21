import type { Metadata } from "next";
import { content, identity, projectIds, type ArtifactKind, type Locale } from "./content";
import { casePath, homePath, SITE_URL } from "./site";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", es: "es_EC" };
const other = (locale: Locale): Locale => (locale === "en" ? "es" : "en");

/** Cut at a word boundary, so descriptions fit a search result without a broken word. */
const clip = (text: string, max = 158) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—-]+$/, "")}…`;
};

/** Canonical plus the hreflang pair; English doubles as x-default. */
const alternates = (locale: Locale, path: (l: Locale) => string): Metadata["alternates"] => ({
  canonical: path(locale),
  languages: { en: path("en"), es: path("es"), "x-default": path("en") },
});

/** Shared by every page of a language; pages add their own title, description and canonical. */
export function baseMetadata(locale: Locale): Metadata {
  const { seo } = content[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.title, template: `%s | ${identity.name}` },
    description: seo.description,
    applicationName: identity.name,
    authors: [{ name: identity.name, url: SITE_URL }],
    creator: identity.name,
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export function homeMetadata(locale: Locale): Metadata {
  const { seo } = content[locale];
  const images = [{ url: "/og.png", width: 1200, height: 630, alt: seo.imageAlt }];
  return {
    alternates: alternates(locale, homePath),
    openGraph: {
      type: "profile",
      firstName: "Andres",
      lastName: "Ortiz",
      username: identity.githubHandle,
      url: homePath(locale),
      siteName: identity.name,
      title: seo.title,
      description: seo.short,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[other(locale)],
      images,
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.short, images },
  };
}

export const projectOf = (locale: Locale, id: ArtifactKind) => content[locale].work.projects.find((p) => p.id === id)!;

export function caseMetadata(locale: Locale, id: ArtifactKind): Metadata {
  const p = projectOf(locale, id);
  const title = `${p.name} — ${p.tagline}`;
  const description = clip(`${p.tagline}. ${p.problem}`);
  // the share card comes from the opengraph-image file next to the page
  return {
    title,
    description,
    keywords: p.stack,
    alternates: alternates(locale, (l) => casePath(l, id)),
    openGraph: {
      type: "article",
      url: casePath(locale, id),
      siteName: identity.name,
      title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[other(locale)],
      authors: [SITE_URL],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* ——— schema.org ——— */

const abs = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
const PERSON = `${SITE_URL}/#person`;
const WEBSITE = `${SITE_URL}/#website`;

const person = (locale: Locale) => {
  const t = content[locale];
  return {
    "@type": "Person",
    "@id": PERSON,
    name: identity.name,
    alternateName: ["Andrés Ortiz", identity.githubHandle],
    url: SITE_URL,
    image: abs("/me.png"),
    jobTitle: t.profile.role,
    description: t.seo.description,
    address: { "@type": "PostalAddress", addressLocality: "Quito", addressCountry: "EC" },
    knowsLanguage: ["es", "en"],
    knowsAbout: t.handshake.offers.map((o) => o.title),
    hasCredential: t.credentials.map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.label,
      credentialCategory: c.kind,
    })),
    sameAs: [identity.github],
  };
};

const website = (locale: Locale) => ({
  "@type": "WebSite",
  "@id": WEBSITE,
  url: SITE_URL,
  name: identity.name,
  description: content[locale].seo.short,
  inLanguage: ["en", "es"],
  publisher: { "@id": PERSON },
});

export function homeJsonLd(locale: Locale) {
  const t = content[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(locale),
      person(locale),
      {
        "@type": "ProfilePage",
        "@id": `${abs(homePath(locale))}#page`,
        url: abs(homePath(locale)),
        name: t.seo.title,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE },
        mainEntity: { "@id": PERSON },
      },
      {
        "@type": "ItemList",
        name: t.work.title,
        itemListElement: projectIds.map((id, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: projectOf(locale, id).name,
          url: abs(casePath(locale, id)),
        })),
      },
    ],
  };
}

export function caseJsonLd(locale: Locale, id: ArtifactKind) {
  const p = projectOf(locale, id);
  const url = abs(casePath(locale, id));
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(locale),
      person(locale),
      {
        "@type": p.link ? "SoftwareSourceCode" : "CreativeWork",
        "@id": `${url}#work`,
        url,
        name: p.name,
        headline: `${p.name} — ${p.tagline}`,
        description: p.problem,
        abstract: p.architecture,
        // "2023–24" → the year the work began
        dateCreated: p.year.slice(0, 4),
        inLanguage: locale,
        keywords: p.stack.join(", "),
        image: abs(`/figures/${id}.png`),
        author: { "@id": PERSON },
        ...(p.link ? { codeRepository: p.link.href } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: identity.name, item: abs(homePath(locale)) },
          { "@type": "ListItem", position: 2, name: p.name, item: url },
        ],
      },
    ],
  };
}
