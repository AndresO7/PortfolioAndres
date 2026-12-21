import Image from "next/image";
import { content, type Locale } from "../../lib/content";
import { indexJsonLd } from "../../lib/seo";
import { casePath, workPath } from "../../lib/site";
import { CutLink } from "../Cut";
import { PageHud } from "../hud/PageHud";
import { JsonLd } from "../JsonLd";
import { SiteFooter } from "../SiteFooter";
import { SmoothScroll } from "../SmoothScroll";

/** Every project on one page: the parent of the case files, for people in a hurry and for crawlers. */
export function IndexPage({ locale }: { locale: Locale }) {
  const t = content[locale];
  const w = t.work;
  return (
    <>
      <JsonLd data={indexJsonLd(locale)} />
      <SmoothScroll />
      <PageHud locale={locale} here="index" hrefs={{ en: workPath("en"), es: workPath("es") }} />
      <main id="content" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <header data-tone="dark" data-flow="read" className="bg-ink pb-[8vh] pt-[max(120px,15vh)] text-paper">
          <div className="shell">
            <h1 className="display text-[clamp(72px,17vw,340px)] leading-[0.8]">{t.index.title}</h1>
            <p className="lede mt-8 max-w-[56ch]">{t.index.lede}</p>
          </div>
        </header>

        <ol data-tone="dark" data-flow="read" className="bg-ink text-paper">
          {w.projects.map((p, i) => (
            <li key={p.id} className="border-t-2 border-paper/30">
              <CutLink
                href={casePath(locale, p.id)}
                big={p.name}
                small={t.caseFile.kicker}
                className="group block transition-colors duration-300 hover:bg-acid hover:text-ink focus-visible:bg-acid focus-visible:text-ink"
                data-cursor={t.index.open}
              >
                <article className="shell grid items-center gap-x-[4vw] gap-y-4 py-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:py-10">
                  <div>
                    <p className="mono-lg flex flex-wrap gap-x-4 font-bold">
                      <span className="text-acid group-hover:text-ink group-focus-visible:text-ink">{String(i + 1).padStart(2, "0")}</span>
                      <span>{p.year}</span>
                      <span>{p.context}</span>
                    </p>
                    <h2 className="display mt-3 text-[clamp(56px,9.6vw,190px)] leading-[0.82] transition-[font-stretch] duration-500 group-hover:[font-stretch:78%]">
                      {p.name}
                    </h2>
                    <p className="lede mt-4 max-w-[34ch]">{p.tagline}</p>
                    <p className="copy mt-4 max-w-[60ch]">{p.result}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {p.stack.slice(0, 5).map((s) => (
                        <li key={s} className="chip">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink max-md:order-first">
                    <Image
                      src={`/figures/${p.id}.png`}
                      alt={`${p.name}: ${p.figure}`}
                      fill
                      sizes="(min-width: 768px) 42vw, 92vw"
                      // the first one is on screen when the page opens
                      preload={i === 0}
                      className="object-contain transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
                    />
                  </div>
                </article>
              </CutLink>
            </li>
          ))}
        </ol>

        <section data-tone="light" data-flow="read" className="bg-paper py-[12vh] text-ink">
          <div className="shell">
            <h2 className="display text-[clamp(48px,8vw,150px)] leading-[0.86]">{w.alsoBuilt}</h2>
            <ul className="mt-8 border-b-2 border-ink">
              {w.also.map((a) => (
                <li key={a.name} className="grid gap-x-8 gap-y-1 border-t-2 border-ink py-5 md:grid-cols-[1.1fr_1.5fr_1fr] md:items-baseline">
                  <h3 className="display text-[clamp(30px,3.4vw,62px)] leading-[0.95]">{a.name}</h3>
                  <p className="copy">{a.note}</p>
                  <p className="mono md:text-right">{a.stack}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
