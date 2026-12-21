import type { Metadata } from "next";
import { content, identity, projectIds, type ArtifactKind, type Locale } from "./content";
import { aboutPath, cardPath, casePath, CREATED, homePath, PUBLISHED, SITE_URL, UPDATED, workPath } from "./site";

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

/** Let results show the full snippet and the large image, which they don't do unless told. */
const robots: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

/** Shared by every page of a language; pages add their own title, description and canonical. */
export function baseMetadata(locale: Locale): Metadata {
  const { seo } = content[locale];
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  const bing = process.env.BING_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.title, template: `%s | ${identity.name}` },
    description: seo.description,
    applicationName: identity.name,
    authors: [{ name: identity.name, url: SITE_URL }],
    creator: identity.name,
    publisher: identity.name,
    robots,
    formatDetection: { telephone: false, address: false, email: false },
    verification: { google, other: bing ? { "msvalidate.01": bing } : undefined },
  };
}

export const homeCard = (locale: Locale) => (locale === "es" ? "/og-es.png" : "/og.png");

export function homeMetadata(locale: Locale): Metadata {
  const { seo } = content[locale];
  const images = [{ url: homeCard(locale), width: 1200, height: 630, alt: seo.imageAlt }];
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

/** The project index and the about page. Their share card is the reel's own. */
export function pageMetadata(locale: Locale, page: "index" | "about"): Metadata {
  const { seo } = content[locale];
  const { seoTitle, seoDescription } = content[locale][page];
  const path = page === "index" ? workPath : aboutPath;
  const images = [{ url: homeCard(locale), width: 1200, height: 630, alt: seo.imageAlt }];
  const title = `${seoTitle} | ${identity.name}`;
  return {
    title: seoTitle,
    description: seoDescription,
    alternates: alternates(locale, path),
    openGraph: {
      type: page === "about" ? "profile" : "website",
      url: path(locale),
      siteName: identity.name,
      title,
      description: seoDescription,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[other(locale)],
      images,
    },
    twitter: { card: "summary_large_image", title, description: seoDescription, images },
  };
}

export const projectOf = (locale: Locale, id: ArtifactKind) => content[locale].work.projects.find((p) => p.id === id)!;

export function caseMetadata(locale: Locale, id: ArtifactKind): Metadata {
  const p = projectOf(locale, id);
  const title = `${p.name}: ${p.short ?? p.tagline}`;
  const description = clip(`${p.tagline}. ${p.problem}`);
  const images = [{ url: cardPath(locale, id), width: 1200, height: 630, alt: `${title}. ${p.figure}` }];
  return {
    // the author's name follows only where it still fits in a search result
    title: title.length <= 46 ? title : { absolute: title },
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
      authors: [SITE_URL + aboutPath(locale)],
      publishedTime: PUBLISHED,
      modifiedTime: UPDATED,
      tags: p.stack,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/* ——— schema.org ——— */

const abs = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;
const PERSON = `${SITE_URL}/#person`;
const WEBSITE = `${SITE_URL}/#website`;

const person = (locale: Locale) => {
  const t = content[locale];
  return {
    "@type": "Person",
    "@id": PERSON,
    name: identity.name,
    // both spellings: people search with and without the accent
    alternateName: ["Andrés Ortiz", identity.githubHandle],
    givenName: "Andres",
    familyName: "Ortiz",
    url: abs("/"),
    mainEntityOfPage: abs(aboutPath(locale)),
    image: { "@type": "ImageObject", url: abs("/andres-ortiz.webp"), width: 547, height: 678, caption: t.about.photoAlt },
    jobTitle: t.profile.role,
    description: t.about.bio,
    homeLocation: {
      "@type": "City",
      name: "Quito",
      address: { "@type": "PostalAddress", addressLocality: "Quito", addressCountry: "EC" },
    },
    knowsLanguage: ["es", "en"],
    knowsAbout: [
      ...t.handshake.offers.map((o) => o.title),
      ...new Set(t.work.projects.flatMap((p) => p.stack.map((s) => s.split(" · ")[0]))),
    ],
    hasOccupation: { "@type": "Occupation", name: t.profile.role, occupationLocation: { "@type": "City", name: "Quito" } },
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
  url: abs("/"),
  name: identity.name,
  alternateName: ["Andrés Ortiz", new URL(SITE_URL).host],
  description: content[locale].seo.short,
  inLanguage: ["en", "es"],
  publisher: { "@id": PERSON },
});

const crumbs = (locale: Locale, trail: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: identity.name, path: homePath(locale) }, ...trail].map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: abs(c.path),
  })),
});

