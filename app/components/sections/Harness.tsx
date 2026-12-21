"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { useT } from "../../lib/i18n";
import { prefersReducedMotion } from "../../lib/reel";

/** Scene 10 — the harness: how agents are put to work, and the packet each one receives. */
export function Harness() {
  const section = useRef<HTMLElement>(null);
  const t = useT();
  const h = t.harness;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // type the packet out, line by line, when it scrolls in
      gsap.utils.toArray<HTMLElement>(".harness-packet").forEach((el) => {
        // the narrow and the wide one: only the visible one has a height to scroll to
        if (!el.offsetHeight) return;
        const lines = (el.dataset.narrow ? h.packetNarrow : h.packet).split("\n");
        const state = { n: 0 };
        // keep the frame's height, or everything below would jump while it types
        el.style.minHeight = `${el.offsetHeight}px`;
        el.textContent = "";
        gsap.to(state, {
          n: lines.length,
          duration: 1.6,
          ease: "steps(" + lines.length + ")",
          scrollTrigger: { trigger: el, start: "top 80%" },
          onUpdate: () => {
            el.textContent = lines.slice(0, Math.round(state.n)).join("\n");
          },
        });
      });
      gsap.from(".harness-card", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".harness-grid", start: "top 80%" },
      });
    }, section);
    return () => ctx.revert();
  }, [h]);

  return (
    <section id="harness" ref={section} data-scene="harness" data-tone="light" data-flow="read" className="relative bg-paper pb-[14vh] pt-[16vh] text-ink">
      <div className="shell">
        <div className="kicker mb-6">
          <span className="bg-ink px-[10px] py-[1px] font-bold text-paper">10</span>
          <span className="font-bold">{h.kicker}</span>
          <span className="opacity-80">{h.question}</span>
        </div>
        <h2 className="display text-[clamp(52px,9vw,190px)] leading-[0.86]">
          {h.titleA}{" "}
          <br />
          <span className="text-volt">{h.titleB}</span>
        </h2>

        <div className="mt-[8vh] grid gap-8 lg:grid-cols-12">
          <figure className="min-w-0 lg:col-span-5">
            <div className="relative border-2 border-ink bg-ink p-4 text-paper md:p-6">
              <div className="@container" role="img" aria-label={h.packetLabel}>
              <span className="crop tl" style={{ top: 8, left: 8 }} />
              <span className="crop br" style={{ bottom: 8, right: 8 }} />
                {[h.packet, h.packetNarrow].map((text, i) => (
                  <pre
                    // a fresh element per language, so the typing effect never fights React over its text
                    key={text}
                    data-narrow={i || undefined}
                    className={`harness-packet font-mono leading-[1.4] text-acid ${i ? "sm:hidden" : "max-sm:hidden"}`}
                    // 65 or 39 characters of 0.6em each: the diagram fills its frame
                    style={{ fontSize: i ? "4.2cqw" : "2.54cqw" }}
                  >
                    {text}
                  </pre>
                ))}
              </div>
            </div>
            <figcaption className="mono mt-3">{h.caption}</figcaption>
            <p className="copy mt-6 max-w-[52ch]">
              {h.note}
            </p>
          </figure>

          <ol className="harness-grid grid min-w-0 gap-[2px] border-2 border-ink bg-ink sm:grid-cols-2 lg:col-span-7">
            {h.practices.map((p, i) => (
              <li key={i} className="harness-card group bg-paper p-5 transition-colors duration-300 hover:bg-acid md:p-6">
                <span className="mono-lg block font-bold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-6 text-[clamp(28px,2.6vw,52px)] leading-[0.95] transition-[font-stretch] duration-500 group-hover:[font-stretch:100%]">
                  {p.title}
                </h3>
                <p className="copy mt-3 leading-[1.42]">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
