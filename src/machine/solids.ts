/** Solids everything here is put together from: tubes, blocks, plates, turned pieces. In millimetres, +y up. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Curve = (x: number) => number;
const {clamp, lerp} = THREE.MathUtils;

/** A curve through points (in any order of x), without overshooting between them; flat beyond the ends. */
export function curve(...points: [number, number][]): Curve {
  const p = [...points].sort((a, b) => a[0] - b[0]), n = p.length;
  if (n === 1) return () => p[0][1];
  const h = p.slice(1).map((b, i) => b[0] - p[i][0]), d = p.slice(1).map((b, i) => (b[1] - p[i][1]) / h[i]);
  const m = p.map((_, i) => {
    if (i === 0 || i === n - 1) return d[i === 0 ? 0 : n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (x > p[i + 1][0]) i++;
    const t = (x - p[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * p[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

/** A tube through points, its section squashed across `up` by `flatten` (1 round), with closed ends. */
export function tube(path: THREE.Vector3[], radius: number | ((t: number) => number), sides = 8, up?: THREE.Vector3[], flatten = 1): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], n = path.length;
  let last = new THREE.Vector3(0, 1, 0);
  path.forEach((p, i) => {
    const t = path[Math.min(n - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
    let u = (up?.[i] ?? last).clone(); u.addScaledVector(t, -u.dot(t));
    if (u.lengthSq() < 1e-6) u = new THREE.Vector3(1, 0, 0).addScaledVector(t, -t.x);
    u.normalize(); last = u; const s = t.clone().cross(u), r = typeof radius === 'number' ? radius : radius(i / (n - 1));
    for (let k = 0; k < sides; k++) {
      const a = k / sides * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
      pos.push(p.x + (u.x * c * flatten + s.x * d) * r, p.y + (u.y * c * flatten + s.y * d) * r, p.z + (u.z * c * flatten + s.z * d) * r);
      const e = new THREE.Vector3().addScaledVector(u, c / flatten).addScaledVector(s, d).normalize(); nor.push(e.x, e.y, e.z);
      if (i < n - 1) {const a0 = i * sides + k, a1 = i * sides + (k + 1) % sides; idx.push(a0, a1, a0 + sides, a1, a1 + sides, a0 + sides);}
    }
  });
  for (const [ring, dir] of [[0, -1], [n - 1, 1]] as const) {
    const base = pos.length / 3, t = path[Math.min(n - 1, ring + 1)].clone().sub(path[Math.max(0, ring - 1)]).normalize().multiplyScalar(dir);
    for (let k = 0; k < sides; k++) {pos.push(...pos.slice((ring * sides + k) * 3, (ring * sides + k) * 3 + 3)); nor.push(t.x, t.y, t.z);}
    for (let k = 1; k < sides - 1; k++) if (dir > 0) idx.push(base, base + k, base + k + 1); else idx.push(base, base + k + 1, base + k);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Machined and moulded pieces
// ---------------------------------------------------------------------------------------------

/** A box with its edges chamfered, centred on the origin; `taper` narrows its top (+y) in x and z. */
export function block(x: number, y: number, z: number, chamfer = 0.5, taper: [number, number] = [1, 1]): THREE.BufferGeometry {
  const c = Math.min(chamfer, x * 0.45, y * 0.45, z * 0.45);
  const s = new THREE.Shape([[-x / 2 + c, -z / 2], [x / 2 - c, -z / 2], [x / 2, -z / 2 + c], [x / 2, z / 2 - c], [x / 2 - c, z / 2], [-x / 2 + c, z / 2], [-x / 2, z / 2 - c], [-x / 2, -z / 2 + c]]
    .map(([a, b]) => new THREE.Vector2(a, b)));
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(1e-3, y - 2 * c), bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: 1});
  g.translate(0, 0, -(y - 2 * c) / 2).rotateX(-Math.PI / 2);
  if (taper[0] !== 1 || taper[1] !== 1) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {const t = p.getY(i) / y + 0.5; p.setX(i, p.getX(i) * lerp(1, taper[0], t)); p.setZ(i, p.getZ(i) * lerp(1, taper[1], t));}
    g.computeVertexNormals();
  }
  return g;
}

/** An outline in x and y given thickness across z (centred), its edges chamfered. */
export function slab(outline: [number, number][], depth: number, chamfer = 0.4, holes: [number, number, number][] = [], smooth = 1): THREE.BufferGeometry {
  const s = new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b)));
  for (const [hx, hy, r] of holes) {const h = new THREE.Path(); h.absarc(hx, hy, r, 0, Math.PI * 2, true); s.holes.push(h);}
  const c = Math.min(chamfer, depth * 0.45);
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(1e-3, depth - 2 * c), bevelEnabled: c > 0, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: smooth, curveSegments: 14});
  return g.translate(0, 0, -(depth - 2 * c) / 2);
}

/** A profile (radius, along) turned about +y. */
export function turned(profile: [number, number][], segments = 32): THREE.BufferGeometry {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), segments);
}

/** A round bar along an axis, centred on the origin, its ends chamfered. */
export function rod(radius: number, length: number, axis: 'x' | 'y' | 'z' = 'y', segments = 20, chamfer = 0.3): THREE.BufferGeometry {
  const c = Math.min(chamfer, radius * 0.5, length * 0.3), h = length / 2;
  const g = turned([[0, -h], [radius - c, -h], [radius - c, -h], [radius, -h + c], [radius, -h + c], [radius, h - c], [radius, h - c], [radius - c, h], [radius - c, h], [0, h]], segments);
  return axis === 'x' ? g.rotateZ(-Math.PI / 2) : axis === 'z' ? g.rotateX(Math.PI / 2) : g;
}

/** The same piece on the car's other side. */
export function mirrored(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const m = g.clone().scale(1, 1, -1), i = m.index;
  if (i) for (let k = 0; k < i.count; k += 3) {const b = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, b);}
  else for (const name of Object.keys(m.attributes)) {
    const at = m.attributes[name], n = at.itemSize;
    for (let k = 0; k < at.count; k += 3) for (let c = 0; c < n; c++) {
      const b = at.getComponent(k + 1, c); at.setComponent(k + 1, c, at.getComponent(k + 2, c)); at.setComponent(k + 2, c, b);
    }
  }
  return m;
}
