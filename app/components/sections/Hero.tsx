"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { useFitText, useInView, usePinProgress } from "../../lib/hooks";
import { identity } from "../../lib/content";
import { useT } from "../../lib/i18n";
import { prefersReducedMotion, reel, when } from "../../lib/reel";
import { sound } from "../../lib/sound";
import { DirectorButton } from "../director/Director";
import { Letters } from "../Letters";

/** Close to what useFitText settles on: what shows before it runs, or without JavaScript. */
const ROW_SIZE = "min(31vw, calc((86svh - 200px) / 1.6))";

const HeroCanvas = dynamic(() => import("../three/HeroCanvas"), { ssr: false });

/** Scene 01 — the name as a poster, with the statue standing in front of it. */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const rowA = useRef<HTMLDivElement>(null);
  const rowB = useRef<HTMLDivElement>(null);
  const ghostA = useRef<HTMLSpanElement>(null);
  const ghostB = useRef<HTMLSpanElement>(null);
  const meta = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const progress = usePinProgress(section);
  const inView = useInView(section, "0px");
  const t = useT();
  const profile = { ...identity, ...t.profile };

  // Both rows fill the width, but never so tall that they collide around the statue.
  const maxRow = () => (window.innerHeight - 200 - window.innerHeight * 0.14) / 1.6;
  useFitText(rowA, 1, ghostA, maxRow);
  useFitText(rowB, 1, ghostB, maxRow);

  // Intro: letters arrive flat and wide, then snap tall and condensed.
  useEffect(() => {
    const rows = [rowA.current, rowB.current];
    const letters = rows.map((r) => r?.querySelectorAll<HTMLElement>(".letter") ?? []);
    const metaLines = meta.current?.querySelectorAll(":scope > div > *") ?? [];
    if (prefersReducedMotion()) return;
    gsap.set([...letters[0], ...letters[1]], { scaleY: 0, fontStretch: "125%" });
    gsap.set(metaLines, { yPercent: 110 });
    return when("start", () => {
      const tl = gsap.timeline({ delay: 0.25 });
      tl.to(letters[0], { scaleY: 1, fontStretch: "62%", duration: 1.25, ease: "expo.out", stagger: 0.055 })
        .to(letters[1], { scaleY: 1, fontStretch: "62%", duration: 1.25, ease: "expo.out", stagger: 0.055 }, 0.18)
        .to(metaLines, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0.7)
        .add(() => gsap.set([...letters[0], ...letters[1]], { clearProps: "fontStretch" }));
    });
  }, []);

  // Scroll: rows pull apart and widen, skewing with scroll velocity.
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    let skew = 0;
    const loop = () => {
      const p = progress.current;
      skew += (reel.velocity * -0.25 - skew) * 0.12;
      const s = Math.max(-12, Math.min(12, skew));
      const stretch = 62 + p * 63;
      if (rowA.current) {
        rowA.current.style.transform = `translate3d(${-p * 42}vw, ${-p * 6}vh, 0) skewX(${s}deg)`;
        rowA.current.style.fontStretch = `${stretch}%`;
      }
      if (rowB.current) {
        rowB.current.style.transform = `translate3d(${p * 42}vw, ${p * 6}vh, 0) skewX(${s}deg)`;
        rowB.current.style.fontStretch = `${stretch}%`;
      }
      if (section.current) section.current.style.setProperty("--meta", String(1 - Math.min(1, p * 2.2)));
      // gone means gone: nothing invisible left to click
      if (ticket.current) ticket.current.style.visibility = p > 0.45 ? "hidden" : "";
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, progress]);

  return (
    <section
      id="title"
      ref={section}
      data-scene="title"
      data-tone="dark"
      className="relative h-[240vh] bg-ink"
      // hit the statue and the tape loses tracking
      onPointerDown={() => {
        reel.glitch = 1;
        sound.cut();
      }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="shell absolute inset-x-0 top-[max(96px,11vh)]" aria-hidden>
          <div ref={rowA} style={{ fontSize: ROW_SIZE }} className="display relative origin-left whitespace-nowrap text-paper will-change-transform">
            <Letters text={profile.first} />
            <span ref={ghostA} data-ch={profile.first} className="invisible absolute left-0 top-0 [font-stretch:62%]" />
          </div>
        </div>

        <div className="shell absolute inset-x-0 bottom-[128px] md:bottom-[max(100px,11vh)]" aria-hidden>
          <div ref={rowB} style={{ fontSize: ROW_SIZE }} className="display relative origin-right whitespace-nowrap text-right text-paper will-change-transform">
            <Letters text={profile.last} />
            <span ref={ghostB} data-ch={profile.last} className="invisible absolute right-0 top-0 [font-stretch:62%]" />
          </div>
        </div>

        <div className="absolute inset-0">
          <HeroCanvas progress={progress} active={inView} rings={t.hero.rings} />
        </div>

        <div
          ref={meta}
          style={{ opacity: "var(--meta, 1)" }}
          className="hero-meta pointer-events-none absolute inset-x-0 flex items-start justify-between gap-6 px-[var(--gutter)] md:px-[64px]"
        >
          <div className="overflow-hidden">
            <h1 className="md:max-w-[34vw]">
              <span className="sr-only">{profile.name} — </span>
              <span className="display block text-[clamp(24px,2.7vw,56px)] leading-[0.94] text-acid">{profile.role}</span>
              <span className="sr-only">. </span>
              <span className="copy mt-2 block leading-[1.3] max-md:hidden">{profile.focus}</span>
            </h1>
          </div>
          <div className="overflow-hidden text-right">
            <div>
              <span className="display block text-[clamp(20px,1.9vw,38px)] leading-[0.94]">{profile.base}</span>
              <span className="copy mt-2 block leading-[1.3] max-md:hidden">
                {profile.timezone} · ES / EN
              </span>
            </div>
          </div>
        </div>
        <div
          ref={ticket}
          // never fully opaque: Chromium can cut a mirrored hole in a canvas that lies under an opaque box
          style={{ opacity: "calc(var(--meta, 1) * 0.999)" }}
          className="absolute max-md:inset-x-[var(--gutter)] max-md:bottom-[calc(136px+31vw)] md:bottom-[max(104px,11.6vh)] md:left-[64px] md:w-[clamp(250px,22vw,420px)]"
        >
          <DirectorButton className="ticket block w-full bg-acid p-4 text-left text-ink hover:bg-paper md:p-5">
            <span className="mono-lg block font-bold">{t.director.heroKicker}</span>
            <span className="copy mt-1 block font-medium leading-[1.25] max-md:hidden">{t.director.heroLine}</span>
            <span className="display mt-1 flex items-end justify-between gap-4 text-[clamp(28px,2.7vw,54px)] leading-[0.92] md:mt-3">
              {t.director.open}
              <span className="ticket-arrow" aria-hidden>
                →
              </span>
            </span>
          </DirectorButton>
        </div>
      </div>

      <style>{`
        /* a phone has no room beside the statue: the same facts go under the name */
        .hero-meta { bottom: 70px; }
        @media (min-width: 768px) { .hero-meta { bottom: auto; top: 50%; transform: translateY(-62%); } }
      `}</style>
    </section>
  );
}
