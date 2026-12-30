/**
 * The workbench: pieces sorted by material, painted by where they are, roughened by noise, and
 * put together into one model that can be posed. Everything is built in millimetres; the finished model stands in metres.
 */
import * as THREE from 'three';
import {BentMesh} from './bend';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {block, curve, mirrored, rod, slab, tube, turned} from './solids';
import type {Vec} from './plans/types';

export {block, curve, mirrored, rod, slab, tube, turned};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const {lerp, clamp, smoothstep, smootherstep, degToRad} = THREE.MathUtils;

/** How far through each thing it does a model stands, by name, 0 to 1. */
export type Levels = Readonly<Record<string, number>>;

/** A note: how high (twelfths of an octave over C), when between two poses (0 to 1), and how hard it is struck (0 to 1). */
export interface Strike {pitch: number; at: number; loud: number}

/** A model that stands on y = 0, in metres. */
/** A nearer look on the page, in place of the wider one a film takes, by `much`: at which point (metres from the middle of the model), how much is to be seen there (metres, across the picture's shorter side), and how far it climbs over and goes round. The table comes to rest for it. */
export interface Close {much: number; at: readonly [number, number, number]; wide: number; over: number; round: number}
export interface LibraryModel {
  root: THREE.Group;
  /** Its size as drawn. */
  box: THREE.Box3;
  /** Seconds what it does takes from one end to the other. */
  seconds: number;
  /** How far through what it does it stands (0 as drawn, 1 all the way), at a time in seconds (0 as still as drawn). One that does several things is told how far through each. */
  pose(amount: number, time: number, levels?: Levels): void;
  /** Where the eye should be for what it does now: how far up in metres, and how many times as far away; and how far it climbs over the model and goes round it (radians). `face`: from which side what is written on it is read (radians round it, 0 in front of +z), and how much that matters now, 0 to 1. */
  view?(): {up: number; far: number; over?: number; round?: number; face?: {from: number; much: number}; close?: Close};
  /** What it looks up in itself before it writes: each character, its row and column, and whether it had to be cut first. */
  readonly finds?: readonly {word: string; row: number; col: number; cut: boolean}[];
  /** What it strikes on its way from one pose to the next, for a model that makes music. */
  strikes?(before: Levels, after: Levels): Strike[];
  dispose(): void;
}

/** The same numbers in the same order for a seed, 0 to 1. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
}
const cell = (x: number, y: number, z: number) => {let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;};
/** Smooth noise, 0 to 1. */
export function noise(x: number, y: number, z: number): number {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (t: number) => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), w = s(z - c);
  const row = (j: number, k: number) => cell(a, j, k) * (1 - u) + cell(a + 1, j, k) * u;
  return (row(b, c) * (1 - v) + row(b + 1, c) * v) * (1 - w) + (row(b, c + 1) * (1 - v) + row(b + 1, c + 1) * v) * w;
}
/** Noise over noise, from large to fine, 0 to 1. */
export const layers = (x: number, y: number, z: number, n = 3): number => {let sum = 0, size = 1, all = 0; for (let i = 0; i < n; i++) {sum += noise(x * 2 ** i, y * 2 ** i, z * 2 ** i) * size; all += size; size *= 0.5;} return sum / all;};

export type Paint = THREE.ColorRepresentation | ((p: THREE.Vector3, n: THREE.Vector3) => THREE.Color);
const swatch = new Map<string, THREE.Color>();
/** A colour, kept so that painting a large piece makes none anew. */
export const ink = (c: string): THREE.Color => {let k = swatch.get(c); if (!k) {k = new THREE.Color(c); swatch.set(c, k);} return k;};
const mixed = new THREE.Color();
/** Between two colours; the same object every time, so use it at once. */
export const blend = (a: string | THREE.Color, b: string | THREE.Color, t: number): THREE.Color => mixed.copy(typeof a === 'string' ? ink(a) : a).lerp(typeof b === 'string' ? ink(b) : b, clamp(t, 0, 1));

