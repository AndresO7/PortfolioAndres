"use client";

import { useEffect, useRef, useState } from "react";
import { projectOf } from "../../lib/brief";
import type { SkillId } from "../../lib/content";
import { useLocale, useT } from "../../lib/i18n";
import { BEAT_MS } from "../../lib/reel";
import { casePath } from "../../lib/site";
import { sound } from "../../lib/sound";
import { CutLink } from "../Cut";

/** Where the film is: which shot, and whether it is asking or answering. */
export type Moment = { shot: number; part: "ask" | "proof" };

// cut to the beat: one bar for the question, two and a half for the answer
const ASK_S = (5 * BEAT_MS) / 1000;
const SHOT_S = (15 * BEAT_MS) / 1000;

const at = (seconds: number, count: number): Moment => {
  const shot = Math.min(count - 1, Math.floor(seconds / SHOT_S));
  return { shot, part: seconds - shot * SHOT_S < ASK_S ? "ask" : "proof" };
};

/**
 * Step three: the film. Each requirement fills the frame, then turns into the
 * project that answers it. It plays by itself and takes a player's controls.
 */
export function Film({ shots, moment, onMoment, onEnd }: { shots: SkillId[]; moment: Moment; onMoment: (m: Moment) => void; onEnd: () => void }) {
  const t = useT();
  const d = t.director;
  const locale = useLocale();
  const [playing, setPlaying] = useState(true);
  const clock = useRef(0);
  const shown = useRef(moment);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const live = useRef({ onMoment, onEnd });
  useEffect(() => {
    live.current = { onMoment, onEnd };
  });

  const count = shots.length;
  const seek = (seconds: number) => (clock.current = Math.max(0, seconds));
  /** Skipping by hand lands on the answer: whoever skips has read the question. */
  const goTo = (shot: number) => (shot >= count ? onEnd() : seek(Math.max(0, shot) * SHOT_S + ASK_S));

  useEffect(() => {
    let raf = 0;
    let before = performance.now();
    const loop = (now: number) => {
      // a tab left in the background doesn't skip ahead, and a frame can be stamped before the effect that asked for it
      if (playing) clock.current += Math.min(0.25, Math.max(0, now - before) / 1000);
      before = now;
      if (clock.current >= count * SHOT_S) return live.current.onEnd();
      const next = at(clock.current, count);
      if (next.shot !== shown.current.shot || next.part !== shown.current.part) {
        shown.current = next;
        if (next.part === "ask") sound.thump();
        else sound.whoosh(0.8);
        live.current.onMoment(next);
      }
      fills.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${Math.min(1, Math.max(0, clock.current / SHOT_S - i))})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const shot = shown.current.shot;
      if (e.key === "ArrowRight") goTo(shown.current.part === "ask" ? shot : shot + 1);
      else if (e.key === "ArrowLeft") goTo(shot - 1);
      else if (e.key === " " && !(e.target as Element).closest?.("a, button")) setPlaying((p) => !p);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const id = shots[moment.shot];
  const take = d.skills[id];
  const project = projectOf(id);
  const name = project ? t.work.projects.find((p) => p.id === project)!.name : null;
  const number = `${String(moment.shot + 1).padStart(2, "0")}/${String(count).padStart(2, "0")}`;
  const control = "mono flex h-[38px] items-center justify-center border-[1.5px] border-current px-3 font-bold";

  return (
    <div className="relative flex min-h-[calc(100svh-70px)] flex-col justify-end pb-[104px] lg:justify-center">
      <p className="sr-only" aria-live="polite">
        {take.label}. {take.proof} {take.source}
      </p>

      {moment.part === "ask" ? (
        <p key={`ask-${id}`} className="booth-in lede shell absolute inset-x-0 top-0 flex justify-between font-bold">
          <span>{d.asked}</span>
          <span className="tabular-nums">{number}</span>
        </p>
      ) : (
        // the text waits for the points to clear its half of the frame
        <div key={`proof-${id}`} className="shell w-full lg:w-[56%]" style={{ ["--wait" as string]: "0.5s" }}>
          <p className="booth-in mono mb-4 flex gap-4 font-bold" style={{ ["--i" as string]: 0 }}>
            <span className="tabular-nums">{number}</span>
            <span>{d.proof}</span>
          </p>
          <h2 className="booth-line display text-[clamp(44px,min(6.4vw,13svh),124px)] leading-[0.86]" style={{ ["--i" as string]: 0 }}>
            {take.label}
          </h2>
          <p className="booth-in lede mt-6 max-w-[34ch] short:mt-4" style={{ ["--i" as string]: 1 }}>
            {take.proof}
          </p>
          <div className="booth-in mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 short:mt-4" style={{ ["--i" as string]: 2 }}>
            <span className="mono opacity-80">{take.source}</span>
            {project && name && (
              <CutLink
                href={casePath(locale, project)}
                big={name}
                small={d.caseFile}
                className="mono border-b-2 border-current font-bold"
              >
                {d.caseFile} — {name} →
              </CutLink>
            )}
          </div>
        </div>
      )}

      <div className="shell fixed inset-x-0 bottom-0 flex items-center gap-3 pb-[22px] pt-3">
        <button type="button" className={`${control} w-[44px]`} onClick={() => setPlaying(!playing)} aria-label={playing ? d.pause : d.play} data-cursor={playing ? d.pause : d.play}>
          <span className={`play-icon ${playing ? "is-playing" : ""}`} aria-hidden />
        </button>
        <ol className="flex min-w-0 flex-1 gap-[3px]" aria-label={d.takes}>
          {shots.map((s, i) => (
            <li key={s} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === moment.shot ? "true" : undefined}
                aria-label={`${i + 1}. ${d.skills[s].label}`}
                className="clip mono relative block h-[38px] w-full overflow-hidden px-2 text-left font-bold"
                data-cursor={t.hud.cutTo}
              >
                <span
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                  className="clip-fill"
                  aria-hidden
                />
                <span className="relative block truncate max-md:sr-only">{d.skills[s].label}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className={control} onClick={onEnd} aria-label={d.skip} data-cursor={d.skip}>
          <span className="max-md:hidden">{d.skip}</span>
          <span className="md:hidden" aria-hidden>
            →|
          </span>
        </button>
      </div>
    </div>
  );
}
