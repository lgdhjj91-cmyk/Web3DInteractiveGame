import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Matrix3, Raycaster, Vector2, Vector3, type Object3D } from "three";
import { useEditorStore } from "../../editor/editorStore";
import { createSurfacePlacement } from "../../game/stickerPlacementMath";
import { useStickerPlacementStore } from "../../game/stickerPlacementStore";
import { usePhotoModeStore } from "../../game/photoModeStore";
import { useAdminLayoutStore } from "../../store/adminLayoutStore";
import { useGameStore } from "../../store/gameStore";

const pointer = new Vector2();
const raycaster = new Raycaster();
const normalMatrix = new Matrix3();

export function StickerPlacementController() {
  const { camera, gl, scene } = useThree();
  const activeStickerId = useStickerPlacementStore((state) => state.activeStickerId);
  const movingPlacementId = useStickerPlacementStore((state) => state.movingPlacementId);
  const activeScene = useGameStore((state) => state.activeScene);
  const activeModalId = useGameStore((state) => state.activeModalId);
  const editorMode = useEditorStore((state) => state.mode);
  const isAdminDragging = useAdminLayoutStore((state) => state.isDragEnabled);
  const isPhotoMode = usePhotoModeStore((state) => state.isActive);
  const isPlacing = Boolean(activeStickerId || movingPlacementId);

  useEffect(() => {
    if (!isPlacing || activeModalId || editorMode === "build" || isAdminDragging || isPhotoMode) return;

    const canvas = gl.domElement;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      scene.updateMatrixWorld(true);
      const hit = raycaster.intersectObjects(scene.children, true).find((intersection) =>
        intersection.face && !hasIgnoredAncestor(intersection.object)
      );
      if (!hit?.face) return;

      event.preventDefault();
      event.stopPropagation();
      const worldNormal = new Vector3().copy(hit.face.normal)
        .applyMatrix3(normalMatrix.getNormalMatrix(hit.object.matrixWorld))
        .normalize();
      const transform = createSurfacePlacement(
        hit.point.toArray() as [number, number, number],
        worldNormal.toArray() as [number, number, number],
      );
      useStickerPlacementStore.getState().placeSticker({ sceneId: activeScene, ...transform });
    };

    canvas.addEventListener("pointerdown", handlePointerDown, true);
    return () => canvas.removeEventListener("pointerdown", handlePointerDown, true);
  }, [activeModalId, activeScene, activeStickerId, camera, editorMode, gl, isAdminDragging, isPhotoMode, isPlacing, movingPlacementId, scene]);

  return null;
}

function hasIgnoredAncestor(object: Object3D | null): boolean {
  for (let current = object; current; current = current.parent) {
    if (current.userData.ignoreStickerPlacement === true) return true;
  }
  return false;
}
