import { notFound } from "next/navigation";
import { CasePage } from "../../../../components/case/CasePage";
import { projectIds } from "../../../../lib/content";
import { caseMetadata } from "../../../../lib/seo";
import { isProjectId } from "../../../../lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projectIds.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return isProjectId(slug) ? caseMetadata("es", slug) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!isProjectId(slug)) notFound();
  return <CasePage locale="es" id={slug} />;
}
