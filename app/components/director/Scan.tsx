"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Cut, Span } from "../../lib/brief";
import type { SkillId } from "../../lib/content";
import { useT } from "../../lib/i18n";
import { sound } from "../../lib/sound";

/** Enough of the post to fill the wall; matching has already read all of it. */
const WALL = 900;

function wall(spans: Span[]) {
  const out: Span[] = [];
  let used = 0;
  for (const s of spans) {
    if (used >= WALL) break;
    out.push(s);
    used += s.text.length;
  }
  return out;
}

/** Step two: the post on the wall, and the words this reel can answer lighting up one by one. */
export function Scan({ cut, shots, onDone }: { cut: Cut; shots: SkillId[]; onDone: () => void }) {
  const d = useT().director;
  const spans = useMemo(() => wall(cut.spans), [cut]);
  const hits = spans.filter((s) => s.hit).length;
  const step = Math.min(190, Math.max(55, 2000 / Math.max(1, hits)));
  const [found, setFound] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const total = cut.skills.length;
    const span = hits * step;
    const counter = window.setInterval(
      () =>
        setFound((n) => {
          if (n >= total) return n;
          sound.tick();
          return n + 1;
        }),
      span / Math.max(1, total),
    );
    const end = window.setTimeout(() => done.current(), 700 + span + 900);
    return () => {
      window.clearInterval(counter);
      window.clearTimeout(end);
    };
  }, [cut, hits, step]);

  const size = cut.spans.reduce((n, s) => n + s.text.length, 0) > 420 ? "clamp(17px,1.7vw,28px)" : "clamp(24px,2.9vw,46px)";
  return (
    <div className="shell relative flex min-h-[calc(100svh-70px)] flex-col justify-between gap-8 overflow-hidden pb-[110px] pt-4">
      <p className="mono font-bold text-acid" role="status">
        {d.reading}
      </p>
      <p className="scan max-h-[62svh] overflow-hidden whitespace-pre-line font-medium leading-[1.22] tracking-[-0.015em] lg:max-w-[64%]" style={{ fontSize: size }} aria-hidden>
        {spans.map((s, i) =>
          s.hit ? (
            <mark key={i} data-hit={s.hit === "off" ? "off" : "on"} style={{ animationDelay: `${500 + (s.order ?? 0) * step}ms` }}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </p>
      <div className="flex items-end gap-6">
        <p className="display text-[clamp(90px,17vw,300px)] leading-[0.76] tabular-nums text-acid" aria-hidden>
          {String(found).padStart(2, "0")}
        </p>
        <p className="mono max-w-[16ch] pb-2 font-bold">{d.found}</p>
      </div>
      <ol className="absolute inset-x-[var(--gutter)] bottom-[34px] flex gap-[3px]" aria-hidden>
        {shots.map((id, i) => (
          <li
            key={id}
            className="clip-drop mono h-[42px] min-w-0 flex-1 truncate bg-paper px-2 py-[13px] font-bold text-ink"
            style={{ animationDelay: `${600 + (i + 1) * ((hits * step) / shots.length)}ms` }}
          >
            {d.skills[id].label}
          </li>
        ))}
      </ol>
    </div>
  );
}
