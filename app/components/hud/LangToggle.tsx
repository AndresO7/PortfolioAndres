"use client";

import type { Locale } from "../../lib/content";
import { rememberLocale } from "../../lib/i18n";
import { LOCALE_NAMES, LOCALES } from "../../lib/site";
import { cut } from "../Cut";

/**
 * EN / ES as a two-cell switch; the live language is filled with the current
 * colour. Both cells are real links to that language's address; `onPick` lets
 * the reel swap in place instead of loading it.
 */
export function LangToggle({
  locale,
  hrefs,
  label,
  onPick,
}: {
  locale: Locale;
  hrefs: Record<Locale, string>;
  label: string;
  onPick?: (l: Locale) => void;
}) {
  return (
    <div role="group" aria-label={label} className="lang pointer-events-auto flex border-[1.5px] border-current">
      {LOCALES.map((l) => (
        <a
          key={l}
          href={hrefs[l]}
          hrefLang={l}
          lang={l}
          aria-label={`${l.toUpperCase()} — ${LOCALE_NAMES[l]}`}
          aria-current={l === locale ? "true" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (l === locale) return;
            if (onPick) return onPick(l);
            rememberLocale(l);
            cut({ big: l.toUpperCase(), small: LOCALE_NAMES[l], navigates: true, act: () => window.location.assign(hrefs[l]) });
          }}
          className="lang-btn mono px-2 py-[3px] font-bold leading-[1.5] transition-colors"
          data-cursor={LOCALE_NAMES[l]}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
