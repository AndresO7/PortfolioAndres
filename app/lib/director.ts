"use client";

import { useSyncExternalStore } from "react";

/** Whether the director's cut is on screen. The page's other canvases rest while it is. */
let open = false;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();
const set = (on: boolean) => {
  if (open === on) return;
  open = on;
  listeners.forEach((fn) => fn());
};

export const openDirector = () => {
  opener = document.activeElement as HTMLElement | null;
  set(true);
};
/** What had focus when it opened, to hand focus back to. */
export const directorOpener = () => opener;
export const closeDirector = () => set(false);

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useDirectorOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
