"use client";

import { useState, type ComponentProps } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

/**
 * A canvas that stops rendering off-screen, and drops to one pixel per point if
 * the machine can't hold 40 FPS. The dither is sized in points, so it looks the
 * same at either resolution.
 */
export function AdaptiveCanvas({ active, children, ...rest }: ComponentProps<typeof Canvas> & { active: boolean }) {
  const [dpr, setDpr] = useState<number | [number, number]>([1, 2]);
  return (
    <Canvas {...rest} dpr={dpr} frameloop={active ? "always" : "never"}>
      <PerformanceMonitor bounds={() => [40, 1000]} onDecline={() => setDpr(1)} />
      {children}
    </Canvas>
  );
}
