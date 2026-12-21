import { caseLinks, content, identity, projectIds, recordValues, type ArtifactKind, type Locale } from "../../lib/content";
import { caseJsonLd, projectOf } from "../../lib/seo";
import { casePath, homePath, nextProject } from "../../lib/site";
import { CutLink } from "../Cut";
import { CaseHud } from "../hud/CaseHud";
import { JsonLd } from "../JsonLd";
import { SmoothScroll } from "../SmoothScroll";
import { CaseStage } from "./CaseStage";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One project, in full. Everything here is gathered from the reel's own copy:
 * the case, plus the numbers, experiments, quotes and milestones that mention it.
 */
export function CasePage({ locale, id }: { locale: Locale; id: ArtifactKind }) {
  const t = content[locale];
  const c = t.caseFile;
  const w = t.work;
  const p = projectOf(locale, id);
  const next = projectOf(locale, nextProject(id));
  const index = projectIds.indexOf(id);

  const numbers = recordValues.flatMap((r, i) => (r.project === id ? [{ ...r, fact: t.record.facts[i] }] : []));
  const experiments = t.lab.experiments.filter((e) => e.project === p.name);
  const quotes = t.method.steps.filter((s) => s.source.startsWith(`${p.name} ·`));
  const links = caseLinks[id];
  const milestone = links?.lineage !== undefined ? t.lineage.items[links.lineage] : null;
  const paper = links?.research !== undefined ? t.lab.archiveItems[links.research] : null;

  return (
    <>
      <JsonLd data={caseJsonLd(locale, id)} />
      <SmoothScroll />
      <CaseHud locale={locale} id={id} />
      <main id="content" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <article>
          <header data-tone="dark" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink text-paper">
            <h1 className="sr-only">
              {p.name} — {p.tagline}
            </h1>
            <p className="mono absolute left-[var(--gutter)] top-[88px] md:top-[100px]" aria-hidden>
              <span className="block font-bold">{c.kicker}</span>
              <span className="block opacity-70">
                {pad(index + 1)}/{pad(projectIds.length)}
              </span>
            </p>
            <CaseStage id={id} name={p.name} figure={p.figure} drag={c.drag} cursor={c.cursorDrag} />
          </header>

          <div data-tone="light" data-flow="read" className="bg-paper pb-[14vh] pt-[14vh] text-ink">
            <div className="shell">
              <p className="display max-w-[21ch] text-[clamp(44px,7.4vw,132px)] leading-[0.84]">{p.tagline}</p>

              <dl className="mono-lg mt-[8vh] border-b-2 border-ink">
                {[
                  [c.year, p.year],
                  [c.context, p.context],
                  [c.state, p.state],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[104px_1fr] gap-4 border-t-2 border-ink py-4 md:grid-cols-12">
                    <dt className="opacity-65 md:col-span-3">{k}</dt>
                    <dd className="font-bold md:col-span-9">{v}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[104px_1fr] gap-4 border-t-2 border-ink py-4 md:grid-cols-12">
                  <dt className="opacity-65 md:col-span-3">{c.stack}</dt>
                  <dd className="md:col-span-9">
                    <ul className="flex flex-wrap gap-2">
                      {p.stack.map((s) => (
                        <li key={s} className="chip">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div className="grid grid-cols-[104px_1fr] gap-4 border-t-2 border-ink py-4 md:grid-cols-12">
                  <dt className="opacity-65 md:col-span-3">{c.code}</dt>
                  <dd className="min-w-0 font-bold md:col-span-9">
                    {p.link ? (
                      <a href={p.link.href} target="_blank" rel="noopener" className="break-words underline underline-offset-4 hover:text-volt" data-cursor="Repo ↗">
                        {p.link.label} ↗
                      </a>
                    ) : (
                      c.privateCode
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-[10vh] flex flex-col gap-[8vh]">
                {[
                  [w.problem, p.problem],
                  [w.architecture, p.architecture],
                  [w.result, p.result],
                ].map(([k, v], i) => (
                  <section key={k} className="rise grid gap-3 md:grid-cols-12 md:gap-8">
                    <h2 className="mono flex gap-3 pt-2 font-bold md:col-span-3">
                      <span className="text-volt">{pad(i + 1)}</span> {k}
                    </h2>
                    <p className="lede max-w-[44ch] text-[clamp(23px,2.5vw,40px)] leading-[1.16] md:col-span-9">{v}</p>
                  </section>
                ))}
              </div>
            </div>
          </div>

          <section data-tone="volt" data-flow="read" className="bg-volt py-[16vh] text-paper">
            <div className="shell">
              <h2 className="mono font-bold">{w.learned}</h2>
              <p className="rise display mt-6 max-w-[14ch] text-[clamp(44px,11vw,200px)] leading-[0.82]">{p.learning}</p>
            </div>
          </section>

          {numbers.length > 0 && (
            <section data-tone="dark" data-flow="read" className="bg-ink py-[14vh] text-paper">
              <div className="shell">
                <h2 className="mono font-bold text-acid">{c.numbers}</h2>
                <ul className="mt-8 grid gap-x-8 gap-y-14 md:grid-cols-2">
                  {numbers.map((n) => (
                    <li key={n.value} className="rise border-t-2 border-paper/25 pt-6">
                      <span className="display block text-[clamp(120px,20vw,340px)] leading-[0.8] text-acid">
                        {n.unit === "B" ? "~" : ""}
                        {n.value}
                        {n.unit}
                      </span>
                      <p className="lede mt-6 max-w-[32ch]">{n.fact}</p>
                      <p className="mono mt-4 opacity-65">
                        {n.source} · {n.asOf}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {(experiments.length > 0 || milestone || paper) && (
            <section data-tone="light" data-flow="read" className="bg-paper py-[14vh] text-ink">
              <div className="shell">
                {experiments.length > 0 && (
                  <>
                    <h2 className="mono font-bold">{c.lab}</h2>
                    <ul className="mt-6 border-b-2 border-ink">
                      {experiments.map((e) => (
                        <li key={e.id} className="rise border-t-2 border-ink py-8">
                          <div className="flex items-start justify-between gap-6">
                            <h3 className="display max-w-[18ch] text-[clamp(32px,4.6vw,76px)] leading-[0.88]">{e.title}</h3>
                            <span className="mono shrink-0 text-right">
                              <span className="block font-bold">{e.id}</span>
                              <span className="block opacity-65">{t.lab.status[e.status]}</span>
                            </span>
                          </div>
                          <dl className="mt-6 grid gap-6 md:grid-cols-3 md:gap-10">
                            {[
                              [t.lab.fields.question, e.question],
                              [t.lab.fields.hypothesis, e.hypothesis],
                              [t.lab.fields.result, e.result],
                            ].map(([k, v], i) => (
                              <div key={k} className={i === 2 ? "border-l-4 border-volt pl-4" : ""}>
                                <dt className={`mono font-bold ${i === 2 ? "text-volt" : ""}`}>{k}</dt>
                                <dd className="mt-2 text-[17px] leading-snug">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {(milestone || paper) && (
                  <div className={`grid gap-10 md:grid-cols-2 md:gap-8 ${experiments.length ? "mt-[10vh]" : ""}`}>
                    {milestone && (
                      <div className="rise border-t-2 border-ink pt-5">
                        <h2 className="mono font-bold">
                          {c.lineage} — {milestone.year}
                        </h2>
                        <p className="display mt-5 text-[clamp(32px,4vw,64px)] leading-[0.88]">{milestone.title}</p>
                        <p className="lede mt-4 max-w-[40ch]">{milestone.body}</p>
                      </div>
                    )}
                    {paper && (
                      <div className="rise border-t-2 border-ink pt-5">
                        <h2 className="mono font-bold">
                          {c.research} — {paper.year}
                        </h2>
                        <p className="display mt-5 text-[clamp(32px,4vw,64px)] leading-[0.88]">{paper.title}</p>
                        <p className="mono mt-4 opacity-65">{paper.kind}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {quotes.length > 0 && (
            <section data-tone="dark" data-flow="read" className="bg-ink py-[14vh] text-paper">
              <div className="shell">
                <h2 className="mono font-bold text-acid">{c.documents}</h2>
                <ul className="mt-6 border-b-2 border-paper/25">
                  {quotes.map((q) => (
                    <li key={q.source} className="rise grid gap-4 border-t-2 border-paper/25 py-7 md:grid-cols-12 md:gap-8">
                      <blockquote className="md:col-span-7">
                        <p className="lede">“{q.quote}”</p>
                        <cite className="mono mt-3 block not-italic opacity-65">{q.source}</cite>
                      </blockquote>
                      <p className="text-[16px] leading-relaxed text-paper/80 md:col-span-5">{q.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </article>

        <nav data-tone="light" data-flow="read" className="bg-acid pb-[110px] pt-[12vh] text-ink" aria-label={c.next}>
          <div className="shell">
            <CutLink href={casePath(locale, next.id)} big={next.name} small={c.kicker} className="group block" data-cursor={c.cursorNext}>
              <span className="mono font-bold">
                {c.next} — {pad(projectIds.indexOf(next.id) + 1)}/{pad(projectIds.length)}
              </span>
              <span className="display mt-4 flex items-baseline justify-between gap-6 text-[clamp(72px,19vw,360px)] leading-[0.8]">
                <span className="transition-[font-stretch] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:[font-stretch:84%]">{next.name}</span>
                <span className="transition-transform duration-500 group-hover:translate-x-3" aria-hidden>
                  →
                </span>
              </span>
              <span className="lede mt-4 block">{next.tagline}</span>
            </CutLink>

            <div className="mono mt-[10vh] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t-2 border-ink pt-5">
              <span>
                © {new Date().getFullYear()} {identity.name}
              </span>
              <a href={`mailto:${identity.email}?subject=${encodeURIComponent(t.handshake.subject)}`} className="font-bold underline underline-offset-4" data-cursor={t.handshake.cursorCta}>
                {c.write}
              </a>
              <CutLink href={homePath(locale)} big={identity.first} small={t.hud.reel} className="font-bold underline-offset-4 hover:underline">
                {c.back}
              </CutLink>
            </div>
          </div>
        </nav>
      </main>
    </>
  );
}
