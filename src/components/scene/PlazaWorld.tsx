import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { MathUtils, Plane, Vector3, type Group } from "three";
import { TOWN_OUTER_GROUND_RADIUS, townLayoutItems, type TownLayoutItem } from "../../data/townLayout";
import { isPositionLocked, useEditorStore } from "../../editor/editorStore";
import { applyAdminLayoutOverrides, getAdminLayoutTransform, useAdminLayoutStore } from "../../store/adminLayoutStore";
import { useGameStore } from "../../store/gameStore";
import { chooseAnimalWanderTargetInHabitat, createAnimalWanderState, updateAnimalWander, type AnimalHabitat, type AnimalWanderState } from "./animalWander";
import { cloudDriftPosition } from "./worldMotion";
import { AnimalModel, TownAssetModel, type AnimalKind } from "./models/WorldModels";
import { IdleBob } from "../../animation/IdleBob";
import { InteractiveObjectWrapper } from "../../world/InteractiveObjectWrapper";
import { removeRuntimeAnimalPosition, setRuntimeAnimalPosition } from "../../game/runtimeAnimalPositions";
import { getGameplayColliderConfig } from "../../game/gameplaySurfaces";
import { GameplayColliderPreview } from "../../world/SceneItem";
import { PicnicCorner } from './PicnicCorner';
import { useTownProgressStore } from '../../game/townProgressStore';
import { getPicnicReadiness } from '../../game/picnicProject';

const BARN_ANIMAL_HABITAT: AnimalHabitat = {
  center: { x: -35.9, z: 33 },
  radiusX: 17.5,
  radiusZ: 15.5,
};

const ANIMAL_LABELS = {
  cow: "Cow: Moo!",
  sheep: "Sheep: Baa!",
  pig: "Pig: Oink!",
  llama: "Llama: Hi!",
  chicken: "Chicken: Cluck!",
} as const;

const ANIMAL_MARKER_HEIGHTS = {
  cow: 3,
  sheep: 2.65,
  pig: 2.45,
  llama: 3.3,
  chicken: 2.1,
} as const;

const ANIMAL_SPEEDS = {
  cow: 0.26,
  sheep: 0.28,
  pig: 0.3,
  llama: 0.27,
  chicken: 0.34,
} as const;

export function PlazaWorld() {
  const overrides = useAdminLayoutStore((state) => state.content.overrides);
  const { staticItems, animalItems } = useMemo(
    () => partitionTownItems(applyAdminLayoutOverrides(townLayoutItems, overrides)),
    [overrides]
  );

  return (
    <group>
      <Ground />
      <CloudBand />
      <WaterFeatures />
      <PicnicCorner />
      <Suspense fallback={null}>
        {staticItems.map((item) => (
          <EditableTownAsset key={item.id} item={item} />
        ))}
      </Suspense>
      <Suspense fallback={null}>
        <Animals items={animalItems} />
      </Suspense>
    </group>
  );
}

const dragGroundPlane = new Plane(new Vector3(0, 1, 0), 0);
const dragPointerGround = new Vector3();