const projectList = (locale: Locale) => ({
  "@type": "ItemList",
  name: content[locale].work.title,
  numberOfItems: projectIds.length,
  itemListElement: projectIds.map((id, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: projectOf(locale, id).name,
    url: abs(casePath(locale, id)),
  })),
});

const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export function homeJsonLd(locale: Locale) {
  const url = abs(homePath(locale));
  return graph(
    website(locale),
    person(locale),
    {
      "@type": "ProfilePage",
      "@id": `${url}#page`,
      url,
      name: content[locale].seo.title,
      inLanguage: locale,
      dateCreated: CREATED,
      dateModified: UPDATED,
      isPartOf: { "@id": WEBSITE },
      mainEntity: { "@id": PERSON },
    },
    projectList(locale),
  );
}

export function indexJsonLd(locale: Locale) {
  const t = content[locale];
  const url = abs(workPath(locale));
  return graph(
    website(locale),
    person(locale),
    {
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: t.index.seoTitle,
      description: t.index.seoDescription,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE },
      about: { "@id": PERSON },
      mainEntity: projectList(locale),
    },
    crumbs(locale, [{ name: t.site.work, path: workPath(locale) }]),
  );
}

export function aboutJsonLd(locale: Locale) {
  const t = content[locale];
  const url = abs(aboutPath(locale));
  return graph(
    website(locale),
    person(locale),
    {
      "@type": ["AboutPage", "ProfilePage"],
      "@id": `${url}#page`,
      url,
      name: t.about.seoTitle,
      description: t.about.seoDescription,
      inLanguage: locale,
      dateCreated: PUBLISHED,
      dateModified: UPDATED,
      isPartOf: { "@id": WEBSITE },
      mainEntity: { "@id": PERSON },
    },
    crumbs(locale, [{ name: t.site.about, path: aboutPath(locale) }]),
  );
}

export function caseJsonLd(locale: Locale, id: ArtifactKind) {
  const t = content[locale];
  const p = projectOf(locale, id);
  const url = abs(casePath(locale, id));
  const image = [abs(cardPath(locale, id)), abs(`/figures/${id}.png`)];
  return graph(
    website(locale),
    person(locale),
    {
      "@type": "Article",
      "@id": `${url}#article`,
      url,
      mainEntityOfPage: url,
      headline: `${p.name}: ${p.tagline}`,
      description: p.problem,
      image,
      datePublished: PUBLISHED,
      dateModified: UPDATED,
      inLanguage: locale,
      keywords: p.stack.join(", "),
      author: { "@id": PERSON },
      publisher: { "@id": PERSON },
      isPartOf: { "@id": WEBSITE },
      about: { "@id": `${url}#work` },
    },
    {
      "@type": p.link ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${url}#work`,
      name: p.name,
      description: `${p.tagline}. ${p.result}`,
      abstract: p.architecture,
      // "2023–24" → the year the work began
      dateCreated: p.year.slice(0, 4),
      keywords: p.stack.join(", "),
      author: { "@id": PERSON },
      ...(p.link ? { codeRepository: p.link.href } : {}),
    },
    crumbs(locale, [
      { name: t.site.work, path: workPath(locale) },
      { name: p.name, path: casePath(locale, id) },
    ]),
  );
}
