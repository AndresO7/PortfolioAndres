import { content, identity } from "../lib/content";
import { aboutPath, casePath, SITE_URL, workPath } from "../lib/site";

export const dynamic = "force-static";

/** The portfolio as plain Markdown, for agents that read rather than scroll (llmstxt.org). */
export function GET() {
  const t = content.en;
  const lines = [
    `# ${identity.name}`,
    "",
    `> ${t.seo.description}`,
    "",
    `- Role: ${t.profile.role}`,
    `- Focus: ${t.profile.focus}`,
    `- Based in: ${t.profile.base} (${identity.timezone})`,
    `- Languages: ${t.profile.languages}`,
    `- Credentials: ${t.credentials.map((c) => `${c.label} (${c.note})`).join("; ")}`,
    `- GitHub: ${identity.github}`,
    `- Contact: ${identity.email}`,
    "",
    "## Pages",
    "",
    `- [About](${SITE_URL}${aboutPath("en")}): background, stack, research and answers to common questions`,
    `- [Projects](${SITE_URL}${workPath("en")}): all six case files on one page`,
    "",
    "## Selected work",
    "",
    ...t.work.projects.map((p) => `- [${p.name}](${SITE_URL}${casePath("en", p.id)}): ${p.tagline} (${p.year}). ${p.result}`),
    "",
    "## What I can do for a team",
    "",
    ...t.handshake.offers.map((o) => `- ${o.title}: ${o.body}`),
    "",
    "## Research",
    "",
    ...t.lab.archiveItems.map((a) => `- ${a.title} (${a.kind}${a.year === "—" ? "" : `, ${a.year}`})`),
    "",
    "## Questions",
    "",
    ...t.about.faq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Method",
    "",
    ...t.method.steps.map((s) => `- ${s.principle} ${s.body}`),
    "",
    "## Optional",
    "",
    `- [Versión en español](${SITE_URL}/es): the same portfolio in Spanish`,
    `- [Sobre mí](${SITE_URL}${aboutPath("es")}) and [Proyectos](${SITE_URL}${workPath("es")}), in Spanish`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
