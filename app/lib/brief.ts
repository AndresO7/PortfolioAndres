import { skillIds, type ArtifactKind, type SkillId } from "./content";

/**
 * Reads a job post and decides which takes answer it. It is a plain word
 * search, in the visitor's browser: no model, no network, and the same post
 * always gives the same cut.
 */

/** What stands on stage for a take. Without a project of its own, the statue does. */
export type FigureId = ArtifactKind | "statue";

export const SHOTS = 6;

type Rule = {
  figure: FigureId;
  /** the page a take links to, when that isn't the figure's own */
  project?: ArtifactKind;
  /** how much one mention counts: a stack says more about a role than "teamwork" does */
  weight: number;
  /** matched against lowercase text without accents, at the start of a word */
  terms: string;
};

const RULES: Record<SkillId, Rule> = {
  agents: { figure: "quasar", weight: 3, terms: "(?:ai |llm |autonomous |multi.?)?agents?\\b(?! de (?:ventas|seguros))|agentes?\\b(?: de ia| con llms?| autonomos)?|agentic (?:ai|systems?|workflows?)|langchain|langgraph|crewai|autogen|tool (?:use|calling)|function calling" },
  mcp: { figure: "quipu", weight: 4, terms: "mcp\\b(?: servers?)?|model context protocol|servidores mcp|(?:ai|llm|tool) gateways?" },
  context: { figure: "quipu", weight: 2.5, terms: "context (?:engineering|windows?|management|optimi[sz]ation)|ingenieria de contexto|prompt(?:s|ing)?\\b(?: engineering)?|token (?:usage|cost|budget)s?" },
  llm: { figure: "funcode", weight: 3, terms: "llms?\\b|large language models?|modelos? de lenguaje|gen(?:erative )?.?ai\\b|ia generativa|openai|gpt|anthropic|claude\\b(?! code)|llama\\b|ollama|vision models?|foundation models?|multimodal" },
  evals: { figure: "quipu", weight: 2.5, terms: "evals?\\b|evaluations?\\b|evaluacion(?:es)?\\b(?! (?:de |del )?desempeno)|evaluating|benchmarks?|guardrails?|observability of llms?" },
  rag: { figure: "quipu", weight: 2.5, terms: "rag\\b|retrieval|vector(?:s|ial|iales)?\\b(?: (?:databases?|stores?|search))?|embeddings?|pgvector|pinecone|weaviate|semantic search|busqueda (?:vectorial|semantica)" },
  rust: { figure: "quipu", weight: 4, terms: "rust\\b|tokio\\b|axum\\b" },
  python: { figure: "quasar", weight: 3, terms: "python\\b|fastapi|django|flask\\b|pydantic" },
  typescript: { figure: "noclip", weight: 3, terms: "typescript|javascript|ecmascript|vite\\b" },
  react: { figure: "sovran", weight: 3, terms: "react(?:\\.?js)?\\b(?! (?:to|quickly|fast|calmly|native))|next\\.?js|tailwind|front.?end|full.?stack|zustand|redux" },
  webgl: { figure: "sovran", weight: 4, terms: "web ?gl|web ?gpu|three\\.?js|react three fiber|r3f\\b|3d\\b|shaders?|glsl|babylon\\.?js|computer graphics" },
  motion: { figure: "statue", weight: 2.5, terms: "motion\\b(?: design| graphics)?|animations?|animacion(?:es)?|gsap|creative (?:developer|technologist|coding|engineer)|desarroll(?:o|ador|adora) creativ[oa]|interaction design|micro.?interactions?" },
  performance: { figure: "noclip", weight: 2, terms: "performance\\b(?! (?:review|management|bonus|appraisal)s?)|low.?latency|latency|latencia|rendimiento|core web vitals|optimi[sz]ation|optimizacion|profiling|real.?time" },
  aws: { figure: "quasar", weight: 4, terms: "aws\\b|amazon web services|lambda\\b|ec2\\b|ecs\\b|eks\\b|s3\\b|dynamodb|cloudformation|bedrock|cloud (?:infrastructure|architect\\w*|engineer\\w*|native)|infraestructura (?:cloud|en la nube)|(?:arquitectura|ingenier[oa]) cloud" },
  iac: { figure: "quasar", weight: 3, terms: "terraform|infrastructure as code|infraestructura como codigo|iac\\b|devops|ci ?/ ?cd|site reliability|sre\\b|platform engineer\\w*|pulumi|deployments?\\b|despliegues?" },
  microservices: { figure: "lending", weight: 3, terms: "micro.?servic(?:es?|ios?)|distributed systems?|sistemas distribuidos|api gateways?|service mesh|soa\\b" },
  java: { figure: "lending", weight: 3, terms: "java\\b(?!.?script)|jvm\\b|spring\\b(?: ?boot)?" },
  docker: { figure: "lending", weight: 2, terms: "docker|containers?\\b|containeri[sz]\\w+|contenedores" },
  events: { figure: "statue", weight: 3, terms: "kafka|golang|event.?driven|message (?:queues?|brokers?)|orientad[ao]s? a eventos" },
  architecture: { figure: "quipu", weight: 2, terms: "system(?:s)? design|software architect\\w*|architect(?:ure|ures|ing)?\\b|arquitect(?:o|a|ura|uras)\\b|diseno de sistemas|technical design|design docs?|scalab\\w+|escalab\\w+|rfcs?\\b" },
  postgres: { figure: "sovran", weight: 2.5, terms: "postgres(?:ql)?|sql\\b|supabase|relational databases?|bases? de datos(?: relacionales)?|databases?\\b|data model\\w*" },
  security: { figure: "quipu", weight: 2, terms: "security\\b|seguridad\\b(?! social)|auth\\b|authentication|authori[sz]ation|autenticacion|oauth2?|oidc|sso\\b|keycloak|rbac|zero.?trust|compliance|governance|gobernanza" },
  testing: { figure: "noclip", weight: 2, terms: "(?:unit|automated|integration|e2e|end.to.end) test\\w*|tests?\\b(?: (?:automatizados|unitarios))?|testing|pruebas (?:unitarias|automatizadas)|tdd\\b|playwright|cypress|vitest|jest\\b|code quality|calidad (?:de|del) codigo" },
  research: { figure: "funcode", weight: 2, terms: "research(?:er|ers)?\\b|investigacion|publications?\\b|publicaciones|papers?\\b|phd|r&d|i\\+d" },
  agentic: { figure: "noclip", weight: 2.5, terms: "claude code|cursor\\b|copilot|codex|ai.assisted|ai.native|ai tools?|herramientas de ia|asistid[ao]s? por ia|coding agents?" },
  clients: { figure: "sovran", weight: 1.5, terms: "clients?\\b(?!.?side)|clientes?\\b|customers?\\b|customer.facing|stakeholders?|consult(?:ing|ant|ancy|oria|or)\\b|freelance" },
  languages: { figure: "statue", weight: 1, terms: "english\\b|spanish\\b|ingles\\b|espanol\\b|bilingual|bilingue" },
  remote: { figure: "statue", weight: 1, terms: "remote(?:ly)?\\b(?! (?:control|sensing|desktop))|remot[oa]s?\\b|time ?zones?|zona horaria|latam\\b|latin america|latinoamerica|distributed team" },
};

