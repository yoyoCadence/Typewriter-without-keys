/** The table the machine stands on, in a room of its own, and the eye that follows what it does. */
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import type {Close, Levels, LibraryModel} from './kit';

const FOV = 30;
/** One of the things the machine does. */
export interface Act {
  id: string;
  /** Seconds from one end to the other, and back again where that need not take as long. */
  seconds: number; back?: number;
}

export class Stage {
  /** How far each thing is asked to go, 0 to 1; the machine gets there at its own pace. */
  asked: Record<string, number> = {};
  /** Turns slowly by itself. */
  spin = true;
  private renderer: THREE.WebGLRenderer; private room: Room; private scene: THREE.Scene; private camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 12); private controls: OrbitControls; private turntable = new THREE.Group(); private model: LibraryModel | null = null; private time = 0; private timer = new THREE.Timer();
  private acts: readonly Act[] = []; private levels: Record<string, number> = {}; private seen = {up: 0, far: 1, over: 0, round: 0}; private ball = new THREE.Spherical(); private at = new THREE.Vector3(); private whole = 1; private spot = new THREE.Vector3();

  constructor(private mount: HTMLElement) {
    const r = this.renderer = new THREE.WebGLRenderer({antialias: true}); r.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); r.domElement.style.cssText = 'position:absolute;inset:0;display:block'; mount.prepend(r.domElement);
    const room = this.room = furnish(r); this.scene = room.scene; this.scene.background = room.backdrop; this.scene.add(this.turntable);
    // On the picture alone, not on all that stands there: while it is turned it takes every move of the mouse, and the buttons over it would never be pressed
    this.controls = new OrbitControls(this.camera, r.domElement); this.controls.enableDamping = true; this.controls.enablePan = false; this.controls.maxPolarAngle = Math.PI * 0.52; this.controls.addEventListener('start', () => {this.spin = false;});
    this.timer.connect(document); new ResizeObserver(() => this.resize()).observe(mount); this.resize(); this.draw();
  }
  /** What stood here before goes when the new one has been drawn once: they share their programs, which would otherwise be made anew. */
  private gone: LibraryModel[] = []; private waits = 1; private begun = false;
  /** Whether it is still getting ready. Then nothing is drawn, and what was drawn last stays. */
  get busy(): boolean {return this.waits > 0;}
  /** Makes the programs for what is shown beside the page, which goes on answering, and then draws. */
  async ready(): Promise<void> {if (this.begun) this.waits++; this.begun = true; try {await this.renderer.compileAsync(this.scene, this.camera);} finally {this.waits--;} if (!this.busy) this.render();}
  private render(): void {this.renderer.render(this.scene, this.camera); for (const m of this.gone.splice(0)) m.dispose();}
  show(model: LibraryModel, acts: readonly Act[]): void {
    if (this.model) {this.model.root.removeFromParent(); this.gone.push(this.model);} this.model = model; this.time = 0; this.acts = acts; this.asked = {}; this.levels = Object.fromEntries(acts.map((a) => [a.id, 0]));
    model.root.traverse((o) => {if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) o.castShadow = o.receiveShadow = true;}); this.turntable.rotation.y = 0; this.turntable.add(model.root); model.pose(0, 0, this.levels); this.home();
  }
  /** Goes at once to what is asked, without the way there. */
  leap(): void {for (const a of this.acts) this.levels[a.id] = this.asked[a.id] ?? 0;}
  /** How far through each of the things it does the machine stands. */
  get done(): Levels {return this.levels;}
  /** Stands the camera where the whole model is seen from its front quarter. */
  home(): void {
    if (!this.model) return; this.seen = {up: 0, far: 1, over: 0, round: 0}; this.at.set(0, 0, 0); const size = this.model.box.getSize(new THREE.Vector3()), mid = this.model.box.getCenter(new THREE.Vector3()), half = THREE.MathUtils.degToRad(FOV / 2), wide = Math.min(1, this.camera.aspect);
    const d = Math.max(Math.hypot(size.x, size.z) / 2 / Math.tan(half) / Math.max(wide, this.camera.aspect * 0.8), size.y * 0.72 / Math.tan(half)) * 1.12, up = 0.3;
   
    this.whole = d; this.controls.target.set(0, mid.y * 0.96, 0); this.camera.position.set(Math.sin(0.72) * Math.cos(up), Math.sin(up), Math.cos(0.72) * Math.cos(up)).multiplyScalar(d).add(this.controls.target); this.controls.minDistance = d * 0.18; this.controls.maxDistance = d * 2.4; this.controls.update();
  }
  /** The table turns; while there is something to read, it comes to rest where that can be read. */
  private turn(dt: number): void {
    const to = this.model!.view?.(), much = Math.max(to?.face?.much ?? 0, to?.close?.much ?? 0), r = this.turntable.rotation, whole = Math.round(r.y / (Math.PI * 2)) * Math.PI * 2; r.y += dt * 0.32 * (1 - much) + (whole - r.y) * (1 - Math.exp(-dt * 2.4 * much));
  }
  /** The eye goes up and back with what rises, and over it to what lies on top, on top of wherever the viewer has turned it. */
  private follow(dt: number): void {
    const to = this.model!.view?.(); if (!to) return; const {much, at: spot, wide, over: climb, round: aside} = to.close ?? AWAY, at = this.spot.set(...spot).multiplyScalar(much).applyAxisAngle(Y, this.turntable.rotation.y), near = wide / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / Math.min(1, this.camera.aspect) / this.whole, mix = THREE.MathUtils.lerp, k = 1 - Math.exp(-dt * 4), up = this.seen.up + (to.up - this.seen.up) * k, far = this.seen.far + (mix(to.far, near, much) - this.seen.far) * k, over = this.seen.over + (mix(to.over ?? 0, climb, much) - this.seen.over) * k, round = this.seen.round + (mix(to.round ?? 0, aside, much) - this.seen.round) * k, {target} = this.controls, c = this.camera.position;
    c.sub(target).multiplyScalar(far / this.seen.far); if (over !== this.seen.over || round !== this.seen.round) {const s = this.ball.setFromVector3(c); s.phi = THREE.MathUtils.clamp(s.phi + this.seen.over - over, 0.12, this.controls.maxPolarAngle); s.theta += round - this.seen.round; c.setFromSpherical(s);}
    target.y += up - this.seen.up; target.add(at.sub(this.at).multiplyScalar(k)); this.at.add(at); c.add(target); this.controls.maxDistance *= far / this.seen.far; this.controls.minDistance *= far / this.seen.far; this.seen = {up, far, over, round};
  }
  private resize(): void {
    const w = this.mount.clientWidth, h = this.mount.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h); const before = this.camera.aspect; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); if (Math.abs(before - this.camera.aspect) > 0.2) this.home();
    if (!this.busy) this.render(); // A new size wipes the picture: without this the page would blink
  }
  private draw = (): void => {
    requestAnimationFrame(this.draw); this.timer.update(); const dt = Math.min(0.1, this.timer.getDelta()), model = this.model; if (this.busy) return;
    if (model) {
      this.time += dt; for (const {id, seconds, back} of this.acts) {const to = this.asked[id] ?? 0, now = this.levels[id], stride = dt / (to < now ? back ?? seconds : seconds); this.levels[id] = now + THREE.MathUtils.clamp(to - now, -stride, stride);}
      model.pose(0, this.time, this.levels); this.follow(dt); if (this.spin) this.turn(dt); this.controls.update(dt);
    }
    this.render();
  };
}
const Y = new THREE.Vector3(0, 1, 0), AWAY: Close = {much: 0, at: [0, 0, 0], wide: 1, over: 0, round: 0};
export interface Room {scene: THREE.Scene; floor: THREE.Mesh; backdrop: THREE.Texture; dispose(): void}
/** The room the machine stands in: its light, its shadow, and a floor without an edge. */
export function furnish(r: THREE.WebGLRenderer): Room {
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), backdrop = dusk(), maker = new THREE.PMREMGenerator(r), environment = maker.fromScene(new RoomEnvironment(), 0.04).texture; maker.dispose(); scene.environment = environment; scene.environmentIntensity = 0.7;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(0.25, 0.5, 0.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.0006; Object.assign(key.shadow.camera, {left: -0.22, right: 0.22, top: 0.26, bottom: -0.2, near: 0.05, far: 1.5});
  const floor = new THREE.Mesh(fading(new THREE.RingGeometry(0.001, 0.34, 72, 12).rotateX(-Math.PI / 2)), new THREE.MeshStandardMaterial({color: 0x475569, roughness: 0.8, metalness: 0.1, vertexColors: true, transparent: true, depthWrite: false})); floor.receiveShadow = true; floor.position.y = -0.0004;
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0x445066, 0.35), floor);
  return {scene, floor, backdrop, dispose() {environment.dispose(); backdrop.dispose(); floor.geometry.dispose(); floor.material.dispose(); key.shadow.dispose();}};
}
/** The room behind the turntable, lighter low down. Drawn, not left clear: light added over a clear canvas would darken the page. */
function dusk(): THREE.Texture {
  const n = 64, data = new Uint8Array(n * 4), low = [44, 57, 80], high = [13, 20, 36]; for (let i = 0; i < n; i++) data.set([0, 1, 2].map((k) => Math.round(THREE.MathUtils.lerp(low[k], high[k], THREE.MathUtils.smoothstep(i / n, 0.1, 0.95)))).concat(255), i * 4);
  const t = new THREE.DataTexture(data, 1, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** A floor without an edge: clear at its rim. */
function fading(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = g.attributes.position, c = new Float32Array(at.count * 4).fill(1); for (let i = 0; i < at.count; i++) c[i * 4 + 3] = 1 - THREE.MathUtils.smoothstep(Math.hypot(at.getX(i), at.getZ(i)), 0.1, 0.33);
  return g.setAttribute('color', new THREE.BufferAttribute(c, 4));
}
