import { cloneDefaultBuildObjects, getDefaultBuildObject, isDefaultBuildObjectId, type DefaultBuildObject } from "../data/defaultBuildLayout.ts";

export function createDefaultEditorObjects() {
  return cloneDefaultBuildObjects();
}

export function resetEditorObjects() {
  return {
    objects: createDefaultEditorObjects(),
    selectedObjectId: null,
  };
}

export function mergeBakedDefaultObjects(objects: readonly DefaultBuildObject[]) {
  const userObjects = objects
    .filter((object) => !isDefaultBuildObjectId(object.id))
    .filter((object) => !(object.assetId === "signboard" && Math.hypot(object.position[0] - 4.98, object.position[2] - (-6.884)) < 1.0))
    .map((object) => ({
      ...object,
      position: [...object.position] as DefaultBuildObject["position"],
      rotation: [...object.rotation] as DefaultBuildObject["rotation"],
      scale: [...object.scale] as DefaultBuildObject["scale"],
      metadata: { ...object.metadata },
    }));
  return [...cloneDefaultBuildObjects(), ...userObjects];
}

export function mergeDefaultGameplayMetadata(objects: readonly DefaultBuildObject[]) {
  return objects.map((object) => {
    const defaultObject = getDefaultBuildObject(object.id);
    const defaultCollider = defaultObject?.metadata.gameplayCollider;
    if (!defaultCollider || Object.prototype.hasOwnProperty.call(object.metadata, "gameplayCollider")) return object;
    return { ...object, metadata: { ...object.metadata, gameplayCollider: defaultCollider } };
  });
}
