"use client";

import { useEffect, type RefObject } from "react";

/**
 * Keeps the viewfinder readable over anything. Each `[data-corner]` takes the
 * tone of the section beneath it; over sections marked `data-flow` (text that
 * scrolls freely under the HUD) the letterbox bars close in, so copy never runs
 * through the readouts.
 */
export function useHudTones(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hud = root.current;
    if (!hud) return;
    const corners = Array.from(hud.querySelectorAll<HTMLElement>("[data-corner]"));
    const bars = Array.from(hud.querySelectorAll<HTMLElement>("[data-bar]"));
    let raf = 0;
    let tick = 0;

    // Hit-test the page under a point, skipping the HUD's own clickable controls.
    const under = (x: number, y: number) => document.elementsFromPoint(x, y).find((el) => !hud.contains(el));

    const loop = () => {
      if (tick++ % 3 === 0) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // sample where the HUD text actually sits
        const at: Record<string, [number, number]> = { tl: [72, 40], tr: [w - 72, 40], bl: [72, h - 38], br: [w - 72, h - 38], tc: [w / 2 - 130, 40] };
        const closed: Record<string, boolean> = {};
        for (const el of corners) {
          const corner = el.dataset.corner!;
          const hit = under(...at[corner]);
          const side = corner[0] === "t" ? "top" : "bottom";
          closed[side] ||= !!hit?.closest("[data-flow]");
          const tone = closed[side] ? "dark" : ((hit?.closest("[data-tone]") as HTMLElement | null)?.dataset.tone ?? "dark");
          if (el.dataset.tone !== tone) el.dataset.tone = tone;
        }
        for (const bar of bars) {
          const on = closed[bar.dataset.bar!] ? "1" : "0";
          if (bar.dataset.on !== on) bar.dataset.on = on;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [root]);
}
