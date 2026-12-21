import * as THREE from "three";

/**
 * Turns things into clouds of points: the reel's own 3D figures, sampled over
 * their surfaces, and words, sampled from the page's own typeface. Every cloud
 * has the same number of points in the same top-to-bottom order, so any one can
 * become any other.
 */
export type Cloud = {
  /** xyz per point, centred on the origin */
  position: Float32Array;
  /** surface normal, then which of the palette's three tones the point takes */
  surface: Float32Array;
  /** extent once turned freely around the vertical axis */
  width: number;
  height: number;
  /** area it covers, in its own units: what the dot size is worked out from */
  area: number;
};

/** paper, acid, signal: the only colours the figures are drawn in */
const TONES = ["#efebe3", "#39ff14", "#ff3b1f"].map((hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
});
const toneOf = (r: number, g: number, b: number) =>
  TONES.findIndex(([tr, tg, tb]) => Math.abs(tr - r) + Math.abs(tg - g) + Math.abs(tb - b) < 0.06);

/** How much of the points a line earns: as if it were a ribbon this wide. */
const LINE_WIDTH = 0.05;

type Piece = { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3 | null; n: THREE.Vector3; tone: number; weight: number };

const colour = new THREE.Color();

function materialTone(o: THREE.Mesh | THREE.LineSegments) {
  const m = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.Material & {
    uniforms?: Record<string, { value: THREE.Vector3 }>;
    color?: THREE.Color;
  };
  const on = m.uniforms?.uOn?.value;
  if (on) return toneOf(on.x, on.y, on.z);
  if (!m.color) return 1;
  m.color.getRGB(colour, THREE.SRGBColorSpace);
  return toneOf(colour.r, colour.g, colour.b);
}

function pieces(root: THREE.Object3D): Piece[] {
  const out: Piece[] = [];
  const toRoot = new THREE.Matrix4();
  const m = new THREE.Matrix4();
  const at = new THREE.Matrix4();
  root.updateWorldMatrix(true, true);
  // some figures are posed for the reel's own camera; measured from inside that pose, they stand upright
  const inverse = (root.children[0] ?? root).matrixWorld.clone().invert();

  const visit = (o: THREE.Object3D) => {
    // the model as a whole is kept off screen; a part hidden inside it is hidden on purpose
    if (o !== root && !o.visible) return;
    collect(o);
    o.children.forEach(visit);
  };
  const collect = (o: THREE.Object3D) => {
    const mesh = o as THREE.Mesh & THREE.InstancedMesh & { isLineSegments?: boolean };
    // captions are type, not figure
    if ("text" in o || !(mesh.isMesh || mesh.isLineSegments)) return;
    const pos = mesh.geometry.getAttribute("position");
    if (!pos) return;
    const index = mesh.geometry.getIndex();
    const range = mesh.geometry.drawRange;
    const total = index ? index.count : pos.count;
    const end = Math.min(total, range.start + (Number.isFinite(range.count) ? range.count : total));
    const id = (i: number) => (index ? index.getX(i) : i);
    toRoot.multiplyMatrices(inverse, mesh.matrixWorld);
    const base = materialTone(mesh);

    const copies = mesh.isInstancedMesh ? mesh.count : 1;
    for (let k = 0; k < copies; k++) {
      m.copy(toRoot);
      let tone = base;
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(k, at);
        m.multiply(at);
        const c = mesh.instanceColor;
        if (c) tone = toneOf(c.getX(k), c.getY(k), c.getZ(k));
      }
      if (tone < 0) continue;
      const step = mesh.isLineSegments ? 2 : 3;
      for (let i = range.start; i + step <= end; i += step) {
        const a = new THREE.Vector3().fromBufferAttribute(pos, id(i)).applyMatrix4(m);
        const b = new THREE.Vector3().fromBufferAttribute(pos, id(i + 1)).applyMatrix4(m);
        if (step === 2) {
          out.push({ a, b, c: null, n: new THREE.Vector3(), tone, weight: a.distanceTo(b) * LINE_WIDTH });
          continue;
        }
        const c = new THREE.Vector3().fromBufferAttribute(pos, id(i + 2)).applyMatrix4(m);
        const n = b.clone().sub(a).cross(c.clone().sub(a));
        const twice = n.length();
        if (twice > 1e-9) out.push({ a, b, c, n: n.divideScalar(twice), tone, weight: twice / 2 });
      }
    }
  };
  visit(root);
  return out;
}

