"use client";

import { useEffect, useRef, useState } from "react";
import { sceneIds, type Locale } from "../lib/content";
import { openDirector, useDirectorOpen } from "../lib/director";
import { ScrollTrigger } from "../lib/gsap";
import { setLocale, syncLocaleToPath, useLocale, useT } from "../lib/i18n";
import { pause, SECONDS_PER_SCREEN, togglePlay, usePlaying } from "../lib/player";
import { BEAT_MS, reel, scrollToSection, when } from "../lib/reel";
import { aboutPath, casePath, homePath, LOCALE_NAMES, workPath } from "../lib/site";
import { sound } from "../lib/sound";
import { cut, CutLink } from "./Cut";
import { DirectorButton } from "./director/Director";
import { LangToggle } from "./hud/LangToggle";
import { SoundToggle } from "./hud/SoundToggle";
import { Timeline } from "./hud/Timeline";
import { useHudTones } from "./hud/useHudTones";

const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
const timecodeOf = (seconds: number) =>
  `${pad(seconds / 3600)}:${pad((seconds / 60) % 60)}:${pad(seconds % 60)}:${pad((seconds % 1) * 60)}`;

/** These take over from playback, the way touching a player's controls does. */
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape", "Tab"]);

/**
 * The viewfinder over the whole reel, and its player: play / pause, a
 * scroll-driven timecode, a scrubber cut into scenes, a measured FPS counter, a
 * 128 BPM beat, the current scene and the language switch. The per-frame parts
 * are written straight to the DOM from one rAF loop.
 */
