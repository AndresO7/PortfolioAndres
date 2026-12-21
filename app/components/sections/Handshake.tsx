"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { identity, type Content } from "../../lib/content";
import { gsap } from "../../lib/gsap";
import { useFitText } from "../../lib/hooks";
import { useLocale, useT } from "../../lib/i18n";
import { prefersReducedMotion, scrollToSection } from "../../lib/reel";
import { DirectorButton } from "../director/Director";
import { SiteLinks } from "../SiteFooter";
import { Letters } from "../Letters";

function CopyEmail({ hs }: { hs: Content["handshake"] }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="chip h-[52px] gap-4 px-5 transition-colors hover:bg-ink hover:text-acid max-sm:w-full max-sm:justify-between"
      onClick={() => {
        navigator.clipboard?.writeText(identity.email).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        });
      }}
      data-cursor={copied ? hs.cursorCopied : hs.copy}
    >
      <span className="normal-case tracking-normal">{identity.email}</span>
      <span className="font-bold">{copied ? hs.copied : hs.copy}</span>
    </button>
  );
}

/** Scene 11 — the handshake, then the end credits. */
export function Handshake() {
  const section = useRef<HTMLElement>(null);
  const fin = useRef<HTMLDivElement>(null);
  const t = useT();
  const locale = useLocale();
  const hs = t.handshake;
  useFitText(fin, 1, undefined, undefined, hs.fin);

  const subject = encodeURIComponent(hs.subject);
  const credits = [
    [hs.credits.directed, identity.name],
    [hs.credits.role, t.profile.role],
    [hs.credits.based, `${t.profile.base} · ${identity.timezone}`],
    [hs.credits.languages, t.profile.languages],
    ...t.credentials.map((c) => [c.kind, c.label]),
    [hs.credits.built, hs.credits.builtValue],
    [hs.credits.set, hs.credits.setValue],
    [hs.credits.shot, hs.credits.shotValue],
  ];

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".hs-q .letter", {
        yPercent: 110,
        duration: 1,
        ease: "expo.out",
        stagger: 0.018,
        scrollTrigger: { trigger: ".hs-q", start: "top 80%" },
      });
      gsap.from(".hs-offer", {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ".hs-offers", start: "top 85%" },
      });
      gsap.utils.toArray<HTMLElement>(".credit").forEach((row) => {
        gsap.from(row, { y: 30, opacity: 0, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: row, start: "top 92%" } });
      });
      gsap.fromTo(
        ".fin-fill",
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { trigger: fin.current, start: "top 95%", end: "bottom 70%", scrub: true } },
      );
    }, section);
    return () => ctx.revert();
  }, [t]);

  return (
    <section id="handshake" ref={section} data-scene="handshake" data-flow="read" className="relative">
      <div data-tone="light" className="hs-light relative bg-acid pb-[12vh] pt-[max(104px,13vh)] text-ink">
        <div className="shell">
          <div className="kicker mb-6">
            <span className="bg-ink px-[10px] py-[1px] font-bold text-acid">11</span>
            <span className="font-bold">{hs.kicker}</span>
            <span className="opacity-80">{hs.question}</span>
          </div>

          <h2 className="hs-q display text-[clamp(54px,min(10.6vw,17.5svh),210px)] leading-[0.84]">
            {hs.words.map((w, i) => (
              <Fragment key={w}>
                <span className={`-mb-[0.1em] -mt-[0.06em] inline-block overflow-hidden pb-[0.1em] pt-[0.14em] align-top ${i === 3 ? "text-paper [-webkit-text-stroke:2px_#0a0a0a]" : ""}`}>
                  <span className="inline-block transition-[font-stretch] duration-500 hover:[font-stretch:125%]">
                    <Letters text={w} />
                  </span>
                </span>
                {i < hs.words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h2>

          <p className="lede mt-7 max-w-[58ch]">{hs.lede}</p>

          <a
            href={`mailto:${identity.email}?subject=${subject}`}
            className="group relative mt-8 flex items-center justify-between gap-6 overflow-hidden border-2 border-ink bg-ink px-5 py-6 text-paper md:px-8"
            data-cursor={hs.cursorCta}
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-[cubic-bezier(.77,0,.18,1)] group-hover:scale-y-100" />
            <span className="display relative text-[clamp(34px,min(5.6vw,10svh),108px)] leading-[0.85] transition-[font-stretch,color] duration-500 group-hover:text-ink group-hover:[font-stretch:110%]">
              {hs.cta}
            </span>
            <span className="display relative text-[clamp(34px,min(5.6vw,10svh),108px)] leading-[0.85] text-acid transition-transform duration-500 group-hover:translate-x-2 group-hover:-rotate-45 group-hover:text-volt">
              →
            </span>
          </a>

          <div className="mt-4 flex flex-wrap gap-3">
            <CopyEmail hs={hs} />
            <a href={identity.github} target="_blank" rel="me noopener" className="chip h-[52px] px-5 font-bold transition-colors hover:bg-ink hover:text-acid">
              GitHub · {identity.githubHandle} ↗
            </a>
            <DirectorButton className="chip h-[52px] px-5 font-bold transition-colors hover:bg-ink hover:text-acid">
              {t.director.open} →
            </DirectorButton>
          </div>

          <ol className="hs-offers mt-[10vh] grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {hs.offers.map((o, i) => (
              <li key={i} className="hs-offer border-t-2 border-ink pt-4">
                <span className="mono-lg block font-bold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-4 text-[clamp(28px,2.4vw,48px)] leading-[0.95]">{o.title}</h3>
                <p className="copy mt-3 leading-[1.42]">{o.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <footer data-tone="dark" className="relative bg-ink pb-[120px] pt-[14vh] text-paper">
        <div className="shell">
          <h2 className="mono-lg mb-10 text-center font-bold text-acid">{hs.creditsTitle}</h2>
          <dl className="mx-auto max-w-[1100px]">
            {credits.map(([k, v], i) => (
              <div key={i} className="credit grid grid-cols-2 items-baseline gap-6 py-2">
                <dt className="mono-lg text-right opacity-80">{k}</dt>
                <dd className="display text-[clamp(22px,2.4vw,40px)] leading-[0.95]">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="relative mt-[14vh] overflow-hidden">
            <div ref={fin} style={{ fontSize: "46vw" }} className="display relative inline-block whitespace-nowrap leading-[0.78]">
              <span className="hollow block" style={{ ["--stroke-color" as string]: "#39ff14", ["--stroke" as string]: "2px" }}>
                {hs.fin}
              </span>
              <span className="fin-fill absolute inset-0 block text-acid" data-ch={hs.fin} aria-hidden />
            </div>
          </div>

          <SiteLinks locale={locale} className="mt-10 border-t-2 border-paper/25 pt-6" />
          <div className="mono mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-paper/25 pt-5">
            <span>© {new Date().getFullYear()} {identity.name}</span>
            <span className="opacity-80">{hs.end}</span>
            <button type="button" className="font-bold hover:text-acid" onClick={() => scrollToSection("title")} data-cursor={hs.cursorRewind}>
              {hs.rewind}
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
}
