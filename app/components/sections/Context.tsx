"use client";

import { useEffect, useRef, useState } from "react";
import { contextTokens as contextSteps, WINDOW } from "../../lib/content";
import { useInView, usePinProgress } from "../../lib/hooks";
import { useLocale, useT } from "../../lib/i18n";
import { easeOutExpo, range } from "../../lib/reel";
import { sound } from "../../lib/sound";

/** The bar track represents this many tokens, so the 200k window sits short of the edge. */
const TRACK = 225_000;

const cumulative = (key: "direct" | "firewall") => {
  const out: number[] = [];
  contextSteps.reduce((sum, s) => {
    out.push(sum);
    return sum + s[key];
  }, 0);
  return out;
};
const pad = (n: number) => String(n).padStart(2, "0");
const startsDirect = cumulative("direct");
const startsFirewall = cumulative("firewall");
/** 206,950 in English, 206.950 in Spanish */
const fmt = (n: number, locale = "en-US") => Math.round(n).toLocaleString(locale);

/**
 * Scene 07 — context. One agent task run twice as you scroll: tools wired
 * straight into the harness, and the same task through Quipu's projected
 * surface. The first overflows its window; the second barely dents it.
 */
export function Context() {
  const section = useRef<HTMLElement>(null);
  const segD = useRef<HTMLDivElement[]>([]);
  const segF = useRef<HTMLDivElement[]>([]);
  const overflow = useRef<HTMLDivElement>(null);
  const countD = useRef<HTMLSpanElement>(null);
  const countF = useRef<HTMLSpanElement>(null);
  const alarm = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  const inView = useInView(section, "100px");
  const t = useT();
  const c = t.context;
  const numbers = useLocale() === "es" ? "es-EC" : "en-US";
  const numbersRef = useRef(numbers);
  useEffect(() => {
    numbersRef.current = numbers;
  }, [numbers]);

  const progress = usePinProgress(section, (p) => {
    const s = Math.min(contextSteps.length - 1, Math.floor(p * contextSteps.length));
    if (s !== stepRef.current) {
      stepRef.current = s;
      setStep(s);
    }
  });

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const loop = () => {
      const x = progress.current * contextSteps.length;
      let direct = 0;
      let firewall = 0;
      contextSteps.forEach((s, i) => {
        const f = easeOutExpo(range(x - i, 0.05, 0.6));
        direct += s.direct * f;
        firewall += s.firewall * f;
        const d = segD.current[i];
        const w = segF.current[i];
        if (d) {
          d.style.left = `${(startsDirect[i] / TRACK) * 100}%`;
          d.style.width = `${((s.direct * f) / TRACK) * 100}%`;
        }
        if (w) {
          w.style.left = `${(startsFirewall[i] / TRACK) * 100}%`;
          w.style.width = `${((s.firewall * f) / TRACK) * 100}%`;
        }
      });
      if (countD.current) countD.current.textContent = fmt(direct, numbersRef.current);
      if (countF.current) countF.current.textContent = fmt(firewall, numbersRef.current);
      const over = Math.max(0, direct - WINDOW);
      if (overflow.current) overflow.current.style.width = `${(over / TRACK) * 100}%`;
      if (alarm.current) {
        const on = over > 0 ? "1" : "0";
        if (on === "1" && alarm.current.dataset.on !== "1") sound.alarm();
        alarm.current.dataset.on = on;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, progress]);

  const windowAt = `${(WINDOW / TRACK) * 100}%`;
  const current = c.steps[step];

  return (
    <section
      id="context"
      ref={section}
      data-scene="context"
      data-tone="dark"
      className="relative bg-ink text-paper"
      style={{ height: `${contextSteps.length * 45 + 100}vh` }}
    >
      <div className="shell sticky top-0 flex h-[100svh] flex-col gap-[clamp(14px,2.6svh,32px)] overflow-hidden pb-[84px] pt-[88px] md:pt-[100px]">
        <header>
          <div className="kicker">
            <span className="bg-acid px-[10px] py-[1px] font-bold text-ink">07</span>
            <span className="font-bold">{c.kicker}</span>
            <span className="hidden opacity-80 sm:inline">{c.question}</span>
          </div>
          <div className="mt-3 grid items-end gap-x-[4vw] gap-y-3 lg:grid-cols-[auto_minmax(0,1fr)]">
            <h2 className="display text-[clamp(42px,min(6.4vw,11.5svh),132px)] leading-[0.86]">
              {c.titleA} <span className="text-acid lg:block">{c.titleB}</span>
            </h2>
            <p className="lede max-w-[44ch] text-[clamp(18px,1.75vw,32px)] lg:pb-1">
              <span className="mono-lg block font-bold text-acid">{c.taskLabel}</span>“{c.task}”
            </p>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-[clamp(14px,3svh,36px)]">
          {[
            { key: "d", label: c.direct, count: countD, segs: segD, tone: "direct" as const },
            { key: "f", label: c.firewall, count: countF, segs: segF, tone: "firewall" as const },
          ].map((row) => (
            <div key={row.key} className="flex min-h-0 max-h-[210px] flex-1 flex-col">
              <div className="mb-2 flex items-end justify-between gap-4">
                <h3 className={`copy max-w-[60ch] font-semibold leading-[1.25] ${row.tone === "firewall" ? "text-acid" : ""}`}>{row.label}</h3>
                <span className={`display whitespace-nowrap text-[clamp(34px,min(4.6vw,8svh),92px)] leading-[0.8] tabular-nums ${row.tone === "firewall" ? "text-acid" : ""}`}>
                  <span ref={row.count}>0</span>
                  <span className="mono-lg ml-2 font-bold text-paper">{c.tok}</span>
                </span>
              </div>
              <div className="relative min-h-[34px] flex-1 overflow-hidden border-2 border-paper/50">
                {contextSteps.map((s, i) => (
                  <div
                    key={i}
                    ref={(el) => {
                      if (el) row.segs.current[i] = el;
                    }}
                    className={`ctx-seg absolute inset-y-0 overflow-hidden border-r-2 border-ink ${
                      row.tone === "direct" ? (i === 0 ? "ctx-hatch" : i === 3 || i === 5 ? "bg-signal" : "bg-paper") : i === 0 ? "ctx-hatch-acid" : "bg-acid"
                    }`}
                    style={{ width: 0 }}
                  >
                    {s[row.tone] >= 30_000 && (
                      <span className={`ctx-tag display absolute bottom-0 left-0 whitespace-nowrap px-3 pb-2 pt-3 text-[clamp(20px,min(2.2vw,4svh),42px)] leading-[0.8] text-ink max-md:px-1 max-md:text-[15px] ${i === 0 ? "bg-paper" : ""}`}>
                        {fmt(s[row.tone], numbers)}
                      </span>
                    )}
                  </div>
                ))}
                {row.tone === "direct" && (
                  <div ref={overflow} className="ctx-over absolute inset-y-0" style={{ left: windowAt, width: 0 }} />
                )}
                <div className="absolute inset-y-0 z-10 w-[3px] bg-paper" style={{ left: windowAt }}>
                  {/* the limit, labelled where nothing is ever drawn */}
                  {row.tone === "firewall" && (
                    <span className="mono absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap font-bold">
                      {c.window} · {fmt(WINDOW, numbers)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <ol className="grid grid-cols-8 gap-[6px] md:gap-3" aria-label={c.loop}>
            {c.steps.map((s, i) => (
              <li
                key={i}
                aria-current={i === step ? "step" : undefined}
                className={`border-t-[5px] pt-2 transition-colors duration-300 ${
                  i === step ? "border-acid text-acid" : i < step ? "border-paper/80" : "border-paper/30"
                }`}
              >
                <span className="mono block font-bold">{pad(i + 1)}</span>
                <span className="mono block leading-[1.3] max-lg:sr-only">{s.title}</span>
              </li>
            ))}
          </ol>
          <div className="mt-[clamp(10px,2svh,22px)] flex min-h-[4.9em] flex-col justify-start gap-x-6 md:min-h-[3.2em] md:flex-row md:items-start md:justify-between">
            <p key={current.note} className="ctx-note lede max-w-[74ch] text-[clamp(17px,1.5vw,28px)] leading-[1.25]">
              <strong className="text-acid lg:sr-only">{current.title}. </strong>
              {current.note}
            </p>
            <span ref={alarm} className="ctx-alarm mono-lg mt-2 inline-block shrink-0 self-start bg-signal px-3 py-[3px] font-bold text-ink md:mt-0" data-on="0">
              {c.overflow}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .ctx-hatch { background: repeating-linear-gradient(-45deg, #efebe3 0 3px, transparent 3px 8px); }
        .ctx-hatch-acid { background: repeating-linear-gradient(-45deg, #39ff14 0 3px, transparent 3px 8px); }
        .ctx-over { background: repeating-linear-gradient(45deg, #ff3b1f 0 6px, #0a0a0a 6px 12px); z-index: 5; }
        .ctx-alarm { opacity: 0; transition: opacity .2s; }
        .ctx-alarm[data-on="1"] { opacity: 1; animation: blink .47s steps(1) infinite; }
        .ctx-note { animation: record-in .6s cubic-bezier(.16,1,.3,1) both; }
        @keyframes record-in { from { clip-path: inset(0 0 100% 0); transform: translateY(16px); } to { clip-path: inset(0 0 0 0); transform: none; } }
      `}</style>
    </section>
  );
}
