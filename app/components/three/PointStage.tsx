"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { FigureId } from "../../lib/brief";
import { projectIds } from "../../lib/content";
import { beatPhase, clamp, prefersReducedMotion, reel } from "../../lib/reel";
import { AdaptiveCanvas } from "./AdaptiveCanvas";
import { dustCloud, figureCloud, loadPosterFont, wordCloud, type Cloud } from "./pointClouds";
import { srgb } from "./shaders";
import { ARTIFACTS } from "./WorkCanvas";

export type StageTarget = { figure: FigureId } | { word: string[] } | "dust";
export type StageState = {
  target: StageTarget;
  /** `full` fills the frame, `side` leaves half of it to the text, `under` stays below it on a phone */
  layout: "full" | "side" | "under";
  /** what the paper, acid and signal parts of a figure are drawn in */
  tones: [string, string, string];
};

const MORPH_S = 1.15;
const FOV = 34;
const CAMERA_Z = 7;

/* Per-point timing, shared by the shader and by the CPU when a morph is cut short. */
const SPREAD = 0.55;
const eased = (mix: number, seed: number) => {
  const k = clamp(mix * (1 + SPREAD) - seed * SPREAD);
  return k * k * k * (k * (k * 6 - 15) + 10);
};

const vertex = /* glsl */ `
  attribute vec3 aTo;
  attribute vec4 aSurfaceA;
  attribute vec4 aSurfaceB;
  attribute float aSeed;
  uniform float uMix;
  uniform float uTime;
  uniform float uBeat;
  uniform float uDotA;
  uniform float uDotB;
  uniform mat3 uTurn;
  uniform float uScale;
  uniform vec3 uShift;
  uniform vec3 uPointer;
  uniform float uAspect;
  uniform vec3 uTones[3];
  varying vec3 vColor;

  void main() {
    float k = clamp(uMix * ${(1 + SPREAD).toFixed(2)} - aSeed * ${SPREAD.toFixed(2)}, 0.0, 1.0);
    k = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);

    vec3 p = mix(position, uTurn * (aTo * uScale) + uShift, k);
    vec3 n = mix(aSurfaceA.xyz, uTurn * aSurfaceB.xyz, k);

    // in flight, points leave the straight line: a slow current, and depth
    float air = sin(3.14159 * k);
    vec3 q = p * 1.25 + vec3(0.0, uTime * 0.35, 0.0);
    p += vec3(sin(q.y * 1.9 + q.z) + sin(q.z * 2.7), cos(q.x * 1.6 + q.z * 0.7), sin(q.x * 1.3 + q.y * 2.1)) * air * 0.3;
    p.z += (aSeed - 0.35) * air * 2.6;
    p += vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 57.0), 0.0) * 0.006;

    // light sets the size of the dot, the way a halftone does
    float flatness = 1.0 - min(1.0, length(n) * 4.0);
    vec3 dir = normalize(n + vec3(0.0, 0.0, 1e-5));
    float light = max(dot(dir, normalize(vec3(0.55, 0.75, 0.8))), 0.0);
    float rim = pow(1.0 - abs(dir.z), 3.0);
    float lit = mix(0.46 + light * 0.85 + rim * 0.2, 1.0, flatness);
    // the far side of a solid stays hidden
    float seen = mix(smoothstep(-0.12, 0.1, dir.z), 1.0, max(flatness, air));

    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // the pointer parts the points like a hand in sand
    vec2 away = (gl_Position.xy / gl_Position.w - uPointer.xy) * vec2(uAspect, 1.0);
    float near = smoothstep(0.34, 0.0, length(away)) * uPointer.z;
    gl_Position.xy += normalize(away + 1e-5) / vec2(uAspect, 1.0) * near * (0.05 + 0.12 * aSeed) * gl_Position.w;

    float tone = k < 0.5 ? aSurfaceA.w : aSurfaceB.w;
    vColor = tone < 0.5 ? uTones[0] : tone < 1.5 ? uTones[1] : uTones[2];
    float size = mix(uDotA, uDotB, k) * lit * seen * (0.8 + 0.4 * fract(aSeed * 91.7)) * (1.0 + uBeat * 0.14);
    gl_PointSize = max(size * (${CAMERA_Z.toFixed(1)} / -mv.z), seen);
    if (seen < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 1.0); }
`;

/** Sampled once per visit. The key carries the point count, which depends on the screen. */
const cache = new Map<string, Cloud>();
const figureKey = (id: FigureId, count: number) => `figure:${id}:${count}`;

/** Never on screen: puts one figure together, fully built, for as long as it takes to sample it. */
function Model({ id, onReady }: { id: FigureId; onReady: (root: THREE.Object3D) => void }) {
  const root = useRef<THREE.Group>(null);
  const built = useRef(1);
  const frames = useRef(0);
  useFrame(() => {
    // the figure's own frame loop needs a turn or two to place its parts
    if (++frames.current === 3 && root.current) onReady(root.current);
  });
  const Artifact = id === "statue" ? null : ARTIFACTS[id];
  return (
    <group ref={root} visible={false}>
      {Artifact ? <Artifact local={built} /> : <StatueModel />}
    </group>
  );
}