export interface Place {at?: Vec; /** Radians about x, y, z. */ turn?: Vec; scale?: number | Vec; paint?: Paint}
export function placed(g: THREE.BufferGeometry, {at, turn, scale}: Place): THREE.BufferGeometry {
  if (scale !== undefined) {const s = typeof scale === 'number' ? [scale, scale, scale] as Vec : scale; g.scale(...s);}
  if (turn) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)));
  if (at) g.translate(...at);
  return g;
}
/** Gives every corner its colour. */
export function painted(g: THREE.BufferGeometry, paint: Paint): THREE.BufferGeometry {
  const at = g.attributes.position, nor = g.attributes.normal, out = new Float32Array(at.count * 3), p = V(0, 0, 0), n = V(0, 0, 0), flat = typeof paint === 'function' ? null : new THREE.Color(paint);
  for (let i = 0; i < at.count; i++) {const c = flat ?? (paint as (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color)(p.fromBufferAttribute(at, i), n.fromBufferAttribute(nor, i)); out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b;}
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}
/** Pushes the surface in and out along its normals; corners that touch stay together. */
export function shaped(g: THREE.BufferGeometry, push: (p: THREE.Vector3, n: THREE.Vector3) => number): THREE.BufferGeometry {
  for (const name of Object.keys(g.attributes)) if (name !== 'position') g.deleteAttribute(name);
  const m = mergeVertices(g, 1e-3); m.computeVertexNormals();
  const at = m.attributes.position, nor = m.attributes.normal, p = V(0, 0, 0), n = V(0, 0, 0), moved: number[] = [];
  for (let i = 0; i < at.count; i++) {p.fromBufferAttribute(at, i); n.fromBufferAttribute(nor, i); const d = push(p, n); moved.push(p.x + n.x * d, p.y + n.y * d, p.z + n.z * d);}
  m.setAttribute('position', new THREE.Float32BufferAttribute(moved, 3)); m.computeVertexNormals();
  return m;
}
/** A stone, a cloud, a clump: a ball of a size, knocked about. */
export const lump = (r: number | Vec, rough: number, seed = 0, detail = 5, grain = 0.12): THREE.BufferGeometry => {
  const s = typeof r === 'number' ? [r, r, r] as Vec : r, big = Math.max(...s);
  return shaped(evenBall(detail).scale(...s), (p) => (layers(p.x * grain + seed, p.y * grain + seed * 1.7, p.z * grain, 3) - 0.5) * 2 * rough * big);
};
/** A surface of `rows` by `cols` cells through a function of two shares, 0 to 1. `round` closes it across the columns. */
export function sheetOf(rows: number, cols: number, at: (u: number, v: number) => THREE.Vector3 | Vec, round = false): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [], w = round ? cols : cols + 1;
  for (let i = 0; i <= rows; i++) for (let k = 0; k < w; k++) {const p = at(i / rows, k / cols); if (Array.isArray(p)) pos.push(...p); else pos.push(p.x, p.y, p.z);}
  for (let i = 0; i < rows; i++) for (let k = 0; k < cols; k++) {const a = i * w + k, b = i * w + (k + 1) % w, c = a + w, d = b + w; idx.push(a, b, c, b, d, c);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** A path made smooth and even. */
export const run = (points: (THREE.Vector3 | Vec)[], n: number, closed = false): THREE.Vector3[] =>
  new THREE.CatmullRomCurve3(points.map((p) => Array.isArray(p) ? V(...p) : p), closed, 'centripetal').getSpacedPoints(n);

/** A spur gear about +y: its teeth, the radius they stand on, how thick, and the hole in it. */
export function gear(teeth: number, r: number, thick: number, bore: number, spokes = 5): THREE.BufferGeometry {
  const high = TAU * r / teeth * 0.42, s = new THREE.Shape(), step = TAU / teeth, at = (a: number, d: number) => new THREE.Vector2(Math.cos(a) * d, Math.sin(a) * d);
  s.setFromPoints(Array.from({length: teeth}, (_, i) => {const a = i * step; return [at(a, r - high), at(a + step * 0.16, r + high * 0.9), at(a + step * 0.42, r + high * 0.9), at(a + step * 0.58, r - high)];}).flat());
  const hole = (x: number, y: number, q: number) => {const h = new THREE.Path(); h.absarc(x, y, q, 0, TAU, true); s.holes.push(h);};
  hole(0, 0, bore); if (spokes) for (let i = 0; i < spokes; i++) {const a = i / spokes * TAU; hole(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * Math.min(0.24, 1.1 / spokes));}
  return new THREE.ExtrudeGeometry(s, {depth: thick, bevelEnabled: false, curveSegments: 10}).translate(0, 0, -thick / 2).rotateX(-Math.PI / 2);
}
const TAU = Math.PI * 2;
/** A rigid piece: geometry sorted by material, one mesh for each in the end. */
export class Part {
  private readonly stock = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(material: THREE.Material, g: THREE.BufferGeometry, place: Place = {}): this {
    placed(g, place);
    const colored = (material as THREE.MeshStandardMaterial).vertexColors;
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && !(name === 'color' && colored)) g.deleteAttribute(name);
    if (colored && (place.paint !== undefined || !g.attributes.color)) painted(g, place.paint ?? 0xffffff);
    const list = this.stock.get(material); if (list) list.push(g); else this.stock.set(material, [g]);
    return this;
  }
  /** The same on the other side of the middle (z). */
  both(material: THREE.Material, g: THREE.BufferGeometry, place: Place = {}): this {
    const twin = mirrored(placed(g.clone(), place)); this.add(material, g, place);
    return this.add(material, twin, {paint: place.paint});
  }
  geometry(material: THREE.Material): THREE.BufferGeometry | null {
    const list = this.stock.get(material); if (!list?.length) return null;
    const parts = list.map((g) => g.index ? g : g.setIndex(Array.from({length: g.attributes.position.count}, (_, i) => i)));
    return parts.length > 1 ? mergeGeometries(parts)! : parts[0];
  }
  build(name: string, shadows = true): THREE.Group {
    const group = new THREE.Group(); group.name = name;
    for (const material of this.stock.keys()) {const mesh = new THREE.Mesh(this.geometry(material)!, material); mesh.name = `${name}_${material.name || group.children.length}`; mesh.castShadow = shadows && !material.transparent; mesh.receiveShadow = shadows; group.add(mesh);}
    return group;
  }
}

export interface Matter extends Omit<THREE.MeshPhysicalMaterialParameters, 'color'> {color?: THREE.ColorRepresentation}
/** A material; without a colour it takes the colours its pieces are painted with. */
const GOLD = (1 + Math.sqrt(5)) / 2;
/** A round ball of even triangles, one across its radius. */
export const evenBall = (detail: number): THREE.BufferGeometry => new THREE.PolyhedronGeometry([-1, GOLD, 0, 1, GOLD, 0, -1, -GOLD, 0, 1, -GOLD, 0, 0, -1, GOLD, 0, 1, GOLD, 0, -1, -GOLD, 0, 1, -GOLD, GOLD, 0, -1, GOLD, 0, 1, -GOLD, 0, -1, -GOLD, 0, 1],
  [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1], 1, detail);
export function matter(name: string, {color, ...rest}: Matter = {}): THREE.MeshStandardMaterial {
  const Kind = rest.clearcoat || rest.transmission || rest.sheen || rest.iridescence ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new Kind({roughness: 0.6, ...rest, color: color ?? 0xffffff, vertexColors: color === undefined}); m.name = name;
  return m;
}
/** Light in the air: drawn over what is behind it, never lit and never in a shadow. */
export function glow(name: string, color: THREE.ColorRepresentation, opacity: number, painted = false): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors: painted, toneMapped: false}); m.name = name;
  return m;
}
/** A flat picture that turns to whoever looks at it, just before it is drawn. */
export class Halo extends THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  override frustumCulled = false;
  override onBeforeRender = (_r: unknown, _s: unknown, camera: THREE.Camera): void => {this.matrixWorld.decompose(place, turn, size3); this.matrixWorld.compose(place, camera.getWorldQuaternion(turn), size3);};
}
const place = new THREE.Vector3(), turn = new THREE.Quaternion(), size3 = new THREE.Vector3();
let soft: THREE.DataTexture | null = null;
/** A soft round glow that always faces the camera, `size` across. */
export function halo(name: string, color: THREE.ColorRepresentation, size: number): Halo {
  if (!soft) {
    const n = 64, data = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) {const d = Math.hypot((i % n) - 31.5, Math.floor(i / n) - 31.5) / 31.5, v = Math.max(0, 1 - d) ** 2.2; data.set([255, 255, 255, Math.round(v * 255)], i * 4);}
    soft = new THREE.DataTexture(data, n, n); soft.magFilter = soft.minFilter = THREE.LinearFilter; soft.needsUpdate = true;
  }
  const s = new Halo(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: soft, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}));
  s.name = name; s.scale.setScalar(size); return effect(s);
}
/** Many of one thing: a mesh for `count` copies, each put in place by `set`. */
export function many(name: string, g: THREE.BufferGeometry, material: THREE.Material, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(g, material, count); mesh.name = name; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
/** Marks what is light or water in the air, not a part of the thing (left out of shadows and downloads). */
export const effect = <T extends THREE.Object3D>(o: T): T => {o.userData.effect = true; o.traverse((c) => {c.castShadow = false; c.receiveShadow = false;}); return o;};

/** Puts a model together from its millimetre-sized body. */
export function finish(name: string, body: THREE.Group, box: [Vec, Vec], seconds: number, pose: LibraryModel['pose']): LibraryModel {
  const root = new THREE.Group(); root.name = name; body.scale.setScalar(0.001); root.add(body);
  root.traverse((o) => {if (o instanceof THREE.Mesh && !o.name) o.name = `${o.parent!.name}_${(o.material as THREE.Material).name}`;}); // Every part has a name in a downloaded file
  pose(0, 0); root.updateMatrixWorld(true);
  return {
    root, seconds, pose, box: new THREE.Box3(V(...box[0]).multiplyScalar(0.001), V(...box[1]).multiplyScalar(0.001)),
    dispose() {
      root.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose(); if (o instanceof BentMesh) o.skeleton.dispose();
        for (const m of (Array.isArray(o.material) ? o.material : [o.material]) as THREE.Material[]) {for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose(); m.dispose();}
      });
      root.removeFromParent();
    },
  };
}
