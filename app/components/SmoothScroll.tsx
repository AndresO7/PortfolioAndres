"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { projectIds } from "../lib/content";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { pause } from "../lib/player";
import { prefersReducedMotion, reel, shotY, when } from "../lib/reel";

/** Where `#lab` or `#work-quasar` lives on the page, or null if nothing matches. */
function hashY(hash: string): number | null {
  const id = decodeURIComponent(hash.slice(1));
  if (!id) return null;
  const shot = projectIds.findIndex((p) => id === `work-${p}`);
  const el = document.getElementById(shot >= 0 ? "work" : id);
  if (!el) return null;
  return shot >= 0 ? shotY(el, shot, projectIds.length) : el.getBoundingClientRect().top + window.scrollY;
}

/**
 * Lenis drives the scroll, GSAP's ticker drives Lenis, ScrollTrigger listens to
 * both. With `hold`, the page stays put until the slate claps.
 */
export function SmoothScroll({ hold = false }: { hold?: boolean }) {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const spotKey = `reel-y:${window.location.pathname}`;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    // a reload or a Back that loaded this document counts only for the page it loaded
    const loadedBack = nav?.type === "back_forward" && nav.name.split("#")[0] === window.location.href.split("#")[0];
    const returning = reel.cameBack || (!reel.started && loadedBack);
    reel.cameBack = false;
    window.scrollTo(0, 0);

    const reduce = prefersReducedMotion();
    const lenis = new Lenis({
      lerp: reduce ? 1 : 0.085,
      smoothWheel: !reduce,
      touchMultiplier: 1.3,
    });
    reel.lenis = lenis;
    reel.scrollY = 0;
    reel.progress = 0;

    lenis.on("scroll", (l: Lenis) => {
      reel.scrollY = l.scroll;
      reel.progress = l.limit > 0 ? l.scroll / l.limit : 0;
      reel.velocity = l.velocity;
      ScrollTrigger.update();
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
      if (!lenis.isScrolling) reel.velocity *= 0.86;
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    /** Back to where the visitor left this page, or to the address's #hash. */
    const land = () => {
      ScrollTrigger.refresh();
      let y: number | null = null;
      if (returning) {
        try {
          y = Number(sessionStorage.getItem(spotKey)) || null;
        } catch {
          // storage blocked: fall through to the hash, or the top
        }
      }
      y ??= hashY(window.location.hash);
      if (y !== null) lenis.scrollTo(y, { immediate: true, force: true });
    };

    let frame = 0;
    const open = () => {
      lenis.start();
      // fitted type sets its size in effects that run after this one
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(land)));
    };
    let offStart = () => {};
    if (hold) {
      lenis.stop();
      offStart = when("start", open);
    } else open();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    const save = () => {
      try {
        sessionStorage.setItem(spotKey, String(Math.round(reel.scrollY)));
      } catch {
        // storage blocked: Back starts from the top
      }
    };
    const onPop = () => {
      save();
      reel.cameBack = true;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (a && a.host === window.location.host) save();
    };
    const onMove = (e: PointerEvent) => {
      reel.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      reel.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("pagehide", save);
    window.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      pause();
      offStart();
      cancelAnimationFrame(frame);
      gsap.ticker.remove(raf);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pagehide", save);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onMove);
      lenis.destroy();
      reel.lenis = null;
      reel.velocity = 0;
    };
  }, [hold]);

  return null;
}
