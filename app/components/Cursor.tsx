"use client";

import { useEffect, useRef } from "react";
import { useT } from "../lib/i18n";

/**
 * A difference-blended square, and beside it a label that says what a click
 * will do. The label hangs off the pointer, so it never covers what it names.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const t = useT();
  const fallback = useRef(t.hud.cursorOpen);
  useEffect(() => {
    fallback.current = t.hud.cursorOpen;
  }, [t]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = root.current;
    const tag = label.current;
    if (!el || !tag) return;
    document.documentElement.classList.add("has-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let raf = 0;
    let shown = false;
    let movedAt = 0;
    let frame = 0;

    const read = (under: Element | null) => {
      const target = under?.closest?.("a, button, [data-cursor]");
      const text = target ? target.getAttribute("data-cursor") ?? fallback.current : "";
      // on the way out the label keeps its word while it fades
      if (target && tag.textContent !== text) tag.textContent = text;
      el.dataset.active = tag.dataset.active = target && text ? "1" : "0";
    };

    const onMove = (e: PointerEvent) => {
      movedAt = performance.now();
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
      }
      el.style.opacity = "1";
      tag.style.visibility = "visible";
      read(e.target as Element | null);
    };
    const onLeave = () => {
      shown = false;
      el.style.opacity = "0";
      tag.style.visibility = "hidden";
    };
    const loop = () => {
      x += (tx - x) * 0.24;
      y += (ty - y) * 0.24;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      // below and to the right, unless that would run off the screen
      const dx = x + 150 > window.innerWidth ? "calc(-100% - 14px)" : "14px";
      const dy = y + 56 > window.innerHeight ? "calc(-100% - 14px)" : "18px";
      tag.style.transform = `translate3d(${x}px, ${y}px, 0) translate(${dx}, ${dy})`;
      // the page can change under a hand that isn't moving
      if (shown && ++frame % 12 === 0) {
        read(document.elementFromPoint(tx, ty));
        // and while a film plays, a resting cursor gets out of its way
        if (performance.now() - movedAt > 1800 && document.querySelector('.booth[data-phase="film"]')) {
          el.style.opacity = "0";
          tag.style.visibility = "hidden";
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={root} className="cursor pointer-events-none fixed left-0 top-0 z-[120] opacity-0 mix-blend-difference" data-active="0" aria-hidden />
      <div ref={label} className="cursor-label pointer-events-none fixed left-0 top-0 z-[121]" data-active="0" aria-hidden />
      <style>{`
        .cursor::before {
          content: ""; position: absolute; left: 0; top: 0;
          width: 12px; height: 12px; background: #efebe3;
          transform: translate(-50%, -50%);
          transition: transform .25s cubic-bezier(.2,.9,.1,1);
        }
        .cursor[data-active="1"]::before { transform: translate(-50%, -50%) rotate(45deg) scale(.85); }
        .cursor-label {
          padding: 5px 9px; border: 2px solid #0a0a0a; background: #efebe3; color: #0a0a0a;
          font-family: var(--font-mono); font-size: 13px; font-weight: 700; line-height: 1;
          text-transform: uppercase; white-space: nowrap;
          opacity: 0; visibility: hidden; transition: opacity .15s;
        }
        .cursor-label[data-active="1"] { opacity: 1; }
      `}</style>
    </>
  );
}
