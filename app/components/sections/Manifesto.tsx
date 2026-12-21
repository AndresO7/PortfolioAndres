"use client";

import { useEffect, useRef } from "react";
import { useInView, usePinProgress } from "../../lib/hooks";
import { useT } from "../../lib/i18n";
import { beatPhase, clamp, easeInOutCubic, prefersReducedMotion, range, reel } from "../../lib/reel";
import { sound } from "../../lib/sound";

/** Archivo's capitals, in em: where they start inside a line-height of 1, and how tall they are. */
const CAP_TOP = 0.148;
const CAP = 0.686;
/** The open word takes this share of the stage; the other two split the rest. */
const OPEN = 0.64;

const BANDS = [
  { band: "bg-acid text-ink", tone: "light" },
  { band: "bg-ink text-acid", tone: "dark" },
  { band: "bg-paper text-ink", tone: "light" },
];

/** A two-letter word needs wide capitals to fill the line; a long one needs narrow ones. */
const stretchFor = (word: string) => (word.length <= 3 ? 125 : word.length <= 5 ? 100 : 62);

/**
 * Scene 02 — elastic type. Three words, three bands, one sentence that is always
 * readable. Scroll hands the height of the stage from one word to the next: the
 * open one stretches, the others flatten under it.
 */
export function Manifesto() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bands = useRef<HTMLDivElement[]>([]);
  const words = useRef<HTMLSpanElement[]>([]);
  const strike = useRef<HTMLSpanElement>(null);
  const openRef = useRef(0);
  const inView = useInView(section, "100px");
  const progress = usePinProgress(section);
  const t = useT();
  const list = t.manifesto.words;

  useEffect(() => {
    const el = stage.current;
    if (!inView || !el) return;
    const still = prefersReducedMotion();
    let raf = 0;
    let lean = 0;
    let H = 0;
    /** the strip behind the viewfinder */
    const top = 78;
    let pad = 0;
    const sizes = [0, 0, 0];

    // every word fills the line at its own natural width; only its height is elastic
    const measure = () => {
      H = el.clientHeight;
      pad = Math.max(8, H * 0.016);
      const line = el.clientWidth - 2 * (words.current[0]?.offsetLeft ?? 0);
      words.current.forEach((w, i) => {
        w.style.transform = "none";
        w.style.fontSize = "100px";
        sizes[i] = (100 * line) / Math.max(1, w.offsetWidth);
        w.style.fontSize = `${sizes[i]}px`;
      });
    };

    const paint = () => {
      const p = progress.current;
      // hold on each word, then hand over
      const at = still ? 0 : easeInOutCubic(range(p, 0.2, 0.42)) + easeInOutCubic(range(p, 0.52, 0.74));
      const open = Math.round(at);
      if (open !== openRef.current) {
        openRef.current = open;
        sound.thump();
      }
      lean += (clamp(reel.velocity * 0.12, -7, 7) - lean) * 0.12;
      const pulse = still ? 0 : (1 - beatPhase()) ** 3 * 0.012;
      const share = [0, 1, 2].map((i) => (still ? 1 / 3 : (1 - OPEN) / 2 + (OPEN - (1 - OPEN) / 2) * Math.max(0, 1 - Math.abs(at - i))));
      let y = 0;
      share.forEach((s, i) => {
        // the first band also covers the strip behind the viewfinder
        const h = s * (H - top) + (i === 0 ? top : 0);
        const inset = i === 0 ? top : pad;
        const room = h - inset - pad;
        const band = bands.current[i];
        const word = words.current[i];
        if (band) band.style.transform = `translate3d(0, ${y}px, 0)`;
        if (word) {
          const sy = (room / (sizes[i] * CAP)) * (1 - pulse * s);
          // the word's own feet stay on the band's edge while it stretches
          const drop = inset + room - (CAP_TOP + CAP) * sizes[i] * sy;
          word.style.transform = `translate(0, ${drop}px) skewX(${lean}deg) scale(1, ${sy})`;
        }
        if (i === 2 && strike.current) {
          strike.current.style.top = `${inset + room * 0.44}px`;
          strike.current.style.height = `${room * 0.13}px`;
          strike.current.style.transform = `scaleX(${still ? 1 : easeInOutCubic(range(p, 0.78, 0.93))})`;
        }
        y += h;
      });
    };

    measure();
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(el);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      measure();
      paint();
    });
    const loop = () => {
      paint();
      raf = requestAnimationFrame(loop);
    };
    if (!still) raf = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [inView, progress, list]);

  return (
    <section id="manifesto" ref={section} data-scene="manifesto" data-tone="light" className="relative h-[320vh] bg-ink">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <h2 className="sr-only">{t.manifesto.sr}</h2>
        <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden bg-paper" aria-hidden>
          {BANDS.map(({ band, tone }, i) => (
            <div
              key={i}
              ref={(el) => {
                if (el) bands.current[i] = el;
              }}
              data-tone={tone}
              className={`absolute inset-0 ${band}`}
              // before the script runs: three even bands
              style={{ transform: `translateY(${i * 33.4}%)` }}
            >
              <span
                ref={(el) => {
                  if (el) words.current[i] = el;
                }}
                data-ch={list[i]}
                className="display-wide absolute left-[max(14px,1.4vw)] top-0 origin-top-left whitespace-nowrap leading-none tracking-normal"
                style={{ fontStretch: `${stretchFor(list[i])}%`, fontSize: `${(150 / list[i].length).toFixed(1)}vw` }}
              />
              {i === 2 && (
                <span ref={strike} className="absolute left-0 right-0 origin-left bg-signal" style={{ transform: "scaleX(0)" }} />
              )}
            </div>
          ))}
        </div>

        <div data-tone="dark" className="relative bg-ink pb-[88px] pt-[clamp(18px,2.6svh,32px)] text-paper">
          <p className="lede shell max-w-[68ch] max-md:text-[18px]">{t.manifesto.caption}</p>
        </div>
      </div>
    </section>
  );
}
