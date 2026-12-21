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
        <div className="sticky top-0 grid h-[100svh] grid-rows-[40svh_1fr] overflow-hidden lg:grid-cols-2 lg:grid-rows-1">
          {/* stage */}
          <div className="relative overflow-hidden bg-ink text-paper">
            <WorkCanvas progress={progress} active={inView} still={{ src: `/figures/${p.id}.png`, alt: p.figure }} />
            <div className="pointer-events-none absolute left-[46px] top-[88px] md:left-[64px] md:top-[100px]">
              <span className="mono block text-acid">
                {w.fig} {pad(active + 1)}
              </span>
              <span className="mono block opacity-70">{p.figure}</span>
            </div>
            <ol className="absolute bottom-[100px] left-[46px] hidden flex-col gap-1 md:left-[64px] lg:flex" aria-label={w.projectsLabel}>
              {projects.map((proj, i) => (
                <li key={proj.id}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    className={`mono flex items-center gap-3 transition-opacity ${i === active ? "opacity-100" : "opacity-60 hover:opacity-100"}`}
                    data-cursor={t.hud.cutTo}
                  >
                    <span className={`inline-block h-[2px] transition-all duration-500 ${i === active ? "w-8 bg-acid" : "w-3 bg-paper"}`} />
                    {pad(i + 1)} {proj.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="absolute bottom-[92px] right-0 top-[92px] hidden w-[2px] bg-paper/15 lg:block">
              <div ref={bar} className="h-full origin-top bg-acid" style={{ transform: "scaleY(0)" }} />
            </div>
          </div>

          {/* case */}
          <div ref={info} data-tone="light" className="shell relative flex flex-col overflow-hidden bg-paper pb-[84px] pt-4 text-ink lg:pb-[104px] lg:pt-[100px] short:pb-[72px] short:pt-[84px]">
            <div className="mono flex items-center justify-between">
              <h2 className="font-bold">{w.title}</h2>
              <span className="font-bold tabular-nums">
                {pad(active + 1)}/{pad(projects.length)}
              </span>
            </div>

            <div key={`${p.id}-${p.tagline}`} className="flex min-h-0 flex-1 flex-col">
              <h3 className="work-name display mt-2 shrink-0 text-[clamp(52px,min(10.5vw,17svh),176px)] leading-[0.8] lg:mt-6 short:mt-4">
                <Letters text={p.name} />
              </h3>
              <div className="shrink-0 overflow-hidden">
                <p className="work-line lede mt-2 max-w-[30ch] lg:mt-5 short:mt-3 short:max-w-none short:text-[22px]">{p.tagline}</p>
              </div>
              <div className="shrink-0 overflow-hidden">
                <p className="work-line mono mt-2 flex flex-wrap gap-x-4 gap-y-1 opacity-70 lg:mt-4 short:mt-2">
                  <span>{p.year}</span>
                  <span>{p.context}</span>
                  <span className="hidden sm:inline">{p.state}</span>
                </p>
              </div>

              <div className="mt-auto grid shrink-0 gap-x-8 gap-y-4 pt-3 sm:grid-cols-2 lg:pt-5">
                <div className="hidden overflow-hidden sm:block">
                  <div className="work-line">
                    <span className="mono block font-bold">{w.problem}</span>
                    <p className="mt-1 text-[14px] leading-snug lg:text-[15px] short:text-[14px]">{p.problem}</p>
                  </div>
                </div>
                <div className="hidden overflow-hidden lg:block short:hidden">
                  <div className="work-line">
                    <span className="mono block font-bold">{w.architecture}</span>
                    <p className="mt-1 text-[15px] leading-snug">{p.architecture}</p>
                  </div>
                </div>
                <div className="hidden overflow-hidden sm:block">
                  <div className="work-line">
                    <span className="mono block font-bold">{w.result}</span>
                    <p className="mt-1 text-[14px] leading-snug lg:text-[15px] short:text-[14px]">{p.result}</p>
                  </div>
                </div>
                <div className="overflow-hidden max-lg:sm:col-span-2 short:col-span-2">
                  <div className="work-line border-l-4 border-volt pl-3">
                    <span className="mono block font-bold text-volt">{w.learned}</span>
                    <p className="display mt-1 text-[clamp(22px,2.2vw,34px)] leading-[0.95]">{p.learning}</p>
                  </div>
                </div>
              </div>

              <div className="shrink-0 overflow-hidden">
                <ul className="work-line mt-4 hidden flex-wrap items-center gap-2 sm:flex lg:mt-5 short:hidden">
                  {p.stack.slice(0, 5).map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="work-line mt-3 flex shrink-0 gap-2">
                <CutLink
                  href={casePath(locale, p.id)}
                  big={p.name}
                  small={t.caseFile.kicker}
                  className="chip h-[44px] flex-1 justify-between border-ink bg-ink px-4 font-bold text-paper transition-colors hover:border-volt hover:bg-volt"
                >
                  {w.caseFile} <span aria-hidden>→</span>
                </CutLink>
                {p.link && (
                  <a href={p.link.href} target="_blank" rel="noopener" className="chip h-[44px] px-4 transition-colors hover:bg-ink hover:text-paper" data-cursor="Repo ↗">
                    {w.repository}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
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
                <span className="mono opacity-70">{pad(i + 1)}</span>
                <h3 className="display text-[clamp(30px,3.6vw,58px)] leading-[0.9] transition-[font-stretch] duration-500 group-hover:[font-stretch:110%]">
                  {a.name}
                </h3>
                <span className="col-start-2 text-[15px] leading-snug md:col-start-auto md:text-[17px]">{a.note}</span>
                <span className="mono col-start-2 opacity-70 group-hover:text-acid group-hover:opacity-100 md:col-start-auto md:text-right">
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