function StatueModel() {
  const { scene } = useGLTF("/statue.glb");
  const copy = useMemo(() => {
    const c = scene.clone(true);
    const acid = new THREE.MeshBasicMaterial({ color: "#39ff14" });
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = acid;
    });
    return c;
  }, [scene]);
  return <primitive object={copy} />;
}

type Flight = { cloud: Cloud; key: string; layout: StageState["layout"]; at: number };

function Points({ stage, count }: { stage: StageState; count: number }) {
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const still = useMemo(() => prefersReducedMotion(), []);
  /** the figures still to be sampled, one at a time; what is on call next goes first */
  const wanted = stage.target !== "dust" && "figure" in stage.target ? stage.target.figure : null;
  const [sampled, setSampled] = useState(0);
  const [fontReady, setFontReady] = useState(false);
  const casting = useMemo(() => {
    void sampled;
    const missing = ([...projectIds, "statue"] as FigureId[]).filter((id) => !cache.has(figureKey(id, count)));
    return wanted && missing.includes(wanted) ? wanted : (missing[0] ?? null);
  }, [wanted, count, sampled]);

  useEffect(() => {
    let on = true;
    loadPosterFont().then(() => on && setFontReady(true));
    return () => {
      on = false;
    };
  }, []);

  const { points, geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const attr = (name: string, width: number) => {
      const a = new THREE.BufferAttribute(new Float32Array(count * width), width);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(name, a);
      return a;
    };
    const start = dustCloud(count);
    (attr("position", 3).array as Float32Array).set(start.position.map((v) => v * 3.4));
    (attr("aSurfaceA", 4).array as Float32Array).set(start.surface);
    attr("aTo", 3);
    attr("aSurfaceB", 4);
    const seeds = attr("aSeed", 1).array as Float32Array;
    for (let i = 0; i < count; i++) seeds[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uMix: { value: 0 },
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uDotA: { value: 1 },
        uDotB: { value: 1 },
        uTurn: { value: new THREE.Matrix3() },
        uScale: { value: 1 },
        uShift: { value: new THREE.Vector3() },
        uPointer: { value: new THREE.Vector3(9, 9, 0) },
        uAspect: { value: 1 },
        uTones: { value: [srgb("#efebe3"), srgb("#39ff14"), srgb("#ff3b1f")] },
      },
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    return { points: p, geometry: g, material: m };
  }, [count]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const flight = useRef<Flight | null>(null);
  const pointer = useRef({ x: 9, y: 9, power: 0, seen: 0 });
  const euler = useMemo(() => new THREE.Euler(), []);
  const turn4 = useMemo(() => new THREE.Matrix4(), []);

  useEffect(() => {
    const onMove = () => (pointer.current.seen = performance.now());
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Fly to whatever the stage asks for, from wherever every point is right now.
  useEffect(() => {
    const { target, layout } = stage;
    let key = "dust";
    let make = () => dustCloud(count);
    if (target !== "dust" && "word" in target) {
      if (!fontReady) return;
      key = `word:${target.word.join("/")}:${count}`;
      make = () => wordCloud(target.word, count);
    } else if (target !== "dust") {
      key = figureKey(target.figure, count);
      // still being sampled: this effect runs again once it is
      if (!cache.has(key)) return;
    }
    if (flight.current?.key === key) {
      flight.current.layout = layout;
      return;
    }
    const cloud = cache.get(key) ?? make();
    cache.set(key, cloud);

    const u = material.uniforms;
    const from = geometry.getAttribute("position") as THREE.BufferAttribute;
    const to = geometry.getAttribute("aTo") as THREE.BufferAttribute;
    const surfaceA = geometry.getAttribute("aSurfaceA") as THREE.BufferAttribute;
    const surfaceB = geometry.getAttribute("aSurfaceB") as THREE.BufferAttribute;
    if (flight.current) {
      const a = from.array as Float32Array;
      const b = to.array as Float32Array;
      const na = surfaceA.array as Float32Array;
      const nb = surfaceB.array as Float32Array;
      const seeds = geometry.getAttribute("aSeed").array;
      const e = (u.uTurn.value as THREE.Matrix3).elements;
      const s = u.uScale.value as number;
      const o = u.uShift.value as THREE.Vector3;
      for (let i = 0; i < count; i++) {
        const k = eased(u.uMix.value, seeds[i]);
        const p = i * 3;
        const n = i * 4;
        for (let axis = 0; axis < 3; axis++) {
          const landed = (e[axis] * b[p] + e[axis + 3] * b[p + 1] + e[axis + 6] * b[p + 2]) * s + o.getComponent(axis);
          a[p + axis] += (landed - a[p + axis]) * k;
          const facing = e[axis] * nb[n] + e[axis + 3] * nb[n + 1] + e[axis + 6] * nb[n + 2];
          na[n + axis] += (facing - na[n + axis]) * k;
        }
        if (k >= 0.5) na[n + 3] = nb[n + 3];
      }
      u.uDotA.value += (u.uDotB.value - u.uDotA.value) * u.uMix.value;
      from.needsUpdate = true;
      surfaceA.needsUpdate = true;
    }
    (to.array as Float32Array).set(cloud.position);
    (surfaceB.array as Float32Array).set(cloud.surface);
    to.needsUpdate = true;
    surfaceB.needsUpdate = true;
    u.uMix.value = 0;
    flight.current = { cloud, key, layout, at: performance.now() };
  }, [stage, count, fontReady, sampled, geometry, material]);

  useEffect(() => {
    (material.uniforms.uTones.value as THREE.Vector3[]).forEach((v, i) => v.copy(srgb(stage.tones[i])));
  }, [stage.tones, material]);

  useFrame((state, delta) => {
    const u = material.uniforms;
    const f = flight.current;
    const now = performance.now();
    const seconds = now / 1000;
    u.uTime.value = still ? 0 : seconds;
    u.uBeat.value = still ? 0 : Math.exp(-beatPhase(now) * 5);

    const aspect = size.width / size.height;
    const H = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const W = H * aspect;
    u.uAspect.value = aspect;
    camera.position.set(0, 0, CAMERA_Z);

    const hand = pointer.current;
    const awake = now - hand.seen < 1600 && !still ? 1 : 0;
    hand.power = THREE.MathUtils.damp(hand.power, awake, 5, delta);
    hand.x = hand.x > 2 ? reel.mouseX : THREE.MathUtils.damp(hand.x, reel.mouseX, 14, delta);
    hand.y = hand.y > 2 ? reel.mouseY : THREE.MathUtils.damp(hand.y, reel.mouseY, 14, delta);
    u.uPointer.value.set(hand.x, hand.y, hand.power);

    if (!f) {
      u.uDotA.value = u.uDotB.value = 1.6 * state.viewport.dpr;
      return;
    }
    u.uMix.value = still ? 1 : Math.min(1, (now - f.at) / 1000 / MORPH_S);

    const { cloud } = f;
    const wide = aspect > 1;
    let scale: number;
    if (f.layout === "full") {
      scale = Math.min((W * 0.9) / cloud.width, (H * 0.62) / cloud.height);
      u.uShift.value.set(0, 0, 0);
    } else if (wide) {
      scale = Math.min((W * 0.44) / cloud.width, (H * 0.7) / cloud.height);
      u.uShift.value.set(W * 0.245, 0, 0);
    } else {
      const under = f.layout === "under";
      scale = Math.min((W * 0.86) / cloud.width, (H * (under ? 0.3 : 0.36)) / cloud.height);
      u.uShift.value.set(0, H * (under ? -0.17 : 0.2), 0);
    }
    u.uScale.value = scale;

    const pixels = (scale * size.height) / H;
    const dot = Math.sqrt((cloud.area * pixels * pixels) / count);
    u.uDotB.value = clamp(dot * (f.key.startsWith("word") ? 1.12 : 1.25), 1.3, 6) * state.viewport.dpr;

    if (f.key.startsWith("word")) euler.set(-reel.mouseY * 0.1, reel.mouseX * 0.16, 0);
    else if (f.key.startsWith("figure:statue")) euler.set(0, -0.35 + Math.sin(seconds * 0.4) * 0.5 + reel.mouseX * 0.4, 0);
    else {
      // solids turn all the way round; the quipu is a curtain, so it only sways
      const t = still ? 0 : (now - f.at) / 1000;
      const quipu = f.key.startsWith("figure:quipu");
      const yaw = quipu ? Math.sin(t * 0.45) * 0.5 : 0.45 + t * 0.2;
      const tilt = quipu ? 0.12 : f.key.startsWith("figure:sovran") ? 0.26 : 0.52;
      euler.set(tilt - reel.mouseY * 0.12, yaw + reel.mouseX * 0.4, 0);
    }
    u.uTurn.value.setFromMatrix4(turn4.makeRotationFromEuler(euler));
  });

  return (
    <>
      <primitive object={points} />
      {casting && (
        <Suspense key={casting} fallback={null}>
          <Model
            id={casting}
            onReady={(root) => {
              cache.set(figureKey(casting, count), figureCloud(root, count));
              setSampled((n) => n + 1);
            }}
          />
        </Suspense>
      )}
    </>
  );
}

/**
 * One set of points that becomes everything: a requirement set in type, then
 * the figure of the project that answers it, then the next requirement.
 */
export default function PointStage({ stage }: { stage: StageState }) {
  // half as many on a phone, where they'd sit closer than its pixels anyway
  const [count] = useState(() => (window.innerWidth < 768 ? 20_000 : 44_000));
  return (
    <AdaptiveCanvas
      active
      over
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: FOV, position: [0, 0, CAMERA_Z], near: 0.1, far: 40 }}
    >
      <Points stage={stage} count={count} />
    </AdaptiveCanvas>
  );
}
