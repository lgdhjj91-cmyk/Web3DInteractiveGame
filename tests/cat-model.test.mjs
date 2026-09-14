import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AnimationMixer, Box3, Matrix4, Vector3 } from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { shapeCatPoint } from "../src/components/scene/models/catProportions.ts";

const bytes = readFileSync(new URL("../public/models/cat-natural.fbx", import.meta.url));
const cat = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
const nose = shapeCatPoint(new Vector3(320, 265, 0));
assert.ok(nose.x < 285, "Shorten the pointed muzzle");
assert.ok(shapeCatPoint(new Vector3(265, 280, 45)).z > 60, "Widen the cheeks");
assert.equal(shapeCatPoint(new Vector3(100, 0, 30)).y, 0, "Keep paws grounded");
cat.updateMatrixWorld(true);
cat.traverse((object) => {
  if (!object.isMesh) return;
  const positions = object.geometry.attributes.position;
  const inverse = new Matrix4().copy(object.matrixWorld).invert();
  const point = new Vector3();
  for (let vertex = 0; vertex < positions.count; vertex++) {
    point.fromBufferAttribute(positions, vertex).applyMatrix4(object.matrixWorld);
    shapeCatPoint(point).applyMatrix4(inverse);
    positions.setXYZ(vertex, point.x, point.y, point.z);
  }
  object.geometry.computeBoundingBox();
});
assert.ok(cat.getObjectByName("Bone003"), "Eyes must have their animated head attachment");
assert.ok(cat.getObjectByName("Bone007"), "The articulated tail must be present");
const mixer = new AnimationMixer(cat);
for (const name of ["CatArmature|Idle", "CatArmature|Walking"]) {
  const clip = cat.animations.find((animation) => animation.name === name);
  assert.ok(clip, `${name} must be available`);
  mixer.stopAllAction();
  mixer.clipAction(clip).reset().play();
  const movingJoint = cat.getObjectByName(name.endsWith("Idle") ? "Bone007_end" : "Bone010");
  const positions = [];
  for (let frame = 0; frame < 12; frame++) {
    mixer.update(clip.duration / 12);
    cat.updateMatrixWorld(true);
    cat.traverse((object) => { if (object.isSkinnedMesh) object.computeBoundingBox(); });
    const size = new Box3().setFromObject(cat).getSize(new Vector3());
    assert.ok(size.toArray().every((value) => Number.isFinite(value) && value > 0 && value < 900), "Animation must not explode or collapse the mesh");
    positions.push(movingJoint.getWorldPosition(new Vector3()).toArray());
  }
  assert.ok(positions.some((position) => position.some((value, axis) => Math.abs(value - positions[0][axis]) > 0.01)), "Idle must move the tail tip; walking must move the paws");
}
console.log("Cat rig, head attachment, animated tail and idle/walk bounds passed");
