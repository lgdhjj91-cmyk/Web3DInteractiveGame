import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import { Plane, Vector3, type Group } from "three";
import { assets } from "../data/assets";
import { TownAssetModel } from "../components/scene/models/WorldModels";
import { useEditorStore, type SceneObject } from "../editor/editorStore";
import { recordQuestEvent } from "../game/questStore";
import type { Vec3 } from "../types";
import { positionOnGroundDrag } from "./sceneItemPosition";
import { useAdminLayoutStore } from "../store/adminLayoutStore";

type SceneItemProps = {
  item: SceneObject;
};

const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
const pointerGround = new Vector3();

export function SceneItem({ item }: SceneItemProps) {
  const groupRef = useRef<Group>(null);
  const dragOffsetRef = useRef(new Vector3());
  const dragStartRef = useRef<Vec3 | null>(null);
  const hasMovedDuringDragRef = useRef(false);
  const isDraggingRef = useRef(false);
  const mode = useEditorStore((state) => state.mode);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const updateObjectTransform = useEditorStore((state) => state.updateObjectTransform);
  const isAdminEditing = useAdminLayoutStore((state) => state.isUnlocked && state.isDragEnabled);
  const canEdit = mode === "build" || isAdminEditing;
  const isSelected = canEdit && selectedObjectId === item.id;

  const moveToPointer = (event: ThreeEvent<PointerEvent>) => {
    const group = groupRef.current;
    if (!group || !event.ray.intersectPlane(groundPlane, pointerGround)) {
      return;
    }

    const nextPosition = positionOnGroundDrag(
      vectorToVec3(pointerGround.toArray()),
      vectorToVec3(dragOffsetRef.current.toArray()),
      group.position.y
    );
    group.position.set(...nextPosition);
    if (dragStartRef.current && distance2D(dragStartRef.current, nextPosition) > 0.08) {
      hasMovedDuringDragRef.current = true;
    }
    updateObjectTransform(item.id, {
      position: nextPosition,
    });
  };

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation}
      scale={item.scale}
      onClick={(event) => {
        if (!canEdit) {
          return;
        }

        event.stopPropagation();
        selectObject(item.id);
      }}
      onPointerDown={(event) => {
        if (!canEdit) {
          return;
        }

        const group = groupRef.current;
        if (!group || !event.ray.intersectPlane(groundPlane, pointerGround)) {
          return;
        }

        event.stopPropagation();
        selectObject(item.id);
        isDraggingRef.current = true;
        dragStartRef.current = [...item.position];
        hasMovedDuringDragRef.current = false;
        dragOffsetRef.current.copy(group.position).sub(pointerGround);
        dragOffsetRef.current.y = 0;
        getPointerCaptureTarget(event)?.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!canEdit || !isDraggingRef.current) {
          return;
        }

        event.stopPropagation();
        moveToPointer(event);
      }}
      onPointerUp={(event) => {
        if (isDraggingRef.current) {
          event.stopPropagation();
          if (hasMovedDuringDragRef.current) {
            recordQuestEvent("MOVE_ITEM", 1, { id: item.assetId, objectId: item.id });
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
      <TownAssetModel assetId={item.assetId} metadata={item.metadata} scale={[1, 1, 1]} />
      {isSelected ? <SelectionRing isDragging={isDraggingRef.current} /> : null}
    </group>
  );
}

function getPointerCaptureTarget(event: ThreeEvent<PointerEvent>) {
  return event.target as EventTarget & {
    releasePointerCapture?: (pointerId: number) => void;
    setPointerCapture?: (pointerId: number) => void;
  };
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

function SelectionRing({ isDragging }: { isDragging: boolean }) {
  return (
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.72, 0.8, 28]} />
      <meshBasicMaterial color={isDragging ? "#f0a34f" : "#f2bd68"} transparent opacity={0.72} depthWrite={false} />
    </mesh>
  );
}

assets.forEach((asset) => {
  if (asset.kind === "glb" && asset.modelUrl) {
    useGLTF.preload(asset.modelUrl);
  }
});
