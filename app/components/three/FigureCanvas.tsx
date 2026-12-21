"use client";

import { Suspense, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { ArtifactKind } from "../../lib/content";
import { prefersReducedMotion, reel } from "../../lib/reel";
import { AdaptiveCanvas } from "./AdaptiveCanvas";
import { ditherMaterials } from "./shaders";
import { ARTIFACTS } from "./WorkCanvas";

/** Seconds a figure takes to build when nothing is scrubbing it. */
const BUILD_S = 7;

function Solo({ kind, turn }: { kind: ArtifactKind; turn: RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const local = useRef(0);
  const elapsed = useRef(0);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, 0.1);
    let t = prefersReducedMotion() ? 1 : elapsed.current / BUILD_S;
    // Quasar's loop is its subject: keep failing, observing and repairing
    if (kind === "quasar" && t > 1) t = 0.36 + ((t - 1) % 0.9);
    local.current = Math.min(1, t);

    const g = group.current;
    if (g) {
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (turn.current ?? 0) + reel.mouseX * 0.25, 8, delta);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -reel.mouseY * 0.08, 6, delta);
    }
    const narrow = size.width / size.height;
    camera.position.set(0, 1.9, narrow < 0.75 ? 10.4 : narrow < 1.1 ? 8 : 6.6);
    camera.lookAt(0, -0.1, 0);
    ditherMaterials.forEach((m) => (m.uniforms.uDot.value = 2.5 * dpr));
  });

  const Artifact = ARTIFACTS[kind];
  return (
    <group ref={group}>
      <Artifact local={local} />
    </group>
  );
}

/** One project's figure on a transparent stage, for its case file. `turn` is how far the visitor has spun it. */
export default function FigureCanvas({ kind, turn, active }: { kind: ArtifactKind; turn: RefObject<number>; active: boolean }) {
  return (
    <AdaptiveCanvas
      active={active}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 34, position: [0, 1.9, 6.6], near: 0.1, far: 60 }}
    >
      <Suspense fallback={null}>
        <Solo kind={kind} turn={turn} />
      </Suspense>
    </AdaptiveCanvas>
  );
}
