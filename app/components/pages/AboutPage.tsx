import Image from "next/image";
import { content, identity, type Locale } from "../../lib/content";
import { aboutJsonLd } from "../../lib/seo";
import { aboutPath, casePath, workPath } from "../../lib/site";
import { CutLink } from "../Cut";
import { PageHud } from "../hud/PageHud";
import { JsonLd } from "../JsonLd";
import { SiteFooter } from "../SiteFooter";
import { SmoothScroll } from "../SmoothScroll";

const heading = "display text-[clamp(40px,6vw,116px)] leading-[0.88]";

/** The person in plain text: what a recruiter, a search engine or an assistant needs to answer "who is this?" */
export function AboutPage({ locale }: { locale: Locale }) {
  const t = content[locale];
  const a = t.about;
  const s = t.profileSection;
  return (
    <>
      <JsonLd data={aboutJsonLd(locale)} />
      <SmoothScroll />
      <PageHud locale={locale} here="about" hrefs={{ en: aboutPath("en"), es: aboutPath("es") }} />
      <main id="content" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <header data-tone="dark" data-flow="read" className="bg-ink pb-[10vh] pt-[max(110px,13vh)] text-paper">
          <div className="shell grid items-end gap-x-[4vw] gap-y-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div>
              <h1 className="display text-[clamp(84px,min(16vw,25svh),340px)] leading-[0.88] text-acid">
                {a.title[0]} <span className="block text-paper">{a.title[1]}</span>
              </h1>
              <p className="lede mt-8 max-w-[44ch]">{a.lede}</p>
            </div>
            <figure className="overflow-hidden border-2 border-paper">
              <Image
                src="/andres-ortiz.webp"
                alt={a.photoAlt}
                width={547}
                height={678}
                sizes="(min-width: 768px) 38vw, 92vw"
                preload
                className="aspect-[4/5] h-auto max-h-[72svh] w-full scale-[1.03] object-cover object-[50%_45%] [clip-path:inset(1.5%)]"
              />
            </figure>
          </div>
          <dl className="shell mt-[7vh] grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [s.role, t.profile.role],
              [s.focus, t.profile.focus],
              [s.base, `${t.profile.base} · ${identity.timezone}`],
              [s.languages, t.profile.languages],
            ].map(([k, v]) => (
              <div key={k} className="border-t-2 border-paper/40 py-4">
                <dt className="mono opacity-80">{k}</dt>
                <dd className="copy mt-1 font-semibold leading-[1.35]">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        <section data-tone="light" data-flow="read" className="bg-paper py-[12vh] text-ink">
          <div className="shell">
            <h2 className={heading}>{a.offersTitle}</h2>
            <ol className="mt-10 grid gap-x-[4vw] gap-y-10 md:grid-cols-2">
              {t.handshake.offers.map((o) => (
                <li key={o.title} className="border-t-2 border-ink pt-5">
                  <h3 className="display text-[clamp(30px,3.1vw,58px)] leading-[0.95]">{o.title}</h3>
                  <p className="copy mt-3 max-w-[56ch]">{o.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section data-tone="volt" data-flow="read" className="bg-volt py-[12vh] text-paper">
          <div className="shell">
            <h2 className={heading}>{a.workTitle}</h2>
            <ul className="mt-10 border-b-2 border-paper">
              {t.work.projects.map((p) => (
                <li key={p.id} className="border-t-2 border-paper">
                  <CutLink
                    href={casePath(locale, p.id)}
                    big={p.name}
                    small={t.caseFile.kicker}
                    className="group grid gap-x-8 gap-y-1 py-5 transition-colors hover:bg-paper hover:text-ink md:grid-cols-[1fr_1.7fr_auto] md:items-baseline md:px-3"
                  >
                    <h3 className="display text-[clamp(32px,3.8vw,72px)] leading-[0.92]">{p.name}</h3>
                    <p className="copy">
                      {p.tagline}. {p.result}
                    </p>
                    <span className="mono-lg font-bold">{p.year}</span>
                  </CutLink>
                </li>
              ))}
            </ul>
            <CutLink
              href={workPath(locale)}
              big={t.site.work}
              small={identity.name}
              className="display mt-8 inline-flex items-center gap-4 bg-ink px-6 py-4 text-[clamp(26px,2.4vw,44px)] leading-none text-acid transition-colors hover:bg-acid hover:text-ink"
            >
              {a.allWork} <span aria-hidden>→</span>
            </CutLink>
          </div>
        </section>

        <section data-tone="dark" data-flow="read" className="bg-ink py-[12vh] text-paper">
          <div className="shell grid gap-x-[4vw] gap-y-[8vh] lg:grid-cols-2">
            <div>
              <h2 className={`${heading} text-acid`}>{a.credentialsTitle}</h2>
              <ul className="mt-8 border-b-2 border-paper/40">
                {t.credentials.map((c) => (
                  <li key={c.label} className="border-t-2 border-paper/40 py-4">
                    <p className="display text-[clamp(28px,2.7vw,50px)] leading-[0.95]">{c.label}</p>
                    <p className="copy mt-1">
                      {c.kind} · {c.note}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={`${heading} text-acid`}>{a.researchTitle}</h2>
              <ul className="mt-8 border-b-2 border-paper/40">
                {t.lab.archiveItems.map((r) => (
                  <li key={r.title} className="border-t-2 border-paper/40 py-4">
                    <p className="lede text-[clamp(20px,1.8vw,32px)]">{r.title}</p>
                    <p className="copy mt-1">
                      {r.kind}
                      {r.year === "—" ? "" : ` · ${r.year}`}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section data-tone="light" data-flow="read" className="bg-paper py-[12vh] text-ink">
          <div className="shell">
            <h2 className={heading}>{a.faqTitle}</h2>
            <dl className="mt-10 border-b-2 border-ink">
              {a.faq.map((f) => (
                <div key={f.q} className="grid gap-x-[4vw] gap-y-3 border-t-2 border-ink py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
                  <dt className="display text-[clamp(28px,2.7vw,50px)] leading-[0.98]">{f.q}</dt>
                  <dd className="lede text-[clamp(18px,1.55vw,28px)] leading-[1.35]">{f.a}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-[9vh] grid gap-x-[4vw] gap-y-3 bg-ink p-6 text-paper md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:p-10">
              <div>
                <h2 className="display text-[clamp(30px,3.1vw,58px)] leading-[0.95] text-acid">{a.bioTitle}</h2>
                <p className="copy mt-2">{a.bioNote}</p>
              </div>
              <p className="lede select-all text-[clamp(18px,1.6vw,29px)] leading-[1.38]">{a.bio}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