function EditableTownAsset({ item }: { item: TownLayoutItem }) {
  const groupRef = useRef<Group>(null);
  const dragOffsetRef = useRef(new Vector3());
  const isDraggingRef = useRef(false);
  const mode = useEditorStore((state) => state.mode);
  const isAdminEditing = useAdminLayoutStore((state) => state.isUnlocked && state.isDragEnabled);
  const isMovementUnlocked = useAdminLayoutStore((state) => state.isMovementUnlocked);
  const setObjectDragging = useAdminLayoutStore((state) => state.setObjectDragging);
  const overrides = useAdminLayoutStore((state) => state.content.overrides);
  const selectAsset = useAdminLayoutStore((state) => state.selectAsset);
  const updateTransform = useAdminLayoutStore((state) => state.updateTransform);
  const selectPlacedObject = useEditorStore((state) => state.selectObject);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const setScene = useGameStore((state) => state.setScene);
  const canEdit = mode === "build" || isAdminEditing;
  const positionLocked = useEditorStore(state => isPositionLocked(item.id, state.unlockedPositionIds));
  const canMove = isAdminEditing ? isMovementUnlocked : mode === "build" && !positionLocked;

  const selectedAssetId = useAdminLayoutStore((state) => state.selectedAssetId);
  const isOpen = useAdminLayoutStore((state) => state.isOpen);
  const isUnlocked = useAdminLayoutStore((state) => state.isUnlocked);
  const isAdminModeActive = isUnlocked && isOpen;
  const isSelected = selectedAssetId === item.id;
  const activeCollider = useMemo(() => getGameplayColliderConfig(item.assetId, item.metadata ?? {}), [item.assetId, item.metadata]);

  if (!canEdit) {
    const portalId = item.id === "main-welcome-tent" ? "tent-entrance" : item.id === "camp-collection" ? "camp-entrance" : null;
    if (portalId) {
      return (
        <group position={item.position} rotation={item.rotation} scale={item.scale}>
          <InteractiveObjectWrapper
            active={nearHotspotId === portalId}
            scaleFeedback={false}
            onInteract={() => setScene(portalId === "tent-entrance" ? "tentRoom" : "campArea", portalId === "tent-entrance" ? [0, 0, 2.3] : [0, 0, 3.3])}
          >
            <TownAssetModel assetId={item.assetId} position={[0, 0, 0]} rotationY={0} scale={[1, 1, 1]} id={item.id} />
          </InteractiveObjectWrapper>
        </group>
      );
    }
    return <TownAssetModel assetId={item.assetId} position={item.position} rotationY={item.rotation[1]} scale={item.scale} metadata={item.metadata} id={item.id} />;
  }

  const moveToPointer = (event: ThreeEvent<PointerEvent>) => {
    const group = groupRef.current;
    if (!group || !event.ray.intersectPlane(dragGroundPlane, dragPointerGround)) {
      return;
    }

    dragPointerGround.add(dragOffsetRef.current);
    const currentTransform = getAdminLayoutTransform(item.id, overrides);
    const position = [roundTransform(dragPointerGround.x), currentTransform.position[1], roundTransform(dragPointerGround.z)] as const;
    group.position.set(position[0], position[1], position[2]);
    updateTransform(item.id, { ...currentTransform, position: [...position] });
  };

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation}
      scale={item.scale}
      onPointerDown={(event) => {
        if (!event.ray.intersectPlane(dragGroundPlane, dragPointerGround)) {
          return;
        }

        event.stopPropagation();
        selectPlacedObject(item.id);
        selectAsset(item.id);
        if (!canMove) {
          return;
        }

        setObjectDragging(true);
        isDraggingRef.current = true;
        dragOffsetRef.current.set(item.position[0], 0, item.position[2]).sub(dragPointerGround);
        dragOffsetRef.current.y = 0;
        getPointerCaptureTarget(event)?.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!canMove || !isDraggingRef.current) {
          return;
        }

        event.stopPropagation();
        moveToPointer(event);
      }}
      onPointerUp={(event) => {
        isDraggingRef.current = false;
        setObjectDragging(false);
        getPointerCaptureTarget(event)?.releasePointerCapture?.(event.pointerId);
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
        setObjectDragging(false);
      }}
    >
      <TownAssetModel assetId={item.assetId} position={[0, 0, 0]} rotationY={0} scale={[1, 1, 1]} metadata={item.metadata} id={item.id} />
      {isAdminModeActive && activeCollider && activeCollider.mode !== "none" ? (
        <GameplayColliderPreview item={item} isSelected={isSelected} />
      ) : null}
    </group>
  );
}

function roundTransform(value: number) {
  return Math.round(value * 1000) / 1000;
}

function getPointerCaptureTarget(event: ThreeEvent<PointerEvent>) {
  return event.target as EventTarget & {
    releasePointerCapture?: (pointerId: number) => void;
    setPointerCapture?: (pointerId: number) => void;
  };
}