/** Put the points in reading order and hand them back as buffers centred on the origin. */
function finish(xyz: Float32Array, surface: Float32Array, area: number, turns: boolean): Cloud {
  const count = xyz.length / 3;
  const box = new THREE.Box3().setFromArray(xyz as unknown as number[]);
  const mid = box.getCenter(new THREE.Vector3());
  const order = Array.from({ length: count }, (_, i) => i).sort((p, q) => xyz[q * 3 + 1] - xyz[p * 3 + 1]);
  const position = new Float32Array(count * 3);
  const sorted = new Float32Array(count * 4);
  let reach = 0;
  order.forEach((from, to) => {
    const x = xyz[from * 3] - mid.x;
    const z = xyz[from * 3 + 2] - mid.z;
    position.set([x, xyz[from * 3 + 1] - mid.y, z], to * 3);
    sorted.set(surface.subarray(from * 4, from * 4 + 4), to * 4);
    reach = Math.max(reach, turns ? Math.hypot(x, z) : Math.abs(x));
  });
  return { position, surface: sorted, width: reach * 2, height: box.max.y - box.min.y, area };
}

/** Points spread evenly over everything `root` draws. */
export function figureCloud(root: THREE.Object3D, count: number): Cloud {
  const all = pieces(root);
  const total = all.reduce((sum, p) => sum + p.weight, 0);
  const xyz = new Float32Array(count * 3);
  const surface = new Float32Array(count * 4);
  const p = new THREE.Vector3();
  let k = 0;
  let passed = all[0]?.weight ?? 0;
  for (let i = 0; i < count && all.length; i++) {
    // walk the total area in equal steps: no clumps, no bare patches
    const target = ((i + Math.random()) / count) * total;
    while (passed < target && k < all.length - 1) passed += all[++k].weight;
    const { a, b, c, n, tone } = all[k];
    if (c) {
      let u = Math.random();
      let v = Math.random();
      if (u + v > 1) [u, v] = [1 - u, 1 - v];
      p.copy(a).multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v);
    } else p.lerpVectors(a, b, Math.random());
    xyz.set([p.x, p.y, p.z], i * 3);
    surface.set([n.x, n.y, n.z, tone], i * 4);
  }
  return finish(xyz, surface, total * 0.36, true);
}

const RASTER = 1000;
const FONT = (px: number) => `900 extra-condensed ${px}px "Archivo Variable", "Arial Narrow", sans-serif`;

export const loadPosterFont = () => document.fonts?.load(FONT(100), "ABC").catch(() => []) ?? Promise.resolve([]);

/** Poster lines, each set to the full width, as points. One unit wide. */
export function wordCloud(lines: string[], count: number): Cloud {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const set = lines.map((line) => {
    const text = line.toUpperCase();
    ctx.font = FONT(100);
    const m = ctx.measureText(text);
    // a two-letter line shouldn't tower over the rest
    const size = Math.min(100 * (RASTER / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight)), 760);
    ctx.font = FONT(size);
    const fit = ctx.measureText(text);
    return { text, size, left: fit.actualBoundingBoxLeft, width: fit.actualBoundingBoxLeft + fit.actualBoundingBoxRight, up: fit.actualBoundingBoxAscent, down: fit.actualBoundingBoxDescent };
  });
  const gap = 34;
  const height = Math.ceil(set.reduce((h, l) => h + l.up + l.down, 0) + gap * (set.length - 1));
  canvas.width = RASTER;
  canvas.height = height;
  const bottoms: number[] = [];
  let y = 0;
  for (const l of set) {
    ctx.font = FONT(l.size);
    ctx.fillText(l.text, l.left + (RASTER - l.width) / 2, y + l.up);
    y += l.up + l.down + gap;
    bottoms.push(y - gap / 2);
  }

  const alpha = ctx.getImageData(0, 0, RASTER, height).data;
  const inked: number[] = [];
  for (let i = 0; i < RASTER * height; i++) if (alpha[i * 4 + 3] > 127) inked.push(i);

  const xyz = new Float32Array(count * 3);
  const surface = new Float32Array(count * 4);
  for (let i = 0; i < count && inked.length; i++) {
    const at = inked[Math.min(inked.length - 1, Math.floor(((i + Math.random()) / count) * inked.length))];
    const px = (at % RASTER) + Math.random();
    const py = Math.floor(at / RASTER) + Math.random();
    const line = bottoms.findIndex((b) => py <= b);
    xyz.set([px / RASTER, -py / RASTER, (Math.random() - 0.5) * 0.03], i * 3);
    // no normal: type is lit evenly. The last line takes the accent.
    surface.set([0, 0, 0, line === set.length - 1 ? 1 : 0], i * 4);
  }
  return finish(xyz, surface, inked.length / (RASTER * RASTER), false);
}

/** Loose dust, for when there is nothing to show yet. */
export function dustCloud(count: number): Cloud {
  const xyz = new Float32Array(count * 3);
  const surface = new Float32Array(count * 4);
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    p.randomDirection().multiplyScalar(0.75 + Math.random() ** 3 * 0.9);
    xyz.set([p.x, p.y, p.z], i * 3);
    surface.set([0, 0, 0, Math.random() < 0.22 ? 1 : 0], i * 4);
  }
  return finish(xyz, surface, 1.4, true);
}