export function Hud() {
  const t = useT();
  const locale = useLocale();
  const playing = usePlaying();
  const directing = useDirectorOpen();
  const timecode = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLSpanElement>(null);
  const fps = useRef<HTMLSpanElement>(null);
  const sceneNum = useRef<HTMLSpanElement>(null);
  const sceneLabel = useRef<HTMLSpanElement>(null);
  const beats = useRef<HTMLSpanElement[]>([]);
  const hudRoot = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const labels = useRef(t);
  const relabel = useRef(true);
  const scene = useRef(0);
  const [visible, setVisible] = useState(false);
  const [menu, setMenu] = useState(false);
  useHudTones(hudRoot);

  useEffect(() => when("start", () => setVisible(true)), []);
  useEffect(() => syncLocaleToPath(), []);

  useEffect(() => {
    labels.current = t;
    relabel.current = true;
  }, [t]);

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let lastFpsAt = performance.now();
    let lastScene = -1;
    let lastSceneId = "";
    let lastBeat = -1;
    let sections: HTMLElement[] = [];
    let sectionsAt = 0;

    const loop = (now: number) => {
      frames++;
      if (now - lastFpsAt >= 500) {
        const measured = (frames * 1000) / (now - lastFpsAt);
        frames = 0;
        lastFpsAt = now;
        if (fps.current) fps.current.textContent = `${pad(Math.min(120, measured))} FPS`;
      }

      if (timecode.current) timecode.current.textContent = timecodeOf((reel.scrollY / window.innerHeight) * SECONDS_PER_SCREEN);

      const beat = Math.floor(now / BEAT_MS) % 4;
      if (beat !== lastBeat) {
        lastBeat = beat;
        beats.current.forEach((b, i) => (b.dataset.on = i === beat ? "1" : "0"));
      }

      if (now - sectionsAt > 1000) {
        sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
        sectionsAt = now;
        if (total.current && reel.lenis) {
          total.current.textContent = `/ ${timecodeOf((reel.lenis.limit / window.innerHeight) * SECONDS_PER_SCREEN).slice(3, 8)}`;
        }
      }
      const mid = window.innerHeight * 0.5;
      let current = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= mid) current = i;
      });
      if ((current !== lastScene || relabel.current) && sections[current]) {
        lastScene = current;
        relabel.current = false;
        const id = sections[current].dataset.scene as (typeof sceneIds)[number];
        // "work" spans two sections; only a new scene id gets the camcorder beep
        if (lastSceneId && id !== lastSceneId) sound.scene();
        lastSceneId = id;
        const idx = sceneIds.indexOf(id);
        if (idx >= 0) {
          scene.current = idx;
          if (sceneNum.current) sceneNum.current.textContent = pad(idx + 1);
          if (sceneLabel.current) sceneLabel.current.textContent = `— ${labels.current.scenes[id]}`;
        }
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Scrolling by hand takes over from playback.
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => SCROLL_KEYS.has(e.key) && !(e.target as Element).closest?.("[data-play]") && pause();
    window.addEventListener("wheel", pause, { passive: true });
    window.addEventListener("touchmove", pause, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", pause);
      window.removeEventListener("touchmove", pause);
      window.removeEventListener("keydown", onKey);
    };
  }, [playing]);

  // ← and → jump between scenes, like chapter keys on a player.
  useEffect(() => {
    if (!visible || menu || directing) return;
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if ((e.target as Element).closest?.("input, textarea, select, [contenteditable], pre")) return;
      const next = scene.current + dir;
      if (next < 0 || next >= sceneIds.length) return;
      e.preventDefault();
      pause();
      scrollToSection(sceneIds[next]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, menu, directing]);

  const openedOnce = useRef(false);
  useEffect(() => {
    const page = document.getElementById("content");
    if (openedOnce.current) sound.whoosh(0.6);
    if (menu) {
      openedOnce.current = true;
      pause();
      reel.lenis?.stop();
      closer.current?.focus({ preventScroll: true });
    } else if (openedOnce.current) {
      if (reel.started) reel.lenis?.start();
      opener.current?.focus({ preventScroll: true });
    }
    if (page) page.inert = menu;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (page) page.inert = false;
    };
  }, [menu]);

  const go = (id: string) => {
    setMenu(false);
    requestAnimationFrame(() => scrollToSection(id));
  };

  /**
   * Cut to the other language behind an acid wipe. Copy changes length, so the
   * page is re-measured and scrolled back to the same point of the same scene.
   */
  const switchTo = (next: Locale) => {
    const anchor = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]")).find(
      (s) => s.getBoundingClientRect().bottom > 0,
    );
    const into = anchor ? -anchor.getBoundingClientRect().top : 0;
    pause();
    cut({
      big: next.toUpperCase(),
      small: LOCALE_NAMES[next],
      act: () => {
        setLocale(next);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            if (!anchor) return;
            const y = anchor.getBoundingClientRect().top + window.scrollY + into;
            if (reel.lenis) reel.lenis.scrollTo(y, { immediate: true, force: true });
            else window.scrollTo(0, y);
          }),
        );
      },
    });
  };

  const hrefs = { en: homePath("en"), es: homePath("es") };

  return (
    <>
      <div
        ref={hudRoot}
        // readouts, not content: keep timecodes out of search snippets
        data-nosnippet
        className={`hud pointer-events-none fixed inset-0 z-[80] transition-opacity duration-700 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        inert={!visible || menu}
      >
        <div className="letterbox top-0" data-bar="top" data-on="0" aria-hidden />
        <div className="letterbox bottom-0" data-bar="bottom" data-on="0" aria-hidden />

        <div className="hud-c absolute left-0 top-0" data-corner="tl" data-tone="dark">
          <span className="crop tl" style={{ top: 20, left: 20 }} />
          <div className="absolute left-[46px] top-[32px] flex items-center gap-6 whitespace-nowrap md:left-[64px] md:gap-8">
            <span className="mono flex items-center gap-[10px] font-bold">
              <span className="rec-dot inline-block h-[9px] w-[9px] rounded-full bg-signal max-md:hidden" aria-hidden />
              Andres Ortiz
            </span>
            <span className="mono hidden opacity-80 lg:inline">{t.hud.reel}</span>
          </div>
        </div>

        <div className="hud-c absolute inset-x-0 top-0 max-xl:hidden" data-corner="tc" data-tone="dark">
          {/* its own ground: the stage under it can be half ink, half paper */}
          <DirectorButton className="mono pointer-events-auto absolute left-1/2 top-[27px] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap border-2 border-acid bg-ink px-4 py-[4px] font-bold text-acid transition-colors hover:bg-acid hover:text-ink">
            {t.director.heroKicker} {t.director.open}
          </DirectorButton>
        </div>

        <div className="hud-c absolute right-0 top-0" data-corner="tr" data-tone="dark">
          <span className="crop tr" style={{ top: 20, right: 20 }} />
          <div className="absolute right-[42px] top-[28px] flex items-center gap-3 whitespace-nowrap md:right-[64px] md:gap-5">
            <LangToggle locale={locale} hrefs={hrefs} onPick={switchTo} label={t.lang.label} />
            <span className="mono hidden font-bold md:inline" aria-hidden>
              <span ref={sceneNum}>01</span>{" "}
              <span ref={sceneLabel}>— {t.scenes.title}</span>
            </span>
            <button
              ref={opener}
              type="button"
              onClick={() => setMenu(true)}
              className="hud-button mono pointer-events-auto flex items-center gap-2 border-[1.5px] border-current px-[10px] py-[3px] font-bold transition-colors"
              data-cursor={t.hud.cursorIndex}
              aria-label={t.hud.openIndex}
              aria-expanded={menu}
            >
              {t.hud.menu}
              <span className="flex flex-col gap-[3px]" aria-hidden>
                <i className="block h-[2px] w-[14px] bg-current" />
                <i className="block h-[2px] w-[14px] bg-current" />
              </span>
            </button>
          </div>
        </div>

        <div className="hud-c absolute bottom-0 left-0 right-0" data-corner="bl" data-tone="dark">
          <span className="crop bl" style={{ bottom: 20, left: 20 }} />
          <div className="absolute bottom-[26px] left-[42px] flex items-center gap-1 whitespace-nowrap md:left-[60px] md:gap-6">
            <button
              type="button"
              onClick={togglePlay}
              className="mono pointer-events-auto flex h-9 min-w-11 items-center gap-[10px] px-1 font-bold"
              aria-label={playing ? t.hud.pause : t.hud.play}
              data-cursor={playing ? t.hud.pause : t.hud.play}
              data-play
            >
              <span className={`play-icon ${playing ? "is-playing" : ""}`} aria-hidden />
              <span className="hidden sm:inline">{playing ? t.hud.pause : t.hud.play}</span>
            </button>
            <span className="mono tabular-nums" aria-hidden>
              <span ref={timecode} className="font-bold">
                00:00:00:00
              </span>{" "}
              <span ref={total} className="hidden opacity-80 md:inline" />
            </span>
            <span ref={fps} className="mono hidden opacity-80 tabular-nums lg:inline" aria-hidden>
              60 FPS
            </span>
          </div>
          <Timeline t={t} />
        </div>

        <div className="hud-c absolute bottom-0 right-0" data-corner="br" data-tone="dark">
          <span className="crop br" style={{ bottom: 20, right: 20 }} />
          <div className="absolute bottom-[26px] right-[46px] flex items-center gap-4 whitespace-nowrap md:right-[64px] md:gap-7">
            <SoundToggle t={t} />
            <span className="hidden gap-[5px] sm:flex" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  ref={(el) => {
                    if (el) beats.current[i] = el;
                  }}
                  className="beat inline-block h-[10px] w-[10px] border-[1.5px] border-current"
                />
              ))}
            </span>
          </div>
        </div>
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.hud.index}
        inert={!menu}
        data-lenis-prevent
        className={`fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-acid text-ink transition-[clip-path] duration-700 ease-[cubic-bezier(.77,0,.18,1)] ${
          menu ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="shell flex items-center justify-between gap-6 pt-[30px]">
          <span className="mono font-bold">{t.hud.index}</span>
          <div className="flex items-center gap-6">
            <div className="lang-menu">
              <LangToggle locale={locale} hrefs={hrefs} onPick={switchTo} label={t.lang.label} />
            </div>
            <button ref={closer} type="button" className="mono font-bold" onClick={() => setMenu(false)} data-cursor={t.hud.cursorClose}>
              {t.hud.close}
            </button>
          </div>
        </div>
        <div className="shell mt-6 grid flex-1 content-center gap-x-14 gap-y-8 pb-10 md:grid-cols-[1fr_clamp(220px,24vw,360px)]">
          <nav aria-label={t.hud.index}>
            <ol>
              {sceneIds.map((id, i) => (
                <li key={id} className="border-t-2 border-ink last:border-b-2">
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(id);
                    }}
                    className="group flex w-full items-baseline gap-6 py-[0.35vh] text-left transition-colors hover:bg-ink hover:text-acid"
                    data-cursor={t.hud.cutTo}
                  >
                    <span className="mono w-10 shrink-0 pl-2">{pad(i + 1)}</span>
                    <span className="display text-[clamp(26px,5.8vh,76px)] leading-[0.95] transition-[font-stretch] duration-500 group-hover:[font-stretch:125%]">
                      {t.scenes[id]}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-label={t.hud.cases} className="md:self-end">
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                openDirector();
              }}
              className="display mb-8 block w-full bg-ink px-4 py-4 text-left text-[30px] leading-[0.92] text-acid transition-colors hover:bg-paper hover:text-ink"
              data-cursor={t.director.cursorOpen}
            >
              <span className="mono mb-2 block font-bold">{t.director.heroKicker}</span>
              {t.director.open}&nbsp;→
            </button>
            <ul className="mb-8 grid grid-cols-2 gap-2">
              {[
                [aboutPath(locale), t.site.about],
                [workPath(locale), t.site.work],
              ].map(([href, label]) => (
                <li key={href}>
                  <CutLink
                    href={href}
                    big={label}
                    small={t.hud.reel}
                    className="display block border-2 border-ink px-3 py-3 text-[24px] leading-none transition-colors hover:bg-ink hover:text-acid"
                  >
                    {label}
                  </CutLink>
                </li>
              ))}
            </ul>
            <p className="mono mb-2 font-bold">{t.hud.cases}</p>
            <ul className="border-b-2 border-ink">
              {t.work.projects.map((p) => (
                <li key={p.id} className="border-t-2 border-ink">
                  <CutLink
                    href={casePath(locale, p.id)}
                    big={p.name}
                    small={t.caseFile.kicker}
                    className="flex items-baseline justify-between gap-4 px-2 py-2 transition-colors hover:bg-ink hover:text-acid"
                  >
                    <span className="display text-[24px] leading-none">{p.name}</span>
                    <span className="mono">{p.year}</span>
                  </CutLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
