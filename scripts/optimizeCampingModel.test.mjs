import assert from "node:assert/strict";
import * as THREE from "three";
import {
  geometryCompatibilityKey,
  optimizeStaticScene,
} from "./optimizeCampingModel.mjs";

function triangleCount(geometry) {
  return geometry.index
    ? geometry.index.count / 3
    : geometry.getAttribute("position").count / 3;
}

const sharedMaterial = new THREE.MeshStandardMaterial({ color: 0xff8844 });
const otherMaterial = new THREE.MeshStandardMaterial({ color: 0x4488ff });

const root = new THREE.Scene();
const translatedParent = new THREE.Group();
translatedParent.position.set(10, 0, 0);
root.add(translatedParent);

const first = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), sharedMaterial);
first.position.set(1, 0, 0);
translatedParent.add(first);

const second = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1), sharedMaterial);
second.position.set(-1, 0, 0);
second.scale.set(1, 2, 1);
translatedParent.add(second);

const third = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), otherMaterial);
third.position.set(-4, 0, 0);
root.add(third);

assert.equal(
  geometryCompatibilityKey(first, "shared"),
  geometryCompatibilityKey(second, "shared"),
  "matching material and attribute layouts should share a compatibility group",
);
assert.notEqual(
  geometryCompatibilityKey(first, "shared"),
  geometryCompatibilityKey(third, "other"),
  "different materials must not share a compatibility group",
);

const originalTriangles = [first, second, third]
  .map((mesh) => triangleCount(mesh.geometry))
  .reduce((sum, count) => sum + count, 0);
const { scene: optimized, before, after } = optimizeStaticScene(root);

const optimizedMeshes = [];
optimized.traverse((object) => {
  if (object.isMesh) optimizedMeshes.push(object);
});

assert.equal(optimizedMeshes.length, 2);
assert.equal(before.renderedPrimitives, 3);
assert.equal(after.renderedPrimitives, 2);
assert.equal(after.triangles, originalTriangles);
assert.ok(optimizedMeshes.every((mesh) => mesh.matrix.equals(new THREE.Matrix4())));

const mergedShared = optimizedMeshes.find(
  (mesh) => mesh.material === sharedMaterial,
);
assert.ok(mergedShared, "the shared-material group should be emitted");
assert.equal(triangleCount(mergedShared.geometry), 24);

mergedShared.geometry.computeBoundingBox();
assert.deepEqual(mergedShared.geometry.boundingBox.min.toArray(), [8, -1, -0.5]);
assert.deepEqual(mergedShared.geometry.boundingBox.max.toArray(), [11.5, 1, 0.5]);

const separate = optimizedMeshes.find((mesh) => mesh.material === otherMaterial);
assert.ok(separate, "the different-material mesh should remain separate");
assert.equal(triangleCount(separate.geometry), 12);

const texturedRoot = new THREE.Scene();
const texturedMaterial = new THREE.MeshStandardMaterial({
  map: new THREE.Texture(),
});
texturedRoot.add(
  new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), texturedMaterial),
);
assert.throws(
  () => optimizeStaticScene(texturedRoot),
  /Textured material is not supported/,
  "materials with texture properties must be rejected",
);

console.log("optimizeCampingModel tests passed");
