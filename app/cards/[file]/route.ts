import { projectIds } from "../../lib/content";
import { caseCard } from "../../lib/og/card";
import { cardPath, isProjectId, LOCALES } from "../../lib/site";

/** The share card of every case file, at an address that never changes. Rendered once, at build time. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  LOCALES.flatMap((l) => projectIds.map((id) => ({ file: cardPath(l, id).split("/").pop()! })));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const [slug, locale] = file.replace(/\.png$/, "").split(".");
  if (!isProjectId(slug)) return new Response(null, { status: 404 });
  return caseCard(locale === "es" ? "es" : "en", slug);
}
