import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import { Plane, Vector3, type Group } from "three";
import { assets, assetsById } from "../data/assets";
import { LowPolyModel } from "../components/scene/models/LowPolyModel";
import { useEditorStore, type SceneObject } from "../editor/editorStore";
import type { Vec3 } from "../types";

type SceneItemProps = {
  item: SceneObject;
};

const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
const pointerGround = new Vector3();

export function SceneItem({ item }: SceneItemProps) {
  const groupRef = useRef<Group>(null);
  const dragOffsetRef = useRef(new Vector3());
  const isDraggingRef = useRef(false);
  const mode = useEditorStore((state) => state.mode);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const updateObjectTransform = useEditorStore((state) => state.updateObjectTransform);
  const isSelected = mode === "build" && selectedObjectId === item.id;
  const asset = assetsById[item.assetId];

  const moveToPointer = (event: ThreeEvent<PointerEvent>) => {
    const group = groupRef.current;
    if (!group || !event.ray.intersectPlane(groundPlane, pointerGround)) {
      return;
    }

    pointerGround.add(dragOffsetRef.current);
    pointerGround.y = 0;
    group.position.copy(pointerGround);
    updateObjectTransform(item.id, {
      position: vectorToVec3(group.position.toArray()),
    });
  };

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation}
      scale={item.scale}
      onClick={(event) => {
        if (mode !== "build") {
          return;
        }

        event.stopPropagation();
        selectObject(item.id);
      }}
      onPointerDown={(event) => {
        if (mode !== "build") {
          return;
        }

        const group = groupRef.current;
        if (!group || !event.ray.intersectPlane(groundPlane, pointerGround)) {
          return;
        }

        event.stopPropagation();
        selectObject(item.id);
        isDraggingRef.current = true;
        dragOffsetRef.current.copy(group.position).sub(pointerGround);
        dragOffsetRef.current.y = 0;
        getPointerCaptureTarget(event)?.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (mode !== "build" || !isDraggingRef.current) {
          return;
        }

        event.stopPropagation();
        moveToPointer(event);
      }}
      onPointerUp={(event) => {
        if (isDraggingRef.current) {
          event.stopPropagation();
        }

        isDraggingRef.current = false;
        getPointerCaptureTarget(event)?.releasePointerCapture?.(event.pointerId);
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
      }}
    >
      <LowPolyModel
        url={asset.modelUrl}
        fallback={<AssetFallback assetId={item.assetId} />}
        pastelTint={asset.tint}
        tintStrength={asset.tintStrength}
        alignBottomToGround
      />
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

function SelectionRing({ isDragging }: { isDragging: boolean }) {
  return (
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.72, 0.8, 28]} />
      <meshBasicMaterial color={isDragging ? "#f0a34f" : "#f2bd68"} transparent opacity={0.72} depthWrite={false} />
    </mesh>
  );
}

function AssetFallback({ assetId }: { assetId: SceneObject["assetId"] }) {
  if (assetId === "tree") {
    return (
      <group>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.92, 6]} />
          <meshStandardMaterial color="#b8a08e" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <coneGeometry args={[0.72, 1.22, 7]} />
          <meshStandardMaterial color="#a7cda8" roughness={1} flatShading />
        </mesh>
      </group>
    );
  }

  if (assetId === "campfire") {
    return (
      <group>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 0.18, 7]} />
          <meshStandardMaterial color="#8d7460" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <coneGeometry args={[0.34, 0.76, 7]} />
          <meshStandardMaterial color="#f3a057" roughness={0.8} flatShading />
        </mesh>
      </group>
    );
  }

  if (assetId === "signboard") {
    return (
      <group>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[1.25, 0.9, 0.14]} />
          <meshStandardMaterial color="#e9d5b9" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[-0.44, 0.4, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 0.8, 6]} />
          <meshStandardMaterial color="#b78e63" roughness={1} flatShading />
        </mesh>
        <mesh position={[0.44, 0.4, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 0.8, 6]} />
          <meshStandardMaterial color="#b78e63" roughness={1} flatShading />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[1.2, 1.16, 0.18]} />
        <meshStandardMaterial color="#e7d4bd" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.58, 0.12]}>
        <boxGeometry args={[0.82, 0.78, 0.08]} />
        <meshStandardMaterial color="#f7f2df" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

assets.forEach((asset) => useGLTF.preload(asset.modelUrl));
