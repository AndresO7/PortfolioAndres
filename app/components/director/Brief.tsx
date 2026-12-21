"use client";

import { useEffect, useRef, useState } from "react";
import { roleIds } from "../../lib/content";
import { useT } from "../../lib/i18n";

/** Step one: whose film is this? A pasted job post, or a role to start from. */
export function Brief({ text, onText, onRun }: { text: string; onText: (v: string) => void; onRun: (brief: string) => boolean }) {
  const d = useT().director;
  const field = useRef<HTMLTextAreaElement>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    // on touch, focus would throw the keyboard over the question before it's read
    if (window.matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
  }, []);

  const submit = (brief: string) => {
    if (!brief.trim()) setProblem(d.empty);
    else if (!onRun(brief)) setProblem(d.nothing);
    else return;
    field.current?.focus();
  };

  return (
    <form
      className="shell relative flex min-h-[calc(100svh-70px)] flex-col justify-center gap-6 pb-10 pt-4 short:gap-4 short:pb-6 short:pt-0 lg:w-[62%]"
      onSubmit={(e) => {
        e.preventDefault();
        submit(text);
      }}
    >
      <h2 className="display text-[clamp(60px,min(10.5vw,19svh),200px)] leading-[0.82]">
        {d.question.map((line, i) => (
          <span key={line} className={`booth-line block whitespace-nowrap ${i ? "text-acid" : ""}`} style={{ ["--i" as string]: i }}>
            {line}
          </span>
        ))}
      </h2>
      <p className="booth-in max-w-[46ch] text-[clamp(17px,1.35vw,25px)] leading-snug" style={{ ["--i" as string]: 2 }}>
        {d.lede}
      </p>

      <div className="booth-in" style={{ ["--i" as string]: 3 }}>
        <label htmlFor="brief" className="mono mb-2 block font-bold">
          {d.briefLabel}
        </label>
        <textarea
          ref={field}
          id="brief"
          value={text}
          onChange={(e) => {
            onText(e.target.value);
            setProblem("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(text);
          }}
          placeholder={d.placeholder}
          aria-describedby="brief-note"
          aria-invalid={!!problem}
          maxLength={20000}
          spellCheck={false}
          className="block h-[clamp(96px,19svh,220px)] w-full resize-none border-2 border-paper bg-ink/85 p-4 text-[clamp(16px,1.3vw,20px)] leading-snug text-paper placeholder:text-paper/75"
        />
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p id="brief-note" className="mono opacity-80">
            {d.privacy}
          </p>
          <p role="alert" className="mono font-bold text-acid">
            {problem}
          </p>
        </div>
      </div>

      <div className="booth-in flex flex-wrap items-stretch justify-between gap-x-6 gap-y-5" style={{ ["--i" as string]: 4 }}>
        <fieldset className="min-w-0">
          <legend className="mono mb-2 font-bold">{d.presets}</legend>
          <div className="flex flex-wrap gap-2">
            {roleIds.map((id) => (
              <button
                key={id}
                type="button"
                className="chip h-[40px] px-4 font-bold transition-colors hover:border-acid hover:bg-acid hover:text-ink"
                onClick={() => {
                  onText(d.roles[id].brief);
                  submit(d.roles[id].brief);
                }}
              >
                {d.roles[id].label}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="display group flex items-center gap-4 self-end bg-acid px-6 py-4 text-[clamp(28px,2.6vw,44px)] leading-[0.9] text-ink transition-colors hover:bg-paper">
          {d.submit}
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-2">
            →
          </span>
        </button>
      </div>
    </form>
  );
}
