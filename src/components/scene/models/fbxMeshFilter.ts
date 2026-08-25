import { Mesh, SkinnedMesh, type Object3D } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

export function cloneFbxModel(root: Object3D) {
  return clone(root);
}

export function keepNamedFbxMeshes(root: Object3D, meshNames: readonly string[]) {
  const names = new Set(meshNames);
  const excluded: Object3D[] = [];
  root.traverse((object) => {
    if (object instanceof Mesh && !names.has(object.name)) excluded.push(object);
  });
  for (const object of excluded) object.removeFromParent();
}

export function disableMissingFbxVertexColors(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object.geometry.getAttribute("color")) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) material.vertexColors = false;
  });
}

export function poseStickmanArmsDown(root: Object3D) {
  const posed = new Set<Object3D>();
  root.traverse((object) => {
    if (!(object instanceof SkinnedMesh)) return;
    for (const bone of object.skeleton.bones) {
      if (bone.name !== "mixamorigLeftArm" && bone.name !== "mixamorigRightArm") continue;
      let arm: Object3D = bone;
      while (arm.parent?.name === bone.name) arm = arm.parent;
      if (posed.has(arm)) continue;
      posed.add(arm);
      const bindX = typeof arm.userData.stickmanArmBindX === "number" ? arm.userData.stickmanArmBindX : arm.rotation.x;
      const bindZ = typeof arm.userData.stickmanArmBindZ === "number" ? arm.userData.stickmanArmBindZ : arm.rotation.z;
      arm.userData.stickmanArmBindX = bindX;
      arm.userData.stickmanArmBindZ = bindZ;
      arm.rotation.x = bindX + Math.PI * 0.38;
      arm.rotation.z = bindZ;
      arm.updateMatrixWorld(true);
    }
  });
}