function partitionTownItems(items: TownLayoutItem[]) {
  const animalItems: AnimalTownItem[] = [];
  const staticItems: TownLayoutItem[] = [];

  for (const item of items) {
    if (item.assetId === "hidden-star") {
      continue;
    }

    if (isAnimalTownItem(item)) {
      animalItems.push(item);
    } else {
      staticItems.push(item);
    }
  }

  return { animalItems, staticItems };
}

type AnimalTownItem = TownLayoutItem & {
  assetId: AnimalKind;
  hotspotId: string;
};

function isAnimalTownItem(item: TownLayoutItem): item is AnimalTownItem {
  return (
    (item.assetId === "cow" || item.assetId === "sheep" || item.assetId === "pig" || item.assetId === "llama" || item.assetId === "chicken") &&
    typeof item.hotspotId === "string"
  );
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <circleGeometry args={[TOWN_OUTER_GROUND_RADIUS, 12]} />
        <meshStandardMaterial color="#9dce86" roughness={1} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, 0]}>
        <circleGeometry args={[23, 32]} />
        <meshStandardMaterial color="#fbf1dc" roughness={1} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 1.8]}>
        <circleGeometry args={[13.2, 32]} />
        <meshStandardMaterial color="#9dd7df" roughness={0.98} flatShading />
      </mesh>
    </group>
  );
}

function WaterFeatures() {
  return (
    <group>
      {/* <mesh rotation={[-Math.PI / 2, 0, -0.18]} position={[-15.2, 0.004, -4.75]} scale={[3.2, 1.1, 1]}>
        <circleGeometry args={[1, 18]} />
        <meshStandardMaterial color="#8edfed" roughness={0.82} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[12.6, 0.004, 6.85]} scale={[3.25, 1.15, 1]}>
        <circleGeometry args={[1, 18]} />
        <meshStandardMaterial color="#9ee9ee" roughness={0.82} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.42]} position={[-13.4, 0.002, -5.25]} scale={[3.8, 0.42, 1]}>
        <circleGeometry args={[1, 16]} />
        <meshStandardMaterial color="#a5eef1" roughness={0.86} flatShading />
      </mesh> */}
    </group>
  );
}

function CloudBand() {
  const clouds = [
    [4.8, -11.5, 1.6, 0.58, 4],
    [5.2, -12.7, 1.2, 0.7, 23],
    [5.0, -13, 1.45, 0.62, 43],
    [5.35, -13.7, 1.2, 0.76, 63],
    [5.25, -13.4, 1.35, 0.66, 80],
  ] as const;

  return (
    <>
      {clouds.map(([baseY, z, scale, speed, phase], index) => (
        <MovingCloud key={index} baseY={baseY} z={z} scale={scale} speed={speed} phase={phase}>
          <mesh>
            <dodecahedronGeometry args={[0.95, 0]} />
            <meshBasicMaterial color="#c3edff" />
          </mesh>
          <mesh position={[0.82, -0.08, 0]}>
            <dodecahedronGeometry args={[0.72, 0]} />
            <meshBasicMaterial color="#c3edff" />
          </mesh>
          <mesh position={[-0.78, -0.12, 0.04]}>
            <dodecahedronGeometry args={[0.68, 0]} />
            <meshBasicMaterial color="#c3edff" />
          </mesh>
        </MovingCloud>
      ))}
    </>
  );
}

function MovingCloud({ baseY, z, scale, speed, phase, children }: { baseY: number; z: number; scale: number; speed: number; phase: number; children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const [x, y] = cloudDriftPosition(clock.elapsedTime, {
      minX: -44,
      maxX: 44,
      baseY,
      speed,
      phase,
      bobAmplitude: 0.12,
    });
    ref.current.position.set(x, y, z);
  });
  return <group ref={ref} position={[-44 + phase, baseY, z]} scale={scale}>{children}</group>;
}

