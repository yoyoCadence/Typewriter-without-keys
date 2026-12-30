/**
 * A mesh that bends with a row of joints. The renderer asks a mesh whether it is skinned and then for its joints'
 * matrices, nothing more; three's own SkinnedMesh, Skeleton and Bone bring more than that, and would be downloaded with
 * the start page, which shares one file of three with everything else.
 */
import * as THREE from 'three';

const step = new THREE.Matrix4();

export class Joints {
  readonly boneInverses: THREE.Matrix4[]; boneMatrices: Float32Array; boneTexture: THREE.DataTexture | null = null; readonly uuid = THREE.MathUtils.generateUUID();
  /** The joints as they stand now are the pose in which nothing bends. */
  constructor(readonly bones: THREE.Object3D[]) {
    this.boneInverses = bones.map((b) => b.matrixWorld.clone().invert()); const size = Math.max(4, Math.ceil(Math.sqrt(bones.length * 4) / 4) * 4); this.boneMatrices = new Float32Array(size * size * 4); this.update();
  }
  update(): void {this.bones.forEach((b, i) => step.multiplyMatrices(b.matrixWorld, this.boneInverses[i]).toArray(this.boneMatrices, i * 16)); if (this.boneTexture) this.boneTexture.needsUpdate = true;}
  computeBoneTexture(): this {const size = Math.sqrt(this.boneMatrices.length / 4); this.boneTexture = new THREE.DataTexture(this.boneMatrices, size, size, THREE.RGBAFormat, THREE.FloatType); this.boneTexture.needsUpdate = true; return this;}
  dispose(): void {this.boneTexture?.dispose(); this.boneTexture = null;}
}

export class BentMesh extends THREE.Mesh {
  readonly isSkinnedMesh = true; readonly bindMatrix = new THREE.Matrix4(); readonly bindMatrixInverse = new THREE.Matrix4(); readonly skeleton: Joints;
  constructor(g: THREE.BufferGeometry, m: THREE.Material, joints: Joints) {super(g, m); this.skeleton = joints; this.frustumCulled = false;}
  override updateMatrixWorld(force?: boolean): void {super.updateMatrixWorld(force); this.bindMatrixInverse.copy(this.matrixWorld).invert();}
}
