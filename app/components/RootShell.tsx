import type { ReactNode } from "react";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "lenis/dist/lenis.css";
import "../globals.css";
import { content, type Locale } from "../lib/content";
import { LocaleProvider } from "../lib/i18n";
import { Cursor } from "./Cursor";
import { Cut } from "./Cut";
import { SoundFx } from "./SoundFx";

/** The document both languages share. Each one has its own root layout, so `lang` is right in the served HTML. */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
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