/** Common asks this site shows nothing for. Naming them is more useful to the reader than dropping them. */
const OFF_CAMERA: [label: string, terms: string][] = [
  ["Kubernetes", "kubernetes|k8s\\b|helm\\b"],
  ["Azure", "azure\\b"],
  ["Google Cloud", "gcp\\b|google cloud"],
  ["Node.js", "node(?:\\.?js)\\b|nest\\.?js|express\\.?js"],
  ["React Native", "react native|expo\\b"],
  ["iOS / Swift", "ios\\b|swift(?:ui)?\\b"],
  ["Android / Kotlin", "android\\b|kotlin\\b"],
  ["Flutter", "flutter\\b"],
  ["C# / .NET", "c#|\\.net\\b|dotnet"],
  ["C++", "c\\+\\+"],
  ["PHP", "php\\b|laravel"],
  ["Ruby", "ruby\\b"],
  ["Angular", "angular\\b"],
  ["Vue", "vue(?:\\.?js)?\\b|nuxt"],
  ["Svelte", "svelte\\w*"],
  ["Elixir", "elixir\\b"],
  ["Scala", "scala\\b"],
  ["GraphQL", "graphql"],
  ["MongoDB", "mongo(?:db)?\\b"],
  ["Redis", "redis\\b"],
  ["PyTorch / TensorFlow", "pytorch|tensorflow|jax\\b"],
  ["Fine-tuning", "fine.?tun\\w+"],
  ["Computer vision", "computer vision|vision por computador\\w*|opencv"],
  ["Spark / Databricks", "spark\\b|databricks"],
  ["Snowflake / dbt", "snowflake|dbt\\b|bigquery"],
  ["Data pipelines", "airflow|etl\\b|data pipelines?"],
  ["Blockchain", "blockchain|solidity|web3"],
  ["Unity / Unreal", "unity\\b|unreal\\b"],
  ["Figma", "figma\\b"],
  ["Salesforce / SAP", "salesforce|sap\\b"],
];

