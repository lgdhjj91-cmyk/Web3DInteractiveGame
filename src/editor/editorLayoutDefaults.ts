import { cloneDefaultBuildObjects } from "../data/defaultBuildLayout.ts";

export function createDefaultEditorObjects() {
  return cloneDefaultBuildObjects();
}

export function resetEditorObjects() {
  return {
    objects: createDefaultEditorObjects(),
    selectedObjectId: null,
  };
}
