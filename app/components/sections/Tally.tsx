"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/reel";

const VOLT = "#2e36ff";
const FAINT = "rgba(10,10,10,.28)";
const MOST = 363;

type Cell = { x: number; y: number; s: number; wait: number };

/** The column count that lets `n` squares fill a w × h box with the biggest squares. */
function layout(n: number, w: number, h: number) {
  let best = { cols: 1, size: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const size = Math.min(w / cols, h / Math.ceil(n / cols));
    if (size > best.size) best = { cols, size };
  }
  return best;
}

/**
 * A number, drawn as what it counts: one square per test, byte or contract. When
 * the number changes the same squares fly to their new places. They also step
 * aside for the pointer.
 */
export function Tally({ count, of, active, className = "" }: { count: number; of?: number; active: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cells = useRef<Cell[]>([]);
  const now = useRef({ count, total: of ?? count });
  const dirty = useRef(true);

  useEffect(() => {
    now.current = { count, total: of ?? count };
    cells.current.forEach((c, i) => (c.wait = (i % 29) * 9 + Math.random() * 90));
    dirty.current = true;
  }, [count, of]);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!active || !el || !g) return;
    const still = prefersReducedMotion();
    let raf = 0;
    let w = 0;
    let h = 0;
    let before = performance.now();
    const pointer = { x: -1e4, y: -1e4 };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty.current = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      if (pointer.x > -80 && pointer.y > -80 && pointer.x < w + 80 && pointer.y < h + 80) dirty.current = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(50, time - before);
      before = time;
      if (!dirty.current || !w || !h) return;
      const { count: filled, total } = now.current;
      const { cols, size } = layout(total, w, h);
      const gap = Math.max(1, size * 0.16);
      const ease = still ? 1 : 1 - Math.exp(-dt / 85);
      const reach = Math.max(46, size * 0.8);
      let moving = false;
      g.clearRect(0, 0, w, h);
      while (cells.current.length < MOST) cells.current.push({ x: Math.random() * w, y: h + Math.random() * h * 0.4, s: 0, wait: cells.current.length * 1.6 });

      cells.current.forEach((c, i) => {
        const live = i < total;
        let tx = live ? (i % cols) * size : c.x;
        let ty = live ? Math.floor(i / cols) * size : h + size;
        const ts = live ? size - gap : 0;
        if (live && !still) {
          const dx = tx + size / 2 - pointer.x;
          const dy = ty + size / 2 - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          const push = Math.max(0, 1 - d / reach) ** 2 * reach * 0.45;
          tx += (dx / d) * push;
          ty += (dy / d) * push;
        }
        if (c.wait > 0 && !still) {
          c.wait -= dt;
          moving = true;
        } else {
          c.x += (tx - c.x) * ease;
          c.y += (ty - c.y) * ease;
          c.s += (ts - c.s) * ease;
          if (Math.abs(tx - c.x) + Math.abs(ty - c.y) + Math.abs(ts - c.s) > 0.15) moving = true;
        }
        if (c.s < 0.4) return;
        if (i < filled) {
          g.fillStyle = VOLT;
          g.fillRect(c.x, c.y, c.s, c.s);
        } else {
          g.strokeStyle = FAINT;
          g.lineWidth = 2;
          g.strokeRect(c.x + 1, c.y + 1, Math.max(0, c.s - 2), Math.max(0, c.s - 2));
        }
      });
      // at rest there is nothing to redraw
      dirty.current = moving;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [active]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
