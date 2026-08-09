import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3, type Group } from "three";
import type { RefObject } from "react";
import { useEditorStore } from "../../editor/editorStore";
import { useGameStore } from "../../store/gameStore";
import { DEFAULT_CAMERA_PITCH, cameraOffsetForOrbit, clampCameraPitch } from "./cameraControls";
import { usePhotoModeStore } from "../../game/photoModeStore";
import { useAdminLayoutStore } from "../../store/adminLayoutStore";

const lookAtOffset = new Vector3(0, 1.0, 0);
const desiredPosition = new Vector3();
const desiredLookAt = new Vector3();

type FollowCameraProps = {
  targetRef: RefObject<Group | null>;
};

export function FollowCamera({ targetRef }: FollowCameraProps) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const setCameraYaw = useGameStore((state) => state.setCameraYaw);
  const activeScene = useGameStore((state) => state.activeScene);
  const photoZoom = usePhotoModeStore((state) => state.zoom);
  const cameraResetId = usePhotoModeStore((state) => state.cameraResetId);
  const yawRef = useRef(0);
  const pitchRef = useRef(DEFAULT_CAMERA_PITCH);
  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });

  useEffect(() => {
    yawRef.current = 0;
    pitchRef.current = DEFAULT_CAMERA_PITCH;
    setCameraYaw(0);
  }, [cameraResetId, setCameraYaw]);

  useEffect(() => {
    const canvas = gl.domElement;
    const previousCursor = canvas.style.cursor;
    canvas.style.cursor = "grab";

    const stopDrag = () => {
      dragRef.current.active = false;
      canvas.style.cursor = "grab";
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (useEditorStore.getState().mode === "build") {
        return;
      }

      if (event.button !== 0 || event.pointerType !== "mouse") {
        return;
      }

      event.preventDefault();
      dragRef.current = { active: true, pointerId: event.pointerId, lastX: event.clientX, lastY: event.clientY };
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (useAdminLayoutStore.getState().isObjectDragging) {
        stopDrag();
        return;
      }

      const drag = dragRef.current;
      if (!drag.active || event.pointerId !== drag.pointerId) {
        return;
      }

      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;

      yawRef.current -= dx * 0.006;
      pitchRef.current = clampCameraPitch(pitchRef.current - dy * 0.003);
      setCameraYaw(yawRef.current);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId === dragRef.current.pointerId) {
        stopDrag();
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      canvas.style.cursor = previousCursor;
    };
  }, [gl, setCameraYaw]);

  useFrame((_, delta) => {
    const target = targetRef.current;
    if (!target) {
      return;
    }

    const sceneScale = activeScene === "town" ? 1 : activeScene === "campArea" ? 0.82 : 0.7;
    desiredPosition.copy(target.position).add(cameraOffsetForOrbit(yawRef.current, pitchRef.current).multiplyScalar(sceneScale));
    desiredLookAt.copy(target.position).add(lookAtOffset);

    const smoothing = 1 - Math.exp(-delta * 4);
    camera.position.lerp(desiredPosition, smoothing);
    camera.lookAt(desiredLookAt);
    if (camera instanceof PerspectiveCamera) {
      const baseFov = activeScene === "town" ? 42 : 46;
      camera.fov = MathUtils.lerp(camera.fov, baseFov / photoZoom, smoothing);
    }
    camera.updateProjectionMatrix();
  });

  return null;
}