// the character before a match is captured instead of looked behind at: older Safari can't look behind
const compile = (terms: string) => new RegExp(`(^|[^\\w.#])(?:${terms})`, "g");
/** "Go" the language, which only its capital and its neighbours tell apart from the verb. */
const GO = /(^|[^\w.])Go(?=\s*(?:[,/;.)(\n]|$)|\s(?:and|or|y|o|e|u)\s)|((?:[,/(]|\b(?:and|or|in|y|o|en))\s?)Go(?![\w-])/g;

/** Every place `re` matches, without the character that came before it. */
const findAll = (text: string, re: RegExp) =>
  [...text.matchAll(re)].map((m) => {
    const lead = (m[1] ?? m[2] ?? "").length;
    return { at: m.index + lead, end: m.index + m[0].length };
  });
const rules = skillIds.map((id) => ({ id, ...RULES[id], re: compile(RULES[id].terms) }));
const offCamera = OFF_CAMERA.map(([label, terms]) => ({ label, re: compile(terms) }));

export const figureOf = (id: SkillId): FigureId => RULES[id].figure;
/** The case file behind a take, if it has one. */
export const projectOf = (id: SkillId): ArtifactKind | null => {
  const f = RULES[id].project ?? RULES[id].figure;
  return f === "statue" ? null : f;
};

/** One run of the post's text; `hit` says what it matched. */
export type Span = { text: string; hit?: SkillId | "off"; order?: number };

export type Cut = {
  /** the job title, when the post opens with something that looks like one */
  title: string | null;
  /** strongest first */
  skills: SkillId[];
  off: string[];
  spans: Span[];
};

/** Lowercase and accent-free, one character for one, so match positions fit the original text. */
const plain = (text: string) =>
  Array.from(text.normalize("NFC"), (c) => {
    const base = c.normalize("NFD")[0].toLowerCase();
    return base.length === c.length ? base : c;
  }).join("");

function titleOf(text: string): string | null {
  const first = text.trim().replace(/\b([SJ]r)\. /g, "$1 ").split(/\n|\. /)[0].trim().replace(/^(?:job title|position|role|puesto|cargo|vacante)\s*:\s*/i, "");
  return first.length >= 4 && first.length <= 60 && first.split(/\s+/).length <= 8 && !/[.:;!?]$/.test(first) ? first : null;
}

export function readBrief(raw: string): Cut {
  const text = raw.normalize("NFC").replace(/\r/g, "").trim();
  const flat = plain(text);
  if (!flat) return { title: null, skills: [], off: [], spans: [] };
  const hits: { at: number; end: number; hit: SkillId | "off" }[] = [];
  const score = new Map<SkillId, number>();

  for (const r of rules) {
    let count = 0;
    let first = 1;
    for (const m of [...findAll(flat, r.re), ...(r.id === "events" ? findAll(text, GO) : [])]) {
      if (!count) first = m.at / flat.length;
      count++;
      hits.push({ ...m, hit: r.id });
    }
    // three mentions say as much as ten, and what a post names first matters more
    if (count) score.set(r.id, r.weight * (1 + 0.35 * (Math.min(count, 3) - 1)) * (1.35 - first * 0.7));
  }

  const off: string[] = [];
  for (const o of offCamera) {
    const found = findAll(flat, o.re);
    if (found.length) off.push(o.label);
    found.forEach((m) => hits.push({ ...m, hit: "off" }));
  }

  const spans: Span[] = [];
  let at = 0;
  let order = 0;
  // where two skills claim the same words, the longer reading wins the highlight
  for (const h of hits.sort((a, b) => a.at - b.at || b.end - a.end)) {
    if (h.at < at) continue;
    if (h.at > at) spans.push({ text: text.slice(at, h.at) });
    spans.push({ text: text.slice(h.at, h.end), hit: h.hit, order: order++ });
    at = h.end;
  }
  if (at < text.length) spans.push({ text: text.slice(at) });

  const skills = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  return { title: titleOf(text), skills, off, spans };
}

/**
 * The takes that make the film, in playing order: the strongest matches, moved
 * around so that the same project is never on stage twice in a row if another
 * can go between.
 */
export function shotsOf(skills: SkillId[]): SkillId[] {
  const pool = skills.slice(0, SHOTS);
  const out: SkillId[] = [];
  while (pool.length) {
    const last = out.length ? figureOf(out[out.length - 1]) : null;
    const i = Math.max(0, pool.findIndex((id) => figureOf(id) !== last));
    out.push(...pool.splice(i, 1));
  }
  return out;
}

/* ——— a cut in a link: only skill ids travel, never the post ——— */

export const CUT_PARAM = "cut";
export const encodeCut = (skills: SkillId[]) => skills.join(".");

export function decodeCut(value: string | null): SkillId[] {
  const known = new Set<string>(skillIds);
  return [...new Set((value ?? "").split("."))].filter((id): id is SkillId => known.has(id));
}
