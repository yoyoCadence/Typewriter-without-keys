/** Pictures that a model paints for itself: colours that repeat, with the bumps that go with them. */
import * as THREE from 'three';
import {lerp} from './kit';

/** Light as it is reckoned to light as a screen is told of it. */
export const SCREEN = Uint8Array.from({length: 2048}, (_, i) => {const v = i / 2047; return Math.round(255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));});
/** A picture that repeats, with the bumps that go with it. */
export function picture(n: number, at: (u: number, v: number) => [THREE.Color, number], bump: number): {map: THREE.DataTexture; normalMap: THREE.DataTexture} {
  const color = new Uint8Array(n * n * 4).fill(255), high = new Float32Array(n * n), normal = new Uint8Array(n * n * 4).fill(128);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {const [k, h] = at((i + 0.5) / n, (j + 0.5) / n), o = j * n + i; color[o * 4] = SCREEN[k.r * 2047 | 0]; color[o * 4 + 1] = SCREEN[k.g * 2047 | 0]; color[o * 4 + 2] = SCREEN[k.b * 2047 | 0]; high[o] = h;}
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {const o = j * n + i, dx = (high[j * n + (i || n) - 1] - high[j * n + (i + 1) % n]) * bump, dy = (high[((j || n) - 1) * n + i] - high[(j + 1) % n * n + i]) * bump, l = 127.5 / Math.hypot(dx, dy, 1); normal[o * 4] = 128 + dx * l; normal[o * 4 + 1] = 128 + dy * l; normal[o * 4 + 2] = 127.5 + l; normal[o * 4 + 3] = 255;}
  const make = (data: Uint8Array<ArrayBuffer>, space: THREE.ColorSpace) => {const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = space; t.needsUpdate = true; return t;};
  return {map: make(color, THREE.SRGBColorSpace), normalMap: make(normal, THREE.NoColorSpace)};
}
const DICE = Float32Array.from({length: 4096}, (_, i) => {const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s);});
/** Noise that meets itself at the edges of a picture, so many waves across and up. */
export function loop(u: number, v: number, f: number, g: number, k: number): number {
  const x = (u - Math.floor(u)) * f, y = (v - Math.floor(v)) * g, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % f, j0 = j * 61 + k * 977, j1 = (j + 1) % g * 61 + k * 977;
  return lerp(lerp(DICE[(i + j0) & 4095], DICE[(i1 + j0) & 4095], s), lerp(DICE[(i + j1) & 4095], DICE[(i1 + j1) & 4095], s), t);
}
