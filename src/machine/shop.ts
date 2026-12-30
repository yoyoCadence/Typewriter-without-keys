/** What the finer models are made with: things turned about an axis, lines cut into brass, wood and leather laid on by the grain. */
import * as THREE from 'three';
import {V, block, lerp, painted, placed, sheetOf, slab, type Place} from './kit';
import type {Vec} from './plans/types';

type P = [number, number];
const TAU = Math.PI * 2;

/** A box from corner to corner. */
export const bx = ([a, b, c]: Vec, [d, e, f]: Vec, edge = 0.4): THREE.BufferGeometry => block(Math.abs(d - a), Math.abs(e - b), Math.abs(f - c), edge).translate((a + d) / 2, (b + e) / 2, (c + f) / 2);
/** Something turned about x: its outline as places along x and radii, gone round with the outside to the left. Each stretch is its own surface, so its edges are crisp; `soft` rounds them into one another. */
export function spun(outline: P[], n = 72, soft = false): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], slope = outline.slice(1).map(([x, r], i): P => {const [a, b] = outline[i], l = Math.hypot(x - a, r - b) || 1; return [-(r - b) / l, (x - a) / l];});
  for (let i = 0; i + 1 < outline.length; i++) {
    const [p, q] = [outline[i], outline[i + 1]], mean = (a: P, b?: P): P => {if (!soft || !b) return a; const l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / l, (a[1] + b[1]) / l];}, m = mean(slope[i], slope[i - 1]), o = mean(slope[i], slope[i + 1]), base = pos.length / 3;
    for (let k = 0; k <= n; k++) {const c = Math.cos(k / n * TAU), s = Math.sin(k / n * TAU); for (const [[x, r], [u, v]] of [[p, m], [q, o]]) {pos.push(x, r * c, r * s); nor.push(u, v * c, v * s);}}
    for (let k = 0; k < n; k++) {const a = base + k * 2; if (p[1] > 1e-6) idx.push(a, a + 2, a + 1); if (q[1] > 1e-6) idx.push(a + 1, a + 2, a + 3);}
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
/** A tube about x with its edges broken: from, to, the hole, the outside. */
export const hoop = (a: number, b: number, r0: number, r1: number, c = 0.3, n = 72): THREE.BufferGeometry => spun([[a, r1 - c], [a + c, r1], [b - c, r1], [b, r1 - c], [b, r0 + c], [b - c, r0], [a + c, r0], [a, r0 + c], [a, r1 - c]], n);
export const disc = (a: number, b: number, r: number, c = 0.3, n = 48): THREE.BufferGeometry => spun([[a, 0], [a, r - c], [a + c, r], [b - c, r], [b, r - c], [b, 0]], n);
/** A rim cut with grooves for the fingers, about x. */
export const milled = (a: number, b: number, r: number, teeth: number, deep: number): THREE.BufferGeometry => {const g = sheetOf(1, teeth * 4, (u, v) => {const k = Math.round(v * teeth * 4), t = (k + 0.5) / (teeth * 4) * TAU, q = k % 4 < 2 ? r : r - deep; return [lerp(a, b, u), Math.cos(t) * q, Math.sin(t) * q];}, true).toNonIndexed(); g.computeVertexNormals(); return g;};
/** A bar with round ends from (0, 0) to (long, 0), narrower between them. */
export const linked = (long: number, end: number, waist: number, thick: number): THREE.BufferGeometry => {const a = Math.asin(waist / end), at = (x: number, from: number): P[] => Array.from({length: 13}, (_, i): P => {const t = from + a + (TAU - 2 * a) * i / 12; return [x + Math.cos(t) * end, Math.sin(t) * end];}); return slab([...at(0, 0), ...at(long, Math.PI)], thick, 0.2);};
/** Strokes laid on the plane of z, to be seen from +z, x to the right. */
export function strokes(lines: P[][], width: number): THREE.BufferGeometry {
  const pos: number[] = []; for (const line of lines) for (let i = 0; i + 1 < line.length; i++) {const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[0] - a[0]) / l * width / 2, v = (b[1] - a[1]) / l * width / 2, q = [[a[0] - u + v, a[1] - v - u], [b[0] + u + v, b[1] + v - u], [b[0] + u - v, b[1] + v + u], [a[0] - u - v, a[1] - v + u]]; for (const k of [0, 1, 2, 0, 2, 3]) pos.push(q[k][0], q[k][1], 0);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}

/** Pieces that carry a repeating picture, laid on each face by its own place, the grain along x, y or z. */
export class Clad {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private col: number[] = [];
  /** `per`: how many millimetres the picture is, across the grain and along it. */
  constructor(private readonly material: THREE.Material, private readonly per: P) {}
  add(piece: THREE.BufferGeometry, along: 0 | 1 | 2, place: Place & {seed?: number} = {}): this {
    const g = piece.index ? piece.toNonIndexed() : piece, at = g.attributes.position, a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0), {seed = this.pos.length % 97, paint} = place, uv: number[] = [];
    for (let i = 0; i < at.count; i += 3) {
      a.fromBufferAttribute(at, i); n.subVectors(b.fromBufferAttribute(at, i + 1), a).cross(c.fromBufferAttribute(at, i + 2).sub(a)); const s = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)], face = s.indexOf(Math.max(...s)), [u, v] = face === along ? [(along + 1) % 3, (along + 2) % 3] : [3 - face - along, along], end = face === along;
      for (let k = 0; k < 3; k++) uv.push(at.getComponent(i + k, u) / this.per[0] + seed * 0.137 + face * 0.31, at.getComponent(i + k, v) / (end ? this.per[0] : this.per[1]) + seed * 0.071);
    }
    placed(g, place); const nor = g.attributes.normal, colour = paint === undefined ? null : painted(g, paint).attributes.color; for (let i = 0; i < at.count; i++) {this.pos.push(at.getX(i), at.getY(i), at.getZ(i)); this.nor.push(nor.getX(i), nor.getY(i), nor.getZ(i)); this.col.push(colour?.getX(i) ?? 1, colour?.getY(i) ?? 1, colour?.getZ(i) ?? 1);} for (const v of uv) this.uv.push(v); return this;
  }
  build(name: string): THREE.Mesh {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    const m = new THREE.Mesh(g, this.material); m.name = name; m.castShadow = m.receiveShadow = true; return m;
  }
}
