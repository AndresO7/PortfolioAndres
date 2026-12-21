import { projectIds } from "../../../../lib/content";
import { caseCard, cardSize } from "../../../../lib/og/card";
import { isProjectId } from "../../../../lib/site";

export const alt = "Andres Ortiz";
export const size = cardSize;
export const contentType = "image/png";
export const generateStaticParams = () => projectIds.map((slug) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return caseCard("es", isProjectId(slug) ? slug : projectIds[0]);
}
