"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { content, type Content, type Locale } from "./content";
import { homePath } from "./site";

/**
 * The URL decides the language: `/` is English, `/es` is Spanish, and each is
 * rendered on the server in its own language. The reel can also switch in place,
 * which swaps the copy and rewrites the address without a reload.
 */
const KEY = "reel-locale";
const RouteLocale = createContext<Locale>("en");

/** Set only by an in-place switch; until then the route's language applies. */
let override: Locale | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const saved = (): Locale | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "en" || v === "es" ? v : null;
  } catch {
    // storage can be blocked (private mode, sandboxed previews)
    return null;
  }
};

export function rememberLocale(locale: Locale) {
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // not persisted; the choice still applies to this visit
  }
}

function apply(locale: Locale) {
  override = locale;
  document.documentElement.lang = locale;
  document.title = content[locale].seo.title;
  window.history.replaceState(null, "", homePath(locale) + window.location.search + window.location.hash);
  listeners.forEach((fn) => fn());
}

/** Switch the reel's language in place. Only the home pages have an in-place twin. */
export function setLocale(locale: Locale) {
  rememberLocale(locale);
  apply(locale);
}

/**
 * An in-place switch outlives client-side navigation. When the reel mounts
 * again, the address wins, so `/` is never left showing Spanish.
 */
export function syncLocaleToPath() {
  if (!override) return;
  const locale: Locale = window.location.pathname.startsWith("/es") ? "es" : "en";
  if (locale === override) return;
  override = locale;
  document.documentElement.lang = locale;
  listeners.forEach((fn) => fn());
}

export function LocaleProvider({ route, children }: { route: Locale; children: ReactNode }) {
  useEffect(() => {
    // Someone landing on the bare domain gets the language they chose before, or
    // their browser's. Every other address is explicit about its language.
    if (window.location.pathname !== "/") return;
    const wanted = saved() ?? (navigator.language?.toLowerCase().startsWith("es") ? "es" : "en");
    if (wanted !== route) apply(wanted);
  }, [route]);
  return <RouteLocale.Provider value={route}>{children}</RouteLocale.Provider>;
}

export function useLocale(): Locale {
  const route = useContext(RouteLocale);
  return useSyncExternalStore(
    subscribe,
    () => override ?? route,
    () => route,
  );
}

/** The copy for the current language. Its identity changes only when the language does. */
export const useT = (): Content => content[useLocale()];
