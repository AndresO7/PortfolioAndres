"use client";

import { useEffect, useRef, useState } from "react";
import { recordValues as records } from "../../lib/content";
import { useT } from "../../lib/i18n";
import { useInView, usePinProgress } from "../../lib/hooks";
import { clamp, easeInOutCubic, range, reel, shotY } from "../../lib/reel";
import { sound } from "../../lib/sound";
import { Tally } from "./Tally";

const COLS = 3;
/** strip order: blank, 0…9 */
const STRIP = [" ", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const digitsOf = (n: number) => {
  const s = String(n).padStart(COLS, " ");
  return Array.from(s).map((c) => (c === " " ? 0 : Number(c) + 1));
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Scene 03 — the record. One real number at a time: set enormous on odometer
 * strips, drawn next to it as the things it counts, and explained in a sentence.
 * The five facts double as tabs.
 */
export function Record() {
  const section = useRef<HTMLElement>(null);
  const strips = useRef<HTMLDivElement[]>([]);
  const cols = useRef<HTMLDivElement[]>([]);
  const unitRef = useRef<HTMLSpanElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const inView = useInView(section, "100px");
  const t = useT();

  const progress = usePinProgress(section, (p) => {
    const i = Math.min(records.length - 1, Math.floor(p * records.length));
    if (i !== activeRef.current) {
      activeRef.current = i;
      setActive(i);
    }
  });

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const last: number[] = new Array(COLS).fill(0);
    const loop = () => {
      const p = progress.current * records.length;
      const i = Math.min(records.length - 1, Math.floor(p));
      const local = p - i;
      // roll in during the first 35% of each fact, then hold
      const from = digitsOf(records[Math.max(0, i - 1)].value);
      const to = digitsOf(records[i].value);
      let speed = 0;
      for (let c = 0; c < COLS; c++) {
        // stagger the columns so they land one after another, right to left
        const tc = i === 0 ? 1 : easeInOutCubic(range(local, 0.04 * (COLS - 1 - c), 0.27 + 0.04 * (COLS - 1 - c)));
        const pos = from[c] + (to[c] - from[c]) * tc;
        speed = Math.max(speed, Math.abs(pos - last[c]));
        // a digit passing the window: one mechanical tick
        if (Math.floor(pos) !== Math.floor(last[c])) sound.tick();
        last[c] = pos;
        const strip = strips.current[c];
        // cells are taller than the window, so a neighbour's overshoot never peeks in
        if (strip) strip.style.transform = `translate3d(0, ${-pos * 0.9}em, 0)`;
        const blankness = pos < 1 ? 1 - pos : 0;
        const col = cols.current[c];
        if (col) col.style.width = `${(1 - Math.min(1, blankness)) * 0.5}em`;
      }
      blur.current?.setAttribute("stdDeviation", `0 ${Math.min(26, speed * 60).toFixed(1)}`);
      if (unitRef.current) {
        const u = records[i].unit;
        const show = u ? range(local, 0.2, 0.4) : 0;
        unitRef.current.style.transform = `scaleY(${i === 0 ? (u ? 1 : 0) : show})`;
      }
      fills.current.forEach((f, k) => {
        if (f) f.style.transform = `scaleX(${clamp(p - k)})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, progress]);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = shotY(el, i, records.length);
    if (reel.lenis) reel.lenis.scrollTo(y, { duration: 1 });
    else window.scrollTo({ top: y });
  };

  const nameOf = (id: string) => t.work.projects.find((p) => p.id === id)?.name;
  const rec = records[active];
  const fact = t.record.facts[active];

  return (
    <section
      id="record"
      ref={section}
      data-scene="record"
      data-tone="light"
      className="relative bg-paper text-ink"
      style={{ height: `${records.length * 85 + 100}vh` }}
    >
      <svg className="absolute h-0 w-0" aria-hidden>
        <filter id="record-blur" x="0" y="-20%" width="100%" height="140%">
          <feGaussianBlur ref={blur} in="SourceGraphic" stdDeviation="0 0" />
        </filter>
      </svg>

      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-[84px] pt-[84px] md:pt-[96px]">
        <div className="shell flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h2 className="display text-[clamp(26px,2.5vw,46px)] leading-none">{t.record.title}</h2>
          <p className="copy">{t.record.sub}</p>
        </div>

        <div className="shell grid min-h-0 flex-1 content-center gap-x-[4vw] gap-y-5 py-4 md:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)] md:items-center">
          <div
            className="display flex items-end text-volt"
            style={{ fontSize: "var(--digit)", filter: "url(#record-blur)" }}
            aria-hidden
          >
            {Array.from({ length: COLS }, (_, c) => (
              <div
                key={c}
                ref={(el) => {
                  if (el) cols.current[c] = el;
                }}
                className="relative h-[0.74em] overflow-hidden"
                style={{ width: "0.5em" }}
              >
                <div
                  ref={(el) => {
                    if (el) strips.current[c] = el;
                  }}
                  className="absolute inset-x-0 top-0 will-change-transform"
                >
                  {STRIP.map((d, k) => (
                    <div key={k} data-ch={d} className="flex h-[0.9em] items-start justify-center tabular-nums leading-[0.74]" />
                  ))}
                </div>
              </div>
            ))}
            <span
              ref={unitRef}
              data-ch={rec.unit || "\u00a0"}
              className="letter ml-[0.06em] self-start text-[0.46em] leading-[0.76]"
              style={{ transform: "scaleY(0)", transformOrigin: "50% 0" }}
            />
          </div>

          <div className="flex min-h-0 min-w-0 flex-col">
            <Tally
              count={rec.value}
              of={rec.unit === "%" ? 100 : undefined}
              active={inView}
              className="h-[17svh] w-full md:h-[clamp(150px,34svh,400px)]"
            />
            <p className="mono mt-3 font-bold text-volt">{t.record.units[active]}</p>
          </div>

          <div key={fact} className="record-fact grid gap-x-[4vw] gap-y-3 md:col-span-2 md:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)] md:items-end">
            <p className="lede text-[clamp(21px,2.35vw,44px)] leading-[1.14]" aria-live="polite">
              <strong className="font-extrabold text-volt">
                {rec.unit === "B" ? "~" : ""}
                {rec.value}
                {rec.unit === "B" ? t.record.bytes : rec.unit}
              </strong>{" "}
              {fact}.
            </p>
            <p className="mono-lg md:pb-1">
              <span className="block opacity-80">
                {t.record.source} — {rec.asOf}
              </span>
              <span className="block font-bold [overflow-wrap:anywhere]">{rec.source}</span>
            </p>
          </div>
        </div>

        <ol className="shell grid grid-cols-5 gap-2 md:gap-4" aria-label={t.record.title}>
          {records.map((r, i) => (
            <li key={i} className="min-w-0">
              <button
                type="button"
                onClick={() => jump(i)}
                aria-current={i === active ? "true" : undefined}
                aria-label={`${t.record.fact} ${pad(i + 1)}: ${r.unit === "B" ? "~" : ""}${r.value}${r.unit}, ${nameOf(r.project)}`}
                className={`relative block w-full border-t-[3px] pt-2 text-left transition-colors duration-300 ${
                  i === active ? "border-transparent text-volt" : "border-ink/25 text-ink hover:text-volt"
                }`}
                data-cursor={t.hud.cutTo}
              >
                <span className="absolute inset-x-0 -top-[3px] h-[3px] bg-ink/25" aria-hidden />
                <span
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                  className="absolute inset-x-0 -top-[3px] h-[3px] origin-left bg-volt"
                  style={{ transform: "scaleX(0)" }}
                  aria-hidden
                />
                <span className="display block text-[clamp(23px,2.9vw,54px)] leading-[0.95]">
                  {r.unit === "B" ? "~" : ""}
                  {r.value}
                  {r.unit}
                </span>
                <span className="mono block truncate max-md:hidden">{nameOf(r.project)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        #record { --digit: min(calc((100vw - 2 * var(--gutter)) / 1.95), 36svh); }
        @media (min-width: 768px) {
          #record { --digit: min(calc((100vw - 2 * var(--gutter) - 4vw) * .5690 / 1.8), 58svh); }
        }
        .record-fact { animation: record-in .7s cubic-bezier(.16,1,.3,1) both; }
        @keyframes record-in {
          from { clip-path: inset(0 0 100% 0); transform: translateY(24px); }
          to { clip-path: inset(0 0 0 0); transform: none; }
        }
      `}</style>
    </section>
  );
}
