import assert from "node:assert/strict";
import { Bone, BoxGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Skeleton, SkinnedMesh } from "three";
import * as fbxMeshFilter from "./fbxMeshFilter.ts";

const root = new Group();
for (const name of ["Chef-Stickman", "Chef-Hat", "Farmer-Stickman"]) {
  const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
  mesh.name = name;
  root.add(mesh);
}

fbxMeshFilter.keepNamedFbxMeshes(root, ["Chef-Stickman", "Chef-Hat"]);

assert.deepEqual(
  root.children.map((child) => child.name),
  ["Chef-Stickman", "Chef-Hat"],
  "a shop NPC keeps only its body and matching hat",
);

const chefMaterial = new MeshBasicMaterial({ vertexColors: true });
const chefBody = new Mesh(new BoxGeometry(), chefMaterial);
const farmerGeometry = new BoxGeometry();
farmerGeometry.setAttribute(
  "color",
  new Float32BufferAttribute(new Array(farmerGeometry.getAttribute("position").count * 3).fill(1), 3),
);
const farmerMaterial = new MeshBasicMaterial({ vertexColors: true });
const farmerBody = new Mesh(farmerGeometry, farmerMaterial);
const stickmen = new Group();
stickmen.add(chefBody, farmerBody);

(fbxMeshFilter.disableMissingFbxVertexColors ?? (() => {}))(stickmen);

assert.equal(chefMaterial.vertexColors, false, "a mesh without FBX vertex colors does not render black");
assert.equal(farmerMaterial.vertexColors, true, "a mesh with FBX vertex colors keeps them enabled");

const leftArm = new Bone();
leftArm.name = "mixamorigLeftArm";
const rightArm = new Bone();
rightArm.name = "mixamorigRightArm";
const leftArmRig = new Bone();
leftArmRig.name = leftArm.name;
leftArmRig.add(leftArm);
const rightArmRig = new Bone();
rightArmRig.name = rightArm.name;
rightArmRig.add(rightArm);
const posedSkeleton = new Skeleton([leftArm, rightArm]);
const posedNpc = new SkinnedMesh(new BoxGeometry(), new MeshBasicMaterial());
posedNpc.bind(posedSkeleton);
const posedHat = new SkinnedMesh(new BoxGeometry(), new MeshBasicMaterial());
posedHat.bind(posedSkeleton);
const posedRoot = new Group();
posedRoot.add(posedNpc, posedHat);
const leftArmMatrixBefore = leftArm.matrixWorld.clone();

(fbxMeshFilter.poseStickmanArmsDown ?? (() => {}))(posedRoot);
(fbxMeshFilter.poseStickmanArmsDown ?? (() => {}))(posedRoot);

assert.ok(leftArmRig.rotation.x > 1 && leftArmRig.rotation.x < 1.5, "the left hand hangs beside the hip once");
assert.ok(rightArmRig.rotation.x > 1 && rightArmRig.rotation.x < 1.5, "the right hand hangs beside the hip once");
assert.equal(leftArmRig.rotation.z, 0, "the left hand does not reach forward like a zombie");
assert.equal(rightArmRig.rotation.z, 0, "the right hand does not reach forward like a zombie");
assert.equal(leftArm.matrixWorld.equals(leftArmMatrixBefore), false, "the detached FBX skeleton receives the new pose matrix");

const cloneSource = new Group();
const cloneBone = new Bone();
const cloneMesh = new SkinnedMesh(new BoxGeometry(), new MeshBasicMaterial());
cloneMesh.add(cloneBone);
cloneMesh.bind(new Skeleton([cloneBone]));
cloneSource.add(cloneMesh);
const cloneFbxModel = fbxMeshFilter.cloneFbxModel ?? ((source) => source.clone(true));
const firstClone = cloneFbxModel(cloneSource).children[0];
const secondClone = cloneFbxModel(cloneSource).children[0];

assert.notEqual(firstClone.skeleton.bones[0], cloneBone, "an FBX clone owns its skeleton instead of the loader's skeleton");
assert.notEqual(firstClone.skeleton.bones[0], secondClone.skeleton.bones[0], "two NPC instances can be positioned independently");
