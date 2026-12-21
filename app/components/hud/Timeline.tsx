"use client";

import { useEffect, useRef, useState } from "react";
import { sceneIds, type Content, type SceneId } from "../../lib/content";
import { gsap } from "../../lib/gsap";
import { pause } from "../../lib/player";
import { clamp, reel, scrollToSection } from "../../lib/reel";

type Chapter = { id: SceneId; start: number; end: number };

/** Every scene's share of the scroll, 0 → 1. A scene that spans two sections counts once. */
function measure(): Chapter[] {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  if (limit <= 0) return [];
  const starts = sceneIds.flatMap((id) => {
    const el = document.querySelector<HTMLElement>(`[data-scene="${id}"]`);
    return el ? [{ id, start: clamp((el.getBoundingClientRect().top + window.scrollY) / limit) }] : [];
  });
  return starts.map((c, i) => ({ ...c, end: starts[i + 1]?.start ?? 1 }));
}

/**
 * The scrubber: the page's length cut into its scenes, like chapters in a video
 * player. Click or drag to seek; each chapter is also a link to its scene.
 */
export function Timeline({ t }: { t: Content }) {
  const rail = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const live = useRef<Chapter[]>([]);

  useEffect(() => {
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        live.current = measure();
        setChapters(live.current);
      }, 120);
    };
    update();
    // covers resizes, fonts landing, a new language and the lab's rows opening
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const paint = () => {
      live.current.forEach((c, i) => {
        const fill = fills.current[i];
        if (fill) fill.style.transform = `scaleX(${clamp((reel.progress - c.start) / Math.max(1e-6, c.end - c.start))})`;
      });
    };
    gsap.ticker.add(paint);
    return () => gsap.ticker.remove(paint);
  }, []);

  const seek = (clientX: number, immediate: boolean) => {
    const box = rail.current?.getBoundingClientRect();
    const lenis = reel.lenis;
    if (!box || !lenis) return;
    lenis.scrollTo(clamp((clientX - box.left) / box.width) * lenis.limit, immediate ? { immediate } : { duration: 1.1 });
  };

  return (
    <nav aria-label={t.hud.timeline} className="absolute inset-x-[20px] bottom-[3px]">
      <div
        ref={rail}
        className="timeline flex h-[20px] items-center"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          pause();
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientX, false);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && Math.abs(e.movementX) > 0 && seek(e.clientX, true)}
      >
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            draggable={false}
            style={{ width: `${(c.end - c.start) * 100}%` }}
            // the pointer has already sought to an exact spot; the keyboard goes to the scene
            onClick={(e) => {
              e.preventDefault();
              if (e.detail === 0) scrollToSection(c.id);
            }}
            className="timeline-seg"
            data-cursor={t.hud.cursorSeek}
          >
            <span className="timeline-bar" aria-hidden>
              <span
                ref={(el) => {
                  fills.current[i] = el;
                }}
              />
            </span>
            <span className="timeline-label mono">
              {String(i + 1).padStart(2, "0")} {t.scenes[c.id]}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}
