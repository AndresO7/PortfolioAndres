"use client";

import { useState } from "react";
import { CUT_PARAM, encodeCut, projectOf, type Cut } from "../../lib/brief";
import { identity } from "../../lib/content";
import { useLocale, useT } from "../../lib/i18n";
import { casePath, homePath } from "../../lib/site";
import { CutLink } from "../Cut";

/** Step four: the shot list. What matched, what didn't, and what to do about it. */
export function Sheet({
  cut,
  title,
  canPlay,
  onReplay,
  onNew,
  onClose,
}: {
  cut: Cut;
  title: string;
  canPlay: boolean;
  onReplay: () => void;
  onNew: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const d = t.director;
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const link = () => `${window.location.origin}${homePath(locale)}?${CUT_PARAM}=${encodeCut(cut.skills)}`;
  const asked = cut.skills.length + cut.off.length;

  const mail = () => {
    const lines = cut.skills.map((id) => `– ${d.skills[id].label}`).join("\n");
    const body = `${d.mailIntro}\n\n${lines}\n\n${link()}\n\n`;
    return `mailto:${identity.email}?subject=${encodeURIComponent(`${d.subject} ${title}`)}&body=${encodeURIComponent(body)}`;
  };

  const minor = "chip h-[44px] px-4 font-bold transition-colors hover:bg-ink hover:text-acid";
  return (
    <div className="shell relative pb-16 pt-6 lg:w-[62%]">
      <h2 className="display text-[clamp(60px,min(10vw,19svh),190px)] leading-[0.82]">
        {d.sheetTitle.map((line, i) => (
          <span key={line} className={`booth-line block whitespace-nowrap ${i ? "text-volt" : ""}`} style={{ ["--i" as string]: i }}>
            {line}
          </span>
        ))}
      </h2>
      <p className="lede mt-6">
        <span className="font-bold tabular-nums">
          {cut.skills.length}/{asked}
        </span>{" "}
        {d.matched}
        <span className="opacity-70"> — {title}</span>
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a href={mail()} className="display flex items-center gap-4 bg-ink px-6 py-4 text-[clamp(26px,2.4vw,40px)] leading-[0.9] text-paper transition-colors hover:bg-volt" data-cursor={t.handshake.cursorCta}>
          {d.write} <span aria-hidden>→</span>
        </a>
        <button
          type="button"
          className={`${minor} self-stretch max-sm:h-[44px] sm:h-auto`}
          onClick={() => {
            navigator.clipboard?.writeText(link()).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            });
          }}
        >
          <span aria-live="polite">{copied ? d.copied : d.copyLink}</span>
        </button>
      </div>

      <ol className="mt-10 border-b-2 border-ink">
        {cut.skills.map((id, i) => {
          const take = d.skills[id];
          const project = projectOf(id);
          const name = project ? t.work.projects.find((p) => p.id === project)!.name : null;
          return (
            <li key={id} className="booth-in grid gap-x-6 gap-y-2 border-t-2 border-ink py-5 md:grid-cols-[2.2rem_minmax(0,15rem)_minmax(0,1fr)]" style={{ ["--i" as string]: Math.min(i, 8) }}>
              <span className="mono pt-[5px] font-bold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display text-[clamp(26px,2.1vw,34px)] leading-[0.92]">{take.label}</h3>
              <div>
                <p className="text-[clamp(15px,1.1vw,18px)] leading-snug">{take.proof}</p>
                <p className="mono mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  <span className="opacity-75">{take.source}</span>
                  {project && name && (
                    <CutLink href={casePath(locale, project)} big={name} small={d.caseFile} className="border-b-2 border-current font-bold text-volt">
                      {d.caseFile} — {name} →
                    </CutLink>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {cut.off.length > 0 && (
        <section className="mt-10">
          <h3 className="display text-[clamp(30px,2.8vw,48px)] leading-[0.9]">{d.offTitle}</h3>
          <p className="mt-3 max-w-[52ch] leading-snug">{d.offNote}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {cut.off.map((label) => (
              <li key={label} className="chip border-dashed">
                {label}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12 flex flex-wrap gap-3">
        {canPlay && (
          <button type="button" className={minor} onClick={onReplay}>
            {d.replay}
          </button>
        )}
        <button type="button" className={minor} onClick={onNew}>
          {d.newBrief}
        </button>
        <button type="button" className={minor} onClick={onClose}>
          {d.fullReel}
        </button>
      </div>
    </div>
  );
}
