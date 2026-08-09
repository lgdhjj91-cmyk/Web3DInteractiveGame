import type { ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import { Plane, Vector3 } from "three";
import { useEditorStore } from "../editor/editorStore";
import { recordQuestEvent } from "../game/questStore";
import type { Vec3 } from "../types";

const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
const pointerGround = new Vector3();

export function BuildDragSurface() {
  const isDraggingRef = useRef(false);
  const dragOffsetRef = useRef(new Vector3());
  const dragStartRef = useRef<Vec3 | null>(null);
  const hasMovedDuringDragRef = useRef(false);
  const mode = useEditorStore((state) => state.mode);
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const updateObjectTransform = useEditorStore((state) => state.updateObjectTransform);

  if (mode !== "build" || !selectedObject) {
    return null;
  }

  const moveSelectedObject = (event: ThreeEvent<PointerEvent>) => {
    if (!event.ray.intersectPlane(groundPlane, pointerGround)) {
      return;
    }

    pointerGround.add(dragOffsetRef.current);
    pointerGround.y = 0;
    if (dragStartRef.current && distance2D(dragStartRef.current, vectorToVec3(pointerGround.toArray())) > 0.08) {
      hasMovedDuringDragRef.current = true;
    }
    updateObjectTransform(selectedObject.id, {
      position: vectorToVec3(pointerGround.toArray()),
    });
  };

  return (
    <mesh
      position={[0, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerDown={(event) => {
        if (!event.ray.intersectPlane(groundPlane, pointerGround)) {
          return;
        }

        event.stopPropagation();
        isDraggingRef.current = true;
        dragStartRef.current = [...selectedObject.position];
        hasMovedDuringDragRef.current = false;
        dragOffsetRef.current
          .set(selectedObject.position[0], selectedObject.position[1], selectedObject.position[2])
          .sub(pointerGround);
        dragOffsetRef.current.y = 0;
        getPointerCaptureTarget(event)?.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!isDraggingRef.current) {
          return;
        }

        event.stopPropagation();
        moveSelectedObject(event);
      }}
      onPointerUp={(event) => {
        if (isDraggingRef.current) {
          event.stopPropagation();
          if (hasMovedDuringDragRef.current) {
            recordQuestEvent("MOVE_ITEM", 1, { id: selectedObject.assetId, objectId: selectedObject.id });
          }
        }

        isDraggingRef.current = false;
        dragStartRef.current = null;
        hasMovedDuringDragRef.current = false;
        getPointerCaptureTarget(event)?.releasePointerCapture?.(event.pointerId);
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
        dragStartRef.current = null;
        hasMovedDuringDragRef.current = false;
      }}
    >
      <planeGeometry args={[80, 80]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function vectorToVec3(value: number[]): Vec3 {
  return [roundTransform(value[0]), roundTransform(value[1]), roundTransform(value[2])];
}

function roundTransform(value: number) {
  return Math.round(value * 1000) / 1000;
}

function distance2D(a: Vec3, b: Vec3) {
  return Math.hypot(a[0] - b[0], a[2] - b[2]);
}

function getPointerCaptureTarget(event: ThreeEvent<PointerEvent>) {
  return event.target as EventTarget & {
    releasePointerCapture?: (pointerId: number) => void;
    setPointerCapture?: (pointerId: number) => void;
  };
}
