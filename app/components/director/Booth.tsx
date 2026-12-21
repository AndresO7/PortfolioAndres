"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { figureOf, readBrief, shotsOf, type Cut } from "../../lib/brief";
import { directorOpener } from "../../lib/director";
import { useT } from "../../lib/i18n";
import { prefersReducedMotion, reel } from "../../lib/reel";
import { sound } from "../../lib/sound";
import { hasWebGL } from "../../lib/webgl";
import { SoundToggle } from "../hud/SoundToggle";
import type { StageState } from "../three/PointStage";
import { Brief } from "./Brief";
import { Film, type Moment } from "./Film";
import { Scan } from "./Scan";
import { Sheet } from "./Sheet";

const PointStage = dynamic(() => import("../three/PointStage"), { ssr: false });

type Phase = "brief" | "scan" | "film" | "sheet";
type Tone = { bg: string; fg: string; tones: [string, string, string] };

const INK = "#0a0a0a";
const PAPER = "#efebe3";
const ACID = "#39ff14";
const VOLT = "#2e36ff";
const SIGNAL = "#ff3b1f";

const TONES = {
  ink: { bg: INK, fg: PAPER, tones: [PAPER, ACID, SIGNAL] },
  paper: { bg: PAPER, fg: INK, tones: [INK, VOLT, SIGNAL] },
  volt: { bg: VOLT, fg: PAPER, tones: [PAPER, ACID, PAPER] },
  acid: { bg: ACID, fg: INK, tones: [INK, VOLT, PAPER] },
} satisfies Record<string, Tone>;

/** Every shot is a hard cut to another colour. */
const REEL: Tone[] = [TONES.ink, TONES.paper, TONES.volt, TONES.ink, TONES.acid, TONES.paper];

/**
 * The editing booth: read a job post, cut a film of the work that answers it,
 * and leave a shot list to act on. One stage of points runs behind all of it.
 */
export default function Booth({
  initial,
  onCut,
  onClose,
}: {
  initial: { cut: Cut; seen: boolean } | null;
  onCut: (cut: Cut | null) => void;
  onClose: () => void;
}) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const live = useMemo(() => hasWebGL(), []);
  const [cut, setCut] = useState<Cut | null>(initial?.cut ?? null);
  const [phase, setPhase] = useState<Phase>(() => (!initial ? "brief" : initial.seen || still ? "sheet" : "film"));
  const [moment, setMoment] = useState<Moment>({ shot: 0, part: "ask" });
  const [text, setText] = useState("");

  const shots = useMemo(() => (cut ? shotsOf(cut.skills) : []), [cut]);
  const title = cut?.title ?? t.director.yourRole;

  // The page behind stops: no scrolling, no focus, no reading by a screen reader.
  useEffect(() => {
    const me = root.current;
    if (!me) return;
    const others = Array.from(document.body.children).filter((el): el is HTMLElement => el instanceof HTMLElement && !el.contains(me));
    const before = others.map((el) => el.inert);
    others.forEach((el) => (el.inert = true));
    reel.lenis?.stop();
    sound.whoosh(0.7);
    return () => {
      others.forEach((el, i) => (el.inert = before[i]));
      if (reel.started) reel.lenis?.start();
      directorOpener()?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Each phase starts at its own top, with focus inside the dialog.
  useEffect(() => {
    root.current?.scrollTo(0, 0);
    if (phase !== "brief") root.current?.focus({ preventScroll: true });
  }, [phase]);

  const run = useCallback(
    (brief: string) => {
      const next = readBrief(brief);
      if (!next.skills.length) return false;
      setCut(next);
      setMoment({ shot: 0, part: "ask" });
      onCut(next);
      // with less motion there is no film to sit through: straight to its shot list
      setPhase(still ? "sheet" : "scan");
      return true;
    },
    [onCut, still],
  );

  const toFilm = useCallback(() => {
    setMoment({ shot: 0, part: "ask" });
    setPhase("film");
  }, []);
  const toSheet = useCallback(() => setPhase("sheet"), []);

  const tone: Tone = phase === "film" && live ? REEL[moment.shot % REEL.length] : phase === "sheet" ? TONES.paper : TONES.ink;
  const skill = shots[Math.min(moment.shot, shots.length - 1)];
  const take = skill ? t.director.skills[skill] : null;

  const stage = useMemo<StageState>(() => {
    if (phase === "scan") return { target: "dust", layout: "under", tones: tone.tones };
    if (phase === "film" && skill && take) {
      return moment.part === "ask"
        ? { target: { word: take.poster }, layout: "full", tones: tone.tones }
        : { target: { figure: figureOf(skill) }, layout: "side", tones: tone.tones };
    }
    return { target: { figure: "statue" }, layout: "side", tones: tone.tones };
  }, [phase, skill, take, moment.part, tone]);

  // On a phone the brief and the shot list need the whole width; the stage stays for the film.
  const stageOnPhone = phase === "film" || phase === "scan";

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t.director.title}
      tabIndex={-1}
      data-lenis-prevent
      data-phase={phase}
      className="booth fixed inset-0 z-[95] overflow-y-auto overflow-x-hidden outline-none"
      style={{ backgroundColor: tone.bg, color: tone.fg, ["--bg" as string]: tone.bg, ["--fg" as string]: tone.fg }}
    >
      <div className={`pointer-events-none fixed inset-0 ${stageOnPhone ? "" : "max-lg:hidden"}`} aria-hidden>
        {live && <PointStage stage={stage} />}
        {!live && phase === "film" && take && moment.part === "ask" && (
          <div className="shell absolute inset-0 flex flex-col justify-center">
            {take.poster.map((line) => (
              <span key={line} className="display whitespace-nowrap text-acid" style={{ fontSize: `min(38svh, ${(165 / line.length).toFixed(1)}vw)` }}>
                {line}
              </span>
            ))}
          </div>
        )}
        {!live && !(phase === "film" && moment.part === "ask") && phase !== "scan" && (
          <div className="absolute inset-x-0 top-[80px] h-[38svh] lg:inset-y-[80px] lg:left-1/2 lg:h-auto">
            <Image src={`/figures/${phase === "film" && skill ? figureOf(skill) : "statue"}.png`} alt="" fill unoptimized className="object-contain" />
          </div>
        )}
      </div>

      <header className="shell sticky top-0 z-10 flex h-[70px] items-center justify-between gap-4" style={{ backgroundColor: phase === "sheet" ? "var(--bg)" : undefined }}>
        <p className="mono min-w-0 truncate">
          <span className="font-bold">{t.director.title}</span>
          {cut && phase !== "brief" && (
            <span className="opacity-80 max-sm:hidden">
              {" "}
              — {t.director.cutFor} {title}
            </span>
          )}
        </p>
        <div className="flex shrink-0 items-center gap-5">
          <SoundToggle t={t} />
          <button type="button" className="mono border-[1.5px] border-current px-3 py-[5px] font-bold" onClick={onClose} data-cursor={t.director.close}>
            {t.director.close}
          </button>
        </div>
      </header>

      {phase === "brief" && <Brief text={text} onText={setText} onRun={run} />}
      {phase === "scan" && cut && <Scan cut={cut} shots={shots} onDone={toFilm} />}
      {phase === "film" && cut && <Film shots={shots} moment={moment} onMoment={setMoment} onEnd={toSheet} />}
      {phase === "sheet" && cut && (
        <Sheet
          cut={cut}
          title={title}
          canPlay={!still}
          onReplay={toFilm}
          onNew={() => {
            onCut(null);
            setCut(null);
            setPhase("brief");
          }}
          onClose={onClose}
        />
      )}
    </div>
  );
}
