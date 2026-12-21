"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";
import { useInView, usePinProgress } from "../../lib/hooks";
import { useLocale, useT } from "../../lib/i18n";
import { prefersReducedMotion, reel, scrollToSection, shotY } from "../../lib/reel";
import { casePath } from "../../lib/site";
import { sound } from "../../lib/sound";
import { CutLink } from "../Cut";
import { Letters } from "../Letters";

const WorkCanvas = dynamic(() => import("../three/WorkCanvas"), { ssr: false });

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Scene 05 — selected work. The section pins; each sixth of the scroll hands
 * the stage to one project: a procedural 3D figure on the left, the case on
 * the right.
 */
export function Work() {
  const section = useRef<HTMLElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const inView = useInView(section, "0px");
  const t = useT();
  const locale = useLocale();
  const w = t.work;
  const projects = w.projects;

  const progress = usePinProgress(section, (p) => {
    const i = Math.min(projects.length - 1, Math.floor(p * projects.length));
    if (bar.current) bar.current.style.transform = `scaleY(${p})`;
    if (i !== activeRef.current) {
      activeRef.current = i;
      sound.cut();
      setActive(i);
    }
  });

  useEffect(() => {
    if (prefersReducedMotion() || !info.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".work-name .letter",
        { scaleY: 0, fontStretch: "125%" },
        { scaleY: 1, fontStretch: "62%", duration: 0.9, ease: "expo.out", stagger: 0.04, clearProps: "fontStretch" },
      );
      gsap.fromTo(
        ".work-line",
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: 0.1 },
      );
    }, info);
    return () => ctx.revert();
  }, [active, t]);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = shotY(el, i, projects.length);
    if (reel.lenis) reel.lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y });
  };

  const p = projects[active];

  return (
    <>
      <section
        id="work"
        ref={section}
        data-scene="work"
        data-tone="dark"
        className="relative bg-ink"
        style={{ height: `${projects.length * 95 + 100}vh` }}
      >
        <div className="sticky top-0 grid h-[100svh] grid-rows-[35svh_1fr] overflow-hidden lg:grid-cols-2 lg:grid-rows-1">
          {/* stage */}
          <div className="relative overflow-hidden bg-ink text-paper">
            <WorkCanvas progress={progress} active={inView} still={{ src: `/figures/${p.id}.png`, alt: p.figure }} />
            <p className="mono pointer-events-none absolute left-[46px] right-6 top-[80px] md:left-[64px] md:top-[100px]">
              <span className="font-bold text-acid">
                {w.fig} {pad(active + 1)}
              </span>{" "}
              <span>{p.figure}</span>
            </p>
            <ol className="absolute bottom-[96px] left-[46px] hidden flex-col md:left-[64px] lg:flex" aria-label={w.projectsLabel}>
              {projects.map((proj, i) => (
                <li key={proj.id}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === active ? "true" : undefined}
                    className={`display flex items-center gap-3 py-[5px] text-[clamp(20px,min(1.6vw,3svh),34px)] leading-none transition-colors ${
                      i === active ? "text-acid" : "text-paper/75 hover:text-paper"
                    }`}
                    data-cursor={t.hud.cutTo}
                  >
                    <span className={`inline-block h-[4px] transition-all duration-500 ${i === active ? "w-9 bg-acid" : "w-3 bg-paper/75"}`} />
                    {proj.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="absolute bottom-[92px] right-0 top-[92px] hidden w-[2px] bg-paper/15 lg:block">
              <div ref={bar} className="h-full origin-top bg-acid" style={{ transform: "scaleY(0)" }} />
            </div>
          </div>

          {/* case */}
          <div ref={info} data-tone="light" className="shell relative flex flex-col overflow-hidden bg-paper pb-[84px] pt-4 text-ink lg:pb-[88px] lg:pt-[96px] short:pb-[72px] short:pt-[84px]">
            <div className="mono-lg flex items-center justify-between font-bold">
              <h2>{w.title}</h2>
              <span className="tabular-nums">
                {pad(active + 1)}/{pad(projects.length)}
              </span>
            </div>

            <div key={`${p.id}-${p.tagline}`} className="case-panel flex min-h-0 flex-1 flex-col">
              <h3 className="work-name display mt-2 shrink-0 text-[clamp(52px,min(10vw,14.5svh),190px)] leading-[0.8] lg:mt-5 short:mt-3">
                <Letters text={p.name} />
              </h3>
              <div className="shrink-0 overflow-hidden">
                <p className="work-line lede mt-2 max-w-[34ch] text-[clamp(20px,min(2vw,3.4svh),36px)] lg:mt-3 short:mt-2 short:max-w-none short:text-[clamp(20px,1.8vw,26px)]">{p.tagline}</p>
              </div>

              <dl className="case-facts mt-3 grid shrink-0 gap-x-5 border-y-2 border-ink py-[10px] sm:grid-cols-[auto_1fr_1.2fr] lg:mt-4 short:mt-3 short:py-2">
                {[
                  [t.caseFile.year, p.year],
                  [t.caseFile.context, p.context],
                  [t.caseFile.state, p.state],
                ].map(([k, v], i) => (
                  <div key={k} className={i === 0 ? "" : i === 1 ? "sm:border-l-2 sm:border-ink/25 sm:pl-5" : "hidden sm:block sm:border-l-2 sm:border-ink/25 sm:pl-5"}>
                    <dt className="mono opacity-80 max-sm:sr-only">{k}</dt>
                    <dd className="case-copy font-semibold leading-[1.25]">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-auto grid shrink-0 gap-x-8 gap-y-4 pt-4 sm:grid-cols-2 short:gap-y-3 short:pt-3">
                {[
                  [w.problem, p.problem, "hidden sm:block"],
                  [w.architecture, p.architecture, "hidden lg:block short:hidden"],
                  [w.result, p.result, "max-sm:[@media(max-height:830px)]:hidden"],
                ].map(([k, v, show]) => (
                  <div key={k} className={`overflow-hidden ${show}`}>
                    <div className="work-line">
                      <h4 className="mono font-bold">{k}</h4>
                      <p className="case-copy mt-1">{v}</p>
                    </div>
                  </div>
                ))}
                <div className="overflow-hidden max-lg:sm:col-span-2 short:col-span-2">
                  <div className="work-line border-l-[5px] border-volt pl-4">
                    <h4 className="mono font-bold text-volt">{w.learned}</h4>
                    <p className="display mt-1 text-[clamp(23px,min(2vw,3.3svh),42px)] leading-[0.95]">{p.learning}</p>
                  </div>
                </div>
              </div>

              <div className="shrink-0 overflow-hidden">
                <ul className="work-line mt-4 hidden flex-wrap items-center gap-2 sm:flex short:hidden">
                  {p.stack.slice(0, 5).map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="work-line mt-4 flex shrink-0 gap-2 short:mt-3">
                <CutLink
                  href={casePath(locale, p.id)}
                  big={p.name}
                  small={t.caseFile.kicker}
                  className="chip h-[52px] flex-1 justify-between gap-2 whitespace-nowrap border-ink bg-ink px-5 font-bold max-sm:px-3 text-paper transition-colors hover:border-volt hover:bg-volt short:h-[46px]"
                >
                  {w.caseFile} <span aria-hidden>→</span>
                </CutLink>
                {p.link && (
                  <a href={p.link.href} target="_blank" rel="noopener" className="chip h-[52px] whitespace-nowrap px-5 font-bold transition-colors hover:bg-ink hover:text-paper max-sm:px-3 short:h-[46px]" data-cursor="Repo ↗">
                    {w.repository}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        <style>{`
          /* sized by the shorter side: this panel has to hold the whole case without scrolling */
          .case-copy { font-weight: 450; font-size: clamp(15px, min(1.02vw, 1.86svh), 21px); line-height: 1.38; text-wrap: pretty; }
          .case-facts .case-copy { font-weight: 650; }
        `}</style>
      </section>

      <section id="also" data-scene="work" data-tone="light" data-flow="read" className="relative bg-paper pb-[14vh] pt-[12vh] text-ink">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-ink pb-4">
            <h2 className="display text-[clamp(48px,8vw,140px)]">{w.alsoBuilt}</h2>
            <button type="button" className="mono font-bold underline-offset-4 hover:underline" onClick={() => scrollToSection("work")}>
              {w.back}
            </button>
          </div>
          <ul>
            {w.also.map((a, i) => (
              <li
                key={a.name}
                className="group grid grid-cols-[40px_1fr] items-baseline gap-x-4 gap-y-1 border-b-2 border-ink py-5 transition-colors duration-300 hover:bg-ink hover:text-paper md:grid-cols-[60px_1.1fr_1.4fr_1fr] md:px-2"
              >
                <span className="mono opacity-80">{pad(i + 1)}</span>
                <h3 className="display text-[clamp(30px,3.6vw,58px)] leading-[0.9] transition-[font-stretch] duration-500 group-hover:[font-stretch:110%]">
                  {a.name}
                </h3>
                <span className="copy col-start-2 leading-[1.35] md:col-start-auto">{a.note}</span>
                <span className="mono col-start-2 opacity-80 group-hover:text-acid group-hover:opacity-100 md:col-start-auto md:text-right">
                  {a.stack}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
