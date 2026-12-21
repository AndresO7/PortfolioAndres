/**
 * The one public address. Every canonical, hreflang, sitemap entry and share
 * card is built from it. To move the site, add the new domain in Vercel and set
 * NEXT_PUBLIC_SITE_URL there: the addresses below then redirect to it.
 */
const HOME = "https://andres-o.is-a.dev";

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || HOME).replace(/\/$/, "");

/** Addresses the same pages also answer on. They redirect, so links to them count for SITE. */
export const OLD_HOSTS = [new URL(HOME).host, "portfolio-andres-sandy.vercel.app"].filter((host) => host !== new URL(SITE).host);

/** Proves to IndexNow (Bing, Yandex, Seznam, Naver) that the site itself is asking. Public by design. */
export const INDEXNOW_KEY = "b7c1f0a94e2d4c6f8a35d9e07b1246cd";
