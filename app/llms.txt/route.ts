import { content, identity } from "../lib/content";
import { casePath, SITE_URL } from "../lib/site";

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
    "## Selected work",
    "",
    ...t.work.projects.map((p) => `- [${p.name}](${SITE_URL}${casePath("en", p.id)}): ${p.tagline} (${p.year}). ${p.result}`),
    "",
    "## What I can do for a team",
    "",
    ...t.handshake.offers.map((o) => `- ${o.title}: ${o.body}`),
    "",
    "## Method",
    "",
    ...t.method.steps.map((s) => `- ${s.principle} ${s.body}`),
    "",
    "## Optional",
    "",
    `- [Versión en español](${SITE_URL}/es): the same portfolio in Spanish`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
