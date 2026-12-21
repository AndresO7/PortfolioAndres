import type { ReactNode } from "react";
import { preload } from "react-dom";
import "lenis/dist/lenis.css";
import "../globals.css";
import { content, type Locale } from "../lib/content";
import { LocaleProvider } from "../lib/i18n";
import { Cursor } from "./Cursor";
import { Cut } from "./Cut";
import { SoundFx } from "./SoundFx";

/** The document both languages share. Each one has its own root layout, so `lang` is right in the served HTML. */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  // both faces with the first bytes, so type is right on the first paint instead of swapping in
  for (const face of ["archivo", "jetbrains-mono"]) preload(`/fonts/${face}-variable.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider route={locale}>
          <a href="#content" className="skip-link mono">
            {content[locale].seo.skip}
          </a>
          {children}
          <SoundFx />
          <Cursor />
          <Cut />
          <div className="grain" aria-hidden />
        </LocaleProvider>
      </body>
    </html>
  );
}
