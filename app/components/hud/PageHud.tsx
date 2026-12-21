"use client";

import { useRef } from "react";
import { content, identity, type Locale } from "../../lib/content";
import { aboutPath, homePath, workPath } from "../../lib/site";
import { CutLink } from "../Cut";
import { LangToggle } from "./LangToggle";
import { SoundToggle } from "./SoundToggle";
import { useHudTones } from "./useHudTones";

/** The viewfinder on every page but the reel: the same frame, with a plain menu where the player was. */
export function PageHud({
  locale,
  hrefs,
  here,
  back,
}: {
  locale: Locale;
  /** this page in each language */
  hrefs: Record<Locale, string>;
  here: "index" | "about" | "case";
  /** the way back to the reel: its start, or this project's shot */
  back?: string;
}) {
  const t = content[locale];
  const root = useRef<HTMLElement>(null);
  useHudTones(root);
  const links = [
    { href: homePath(locale), label: t.site.reel, big: identity.first, on: false },
    { href: workPath(locale), label: t.site.work, big: t.site.work, on: here !== "about", exact: here === "index" },
    { href: aboutPath(locale), label: t.site.about, big: t.site.about, on: here === "about", exact: here === "about" },
  ];
  return (
    <header ref={root} className="pointer-events-none fixed inset-0 z-[80]">
      <div className="letterbox top-0" data-bar="top" data-on="0" aria-hidden />
      <div className="letterbox bottom-0" data-bar="bottom" data-on="0" aria-hidden />

      <div className="hud-c absolute left-0 top-0" data-corner="tl" data-tone="dark">
        <span className="crop tl" style={{ top: 20, left: 20 }} />
        <CutLink
          href={homePath(locale)}
          big={identity.first}
          small={t.hud.reel}
          className="mono pointer-events-auto absolute left-[46px] top-[32px] whitespace-nowrap font-bold max-sm:hidden md:left-[64px]"
        >
          {identity.name}
        </CutLink>
      </div>
      <div className="hud-c absolute right-0 top-0" data-corner="tr" data-tone="dark">
        <span className="crop tr" style={{ top: 20, right: 20 }} />
        <div className="absolute right-[42px] top-[28px] flex items-center gap-4 whitespace-nowrap md:right-[64px] md:gap-7">
          <nav aria-label={t.site.nav}>
            <ul className="flex gap-4 md:gap-7">
              {links.map((l) => (
                <li key={l.href}>
                  <CutLink
                    href={l.href}
                    big={l.big}
                    small={identity.name}
                    aria-current={l.exact ? "page" : undefined}
                    className={`mono pointer-events-auto block border-b-2 py-[2px] font-bold transition-colors hover:border-current ${l.on ? "border-current" : "border-transparent"}`}
                  >
                    {l.label}
                  </CutLink>
                </li>
              ))}
            </ul>
          </nav>
          <LangToggle locale={locale} hrefs={hrefs} label={t.lang.label} />
        </div>
      </div>
      <div className="hud-c absolute bottom-0 left-0" data-corner="bl" data-tone="dark">
        <span className="crop bl" style={{ bottom: 20, left: 20 }} />
        <CutLink
          href={back ?? homePath(locale)}
          big={identity.first}
          small={t.hud.reel}
          className="mono pointer-events-auto absolute bottom-[29px] left-[46px] whitespace-nowrap font-bold md:left-[64px]"
        >
          ← {t.caseFile.back}
        </CutLink>
      </div>
      <div className="hud-c absolute bottom-0 right-0" data-corner="br" data-tone="dark">
        <span className="crop br" style={{ bottom: 20, right: 20 }} />
        <div className="absolute bottom-[20px] right-[46px] flex items-center whitespace-nowrap md:right-[64px]">
          <SoundToggle t={t} />
        </div>
      </div>
    </header>
  );
}
