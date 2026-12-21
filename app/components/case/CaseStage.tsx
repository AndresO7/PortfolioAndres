"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { ArtifactKind } from "../../lib/content";
import { gsap } from "../../lib/gsap";
import { useFitText, useInView } from "../../lib/hooks";
import { prefersReducedMotion } from "../../lib/reel";
import { hasWebGL } from "../../lib/webgl";
import { Letters } from "../Letters";

const FigureCanvas = dynamic(() => import("../three/FigureCanvas"), { ssr: false });
const never = () => () => {};

/** The opening shot of a case file: the project's name, and its figure to turn by hand. */
export function CaseStage({
  id,
  name,
  figure,
  drag,
  cursor,
}: {
  id: ArtifactKind;
  name: string;
  figure: string;
  drag: string;
  cursor: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const turn = useRef(0);
  const inView = useInView(stage, "0px");
  // null on the server and while hydrating, so nobody downloads the still they won't see
  const live = useSyncExternalStore(never, hasWebGL, () => null);
  useFitText(title, 1, ghost, () => window.innerHeight * 0.44, name);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".letter",
        { scaleY: 0, fontStretch: "125%" },
        { scaleY: 1, fontStretch: "62%", duration: 1.2, ease: "expo.out", stagger: 0.05, delay: 0.25, clearProps: "fontStretch" },
      );
    }, title);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <div
        ref={stage}
        data-figure={id}
        className="absolute inset-x-0 bottom-[26svh] top-[70px] touch-pan-y"
        data-cursor={live ? cursor : undefined}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) turn.current += e.movementX * 0.01;
        }}
      >
        {live && <FigureCanvas kind={id} turn={turn} active={inView} />}
        {live === false && <Image src={`/figures/${id}.png`} alt={figure} fill unoptimized className="object-contain" />}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image needs JavaScript to be of use here */}
          <img src={`/figures/${id}.png`} alt={figure} className="h-full w-full object-contain" />
        </noscript>
      </div>
      <p className="mono pointer-events-none absolute left-[var(--gutter)] top-[134px] max-w-[84vw] md:left-auto md:right-[var(--gutter)] md:top-[100px] md:max-w-[60vw] md:text-right">
        <span className="block text-acid">{figure}</span>
        {live && <span className="block opacity-80">{drag}</span>}
      </p>
      <div className="shell pointer-events-none absolute inset-x-0 bottom-[84px]">
        <div ref={title} style={{ fontSize: `min(44svh, ${(180 / name.length).toFixed(1)}vw)` }} className="display relative whitespace-nowrap" aria-hidden>
          <Letters text={name} />
          <span ref={ghost} data-ch={name} className="invisible absolute left-0 top-0 [font-stretch:62%]" />
        </div>
      </div>
    </>
  );
}