function Animals({ items }: { items: AnimalTownItem[] }) {
  const picnic = useTownProgressStore(state => state.picnic);
  const objects = useEditorStore(state => state.objects);
  const pending = useEditorStore(state => state.pendingPurchase?.id);
  const invitedGuests = useTownProgressStore(state => state.gatherings.picnic);
  const gathering = invitedGuests && picnic.stage === 'complete' && getPicnicReadiness(picnic, objects, pending).ready;
  return (
    <>
      {items.map((item, index) => {
        const invited = gathering && (item.hotspotId === 'animal-cow' || item.hotspotId === 'animal-sheep');
        const home: [number, number, number] = invited && picnic.spot
          ? [picnic.spot[0] + (item.hotspotId === 'animal-cow' ? -1.1 : 1.1), 0.05, picnic.spot[2] - 0.4] : item.position;
        const habitat = invited ? { center: { x: home[0], z: home[2] }, radiusX: 0.4, radiusZ: 0.4 } : BARN_ANIMAL_HABITAT;
        return (
        <WanderingAnimal
          key={`${item.id}-${invited ? home.join(',') : 'barn'}`}
          kind={item.assetId}
          hotspotId={item.hotspotId}
          label={invited ? item.hotspotId === 'animal-cow' ? 'Mallow: You made this happen!' : 'Puff: There’s a place for you, too.' : ANIMAL_LABELS[item.assetId]}
          homePosition={home}
          habitat={habitat}
          scale={item.scale[0]}
          speed={ANIMAL_SPEEDS[item.assetId]}
          markerHeight={ANIMAL_MARKER_HEIGHTS[item.assetId]}
          seedOffset={index * 0.17}
        />
      ); })}
    </>
  );
}

function WanderingAnimal({
  kind,
  hotspotId,
  label,
  homePosition,
  scale,
  speed,
  markerHeight,
  seedOffset,
  habitat,
}: {
  kind: AnimalKind;
  hotspotId: string;
  label: string;
  homePosition: readonly [number, number, number];
  scale: number;
  speed: number;
  markerHeight: number;
  seedOffset: number;
  habitat: AnimalHabitat;
}) {
  const groupRef = useRef<Group>(null);
  const bubbleRef = useRef<Group>(null);
  const stateRef = useRef<AnimalWanderState>(
    createAnimalWanderState(
      { x: homePosition[0], z: homePosition[2] },
      chooseAnimalWanderTargetInHabitat(habitat, seedOffset, 0.82)
    )
  );
  const openModal = useGameStore((state) => state.openModal);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const isBuildMode = useEditorStore((state) => state.mode === "build");
  const isNear = nearHotspotId === hotspotId;

  useEffect(() => () => removeRuntimeAnimalPosition(hotspotId), [hotspotId]);

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const next = updateAnimalWander({
      state: stateRef.current,
      habitat,
      speed,
      delta: Math.min(delta, 0.05),
      nextRandom: Math.random,
    });

    stateRef.current = next;
    group.position.set(next.position.x, homePosition[1], next.position.z);
    setRuntimeAnimalPosition(hotspotId, next.position.x, homePosition[1], next.position.z);
    group.rotation.y = MathUtils.damp(group.rotation.y, next.rotationY, 7.5, delta);

    if (bubbleRef.current) {
      bubbleRef.current.position.y = markerHeight + Math.sin(clock.elapsedTime * 1.7 + homePosition[0]) * 0.07;
    }
  });

  return (
    <group ref={groupRef} position={homePosition} userData={{ ignoreStickerPlacement: true }}>
      <InteractiveObjectWrapper active={isNear} disabled={isBuildMode} onInteract={() => openModal(hotspotId)}>
        <IdleBob seed={seedOffset * 10}>
          <AnimalModel kind={kind} position={[0, 0, 0]} scale={scale} />
        </IdleBob>
      </InteractiveObjectWrapper>
      {isNear && !isBuildMode ? (
        <group ref={bubbleRef} position={[0, markerHeight, 0]}>
          <Html center distanceFactor={9} transform={false} occlude={false} zIndexRange={[5, 0]}>
            <button
              className={`floating-label floating-label--animal${isNear ? " floating-label--near" : ""}`}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openModal(hotspotId);
              }}
            >
              {label}
            </button>
          </Html>
        </group>
      ) : null}
    </group>
  );
}
