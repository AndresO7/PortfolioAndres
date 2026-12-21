"use client";

import { useSyncExternalStore } from "react";
import { gsap } from "./gsap";
import { reel } from "./reel";

/**
 * The page plays like a film. One viewport of scroll is this many seconds of
 * reel, for the timecode and for playback alike, so while it plays the timecode
 * runs in real time.
 */
export const SECONDS_PER_SCREEN = 5;

let playing = false;
let position = 0;
const listeners = new Set<() => void>();

const set = (on: boolean) => {
  playing = on;
  listeners.forEach((fn) => fn());
};

const tick = (_time: number, deltaMs: number) => {
  const lenis = reel.lenis;
  if (!lenis) return pause();
  const step = (window.innerHeight / SECONDS_PER_SCREEN) * Math.min(0.4, deltaMs / 1000);
  position = Math.min(lenis.limit, position + step);
  lenis.scrollTo(position, { immediate: true });
  reel.velocity = step;
  if (position >= lenis.limit) pause();
};

export function play() {
  const lenis = reel.lenis;
  if (playing || !lenis) return;
  // pressed at the end: rewind first, like any player
  position = lenis.limit - lenis.scroll < 4 ? 0 : lenis.scroll;
  gsap.ticker.add(tick);
  set(true);
}

export function pause() {
  if (!playing) return;
  gsap.ticker.remove(tick);
  set(false);
}

export const togglePlay = () => (playing ? pause() : play());

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const usePlaying = () =>
  useSyncExternalStore(
    subscribe,
    () => playing,
    () => false,
  );
