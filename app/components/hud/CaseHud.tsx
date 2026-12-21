"use client";

import { useRef } from "react";
import { content, identity, type ArtifactKind, type Locale } from "../../lib/content";
import { casePath, homePath, stagePath } from "../../lib/site";
import { CutLink } from "../Cut";
import { LangToggle } from "./LangToggle";
import { SoundToggle } from "./SoundToggle";
import { useHudTones } from "./useHudTones";

/** The viewfinder on a case file: the same frame, with the way back where the player was. */
export function CaseHud({ locale, id }: { locale: Locale; id: ArtifactKind }) {
  const t = content[locale];
  const root = useRef<HTMLElement>(null);
  useHudTones(root);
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
          className="mono pointer-events-auto absolute left-[46px] top-[34px] whitespace-nowrap font-bold md:left-[64px]"
        >
          {identity.name}
        </CutLink>
      </div>
      <div className="hud-c absolute right-0 top-0" data-corner="tr" data-tone="dark">
        <span className="crop tr" style={{ top: 20, right: 20 }} />
        <div className="absolute right-[46px] top-[30px] flex items-center md:right-[64px]">
          <LangToggle locale={locale} hrefs={{ en: casePath("en", id), es: casePath("es", id) }} label={t.lang.label} />
        </div>
      </div>
      <div className="hud-c absolute bottom-0 left-0" data-corner="bl" data-tone="dark">
        <span className="crop bl" style={{ bottom: 20, left: 20 }} />
        <CutLink
          href={stagePath(locale, id)}
          big={identity.first}
          small={t.hud.reel}
          className="mono pointer-events-auto absolute bottom-[30px] left-[46px] whitespace-nowrap font-bold md:left-[64px]"
        >
          ← {t.caseFile.back}
        </CutLink>
      </div>
      <div className="hud-c absolute bottom-0 right-0" data-corner="br" data-tone="dark">
        <span className="crop br" style={{ bottom: 20, right: 20 }} />
        <div className="absolute bottom-[32px] right-[46px] flex items-center whitespace-nowrap md:right-[64px]">
          <SoundToggle t={t} />
        </div>
      </div>
    </header>
  );
}
