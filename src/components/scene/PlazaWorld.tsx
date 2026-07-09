import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { memo, Suspense, useRef } from "react";
import { MathUtils, type Group } from "three";
import { useEditorStore } from "../../editor/editorStore";
import { useGameStore } from "../../store/gameStore";
import { chooseAnimalWanderTarget, createAnimalWanderState, updateAnimalWander, type AnimalWanderState } from "./animalWander";
import {
  AnimalModel,
  CampingCollectionModel,
  CampfireModel,
  CollabShopModel,
  FarmBuildingModel,
  FountainModel,
  HouseModel,
  InfoBoardModel,
  MarketStallsModel,
  NatureIslandModel,
  PineTreeModel,
  StallModel,
  TentModel,
  TownCenterModel,
  WatermillModel,
  WindmillModel,
} from "./models/WorldModels";

export function PlazaWorld() {
  return (
    <group>
      <Ground />
      <CloudBand />
      <WaterFeatures />
      <TentModel />
      <FountainModel />
      <CollabShopModel />
      <InfoBoardModel />
      <InfoBoardModel position={[4.95, 0, 8.85]} rotationY={-2.55} scale={1.03} />
      <Suspense fallback={null}>
        <CampingCollectionModel />
      </Suspense>
      <CampfireModel />
      <NatureIslandModel />
      <Suspense fallback={null}>
        <TownCenterModel />
      </Suspense>
      <Suspense fallback={null}>
        <FarmBuildingModel />
      </Suspense>
      <Suspense fallback={null}>
        <MarketStallsModel />
      </Suspense>
      <WindmillModel />
      <WatermillModel />
      <HouseModel />
      <MarketStalls />
      <Suspense fallback={null}>
        <Animals />
      </Suspense>
      <ContactSign />
      <TreeCluster />
      <GrassTufts />
      <PathStones />
    </group>
  );
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <circleGeometry args={[34, 12]} />
        <meshStandardMaterial color="#d4efc6" roughness={1} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, 0]}>
        <circleGeometry args={[23, 32]} />
        <meshStandardMaterial color="#fbf1dc" roughness={1} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 1.8]}>
        <circleGeometry args={[13.2, 32]} />
        <meshStandardMaterial color="#bfeef3" roughness={0.98} flatShading />
      </mesh>
    </group>
  );
}

function WaterFeatures() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, -0.18]} position={[-7.9, 0.004, -7.05]} scale={[3.5, 1.15, 1]}>
        <circleGeometry args={[1, 18]} />
        <meshStandardMaterial color="#8edfed" roughness={0.82} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[8.9, 0.004, 7.7]} scale={[3.8, 1.3, 1]}>
        <circleGeometry args={[1, 18]} />
        <meshStandardMaterial color="#9ee9ee" roughness={0.82} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.42]} position={[3.6, 0.002, 6.35]} scale={[4.4, 0.46, 1]}>
        <circleGeometry args={[1, 16]} />
        <meshStandardMaterial color="#a5eef1" roughness={0.86} flatShading />
      </mesh>
    </group>
  );
}

function CloudBand() {
  const clouds = [
    [-10.5, 4.8, -11.5, 1.6],
    [-5.5, 5.2, -12.7, 1.2],
    [1.2, 5.0, -13, 1.45],
    [5.8, 5.35, -13.7, 1.2],
    [15.6, 5.25, -13.4, 1.35],
  ] as const;

  return (
    <>
      {clouds.map(([x, y, z, scale], index) => (
        <group key={index} position={[x, y, z]} scale={scale}>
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
        </group>
      ))}
    </>
  );
}

function ContactSign() {
  return (
    <group position={[-8.3, 0, -5.4]} rotation={[0, 0.52, 0]} scale={1.2}>
      <mesh position={[-0.36, 0.52, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 1.04, 6]} />
        <meshStandardMaterial color="#b5a391" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.36, 0.52, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 1.04, 6]} />
        <meshStandardMaterial color="#b5a391" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <boxGeometry args={[1.25, 0.62, 0.12]} />
        <meshStandardMaterial color="#f1d5b7" roughness={0.94} flatShading />
      </mesh>
    </group>
  );
}

function MarketStalls() {
  const stalls = [
    ["red", [5.5, 0, -5.8], 2.55, 1.25],
    ["green", [7.2, 0, -4.5], 2.75, 1.2],
    ["basic", [8.7, 0, -2.7], 2.98, 1.25],
    ["bench", [5.6, 0, 5.3], -0.6, 1.2],
  ] as const;

  return (
    <>
      {stalls.map(([kind, position, rotationY, scale], index) => (
        <StallModel key={index} kind={kind} position={position} rotationY={rotationY} scale={scale} />
      ))}
    </>
  );
}

function Animals() {
  const animals = [
    ["cow", "animal-cow", "Cow: Moo!", [8.7, 0.05, 7.65], 1.18, 1.28, 0.34, 2.95],
    ["sheep", "animal-sheep", "Sheep: Baa!", [10.35, 0.05, 8.85], 1.02, 1.12, 0.3, 2.55],
    ["pig", "animal-pig", "Pig: Oink!", [12, 0.05, 7.55], 0.92, 1.04, 0.32, 2.45],
    ["llama", "animal-llama", "Llama: Hi!", [13.35, 0.05, 8.95], 1.08, 1.18, 0.31, 3.25],
  ] as const;

  return (
    <>
      {animals.map(([kind, hotspotId, label, position, scale, wanderRadius, speed, markerHeight], index) => (
        <WanderingAnimal
          key={kind}
          kind={kind}
          hotspotId={hotspotId}
          label={label}
          homePosition={position}
          scale={scale}
          wanderRadius={wanderRadius}
          speed={speed}
          markerHeight={markerHeight}
          seedOffset={index * 0.17}
        />
      ))}
    </>
  );
}

function WanderingAnimal({
  kind,
  hotspotId,
  label,
  homePosition,
  scale,
  wanderRadius,
  speed,
  markerHeight,
  seedOffset,
}: {
  kind: "cow" | "sheep" | "pig" | "llama";
  hotspotId: string;
  label: string;
  homePosition: readonly [number, number, number];
  scale: number;
  wanderRadius: number;
  speed: number;
  markerHeight: number;
  seedOffset: number;
}) {
  const groupRef = useRef<Group>(null);
  const bubbleRef = useRef<Group>(null);
  const stateRef = useRef<AnimalWanderState>(
    createAnimalWanderState(
      { x: homePosition[0], z: homePosition[2] },
      chooseAnimalWanderTarget({ x: homePosition[0], z: homePosition[2] }, wanderRadius, seedOffset, 0.82)
    )
  );
  const openModal = useGameStore((state) => state.openModal);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const isBuildMode = useEditorStore((state) => state.mode === "build");
  const isNear = nearHotspotId === hotspotId;

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const next = updateAnimalWander({
      state: stateRef.current,
      home: { x: homePosition[0], z: homePosition[2] },
      radius: wanderRadius,
      speed,
      delta: Math.min(delta, 0.05),
      nextRandom: Math.random,
    });

    stateRef.current = next;
    group.position.set(next.position.x, homePosition[1], next.position.z);
    group.rotation.y = MathUtils.damp(group.rotation.y, next.rotationY, 7.5, delta);

    if (bubbleRef.current) {
      bubbleRef.current.position.y = markerHeight + Math.sin(clock.elapsedTime * 1.7 + homePosition[0]) * 0.07;
    }
  });

  return (
    <group ref={groupRef} position={homePosition}>
      <AnimalModel kind={kind} position={[0, 0, 0]} scale={scale} />
      {!isBuildMode ? (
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

const TreeCluster = memo(function TreeCluster() {
  const trees = [
    [-10.8, 0, 4.3, 1.18, 0.2],
    [-11.1, 0, -2.3, 0.96, -0.1],
    [-5.2, 0, -9.1, 1.08, 0.25],
    [4.8, 0, -9.2, 1.2, -0.22],
    [11.4, 0, -3.7, 1.0, 0.4],
    [10.7, 0, 6.7, 1.13, -0.35],
    [4.3, 0, 10.1, 0.9, 0.1],
    [-13.2, 0, 0.8, 0.82, 0.05],
    [13.1, 0, 2.2, 0.9, -0.18],
    [-13.6, 0, -5.2, 1.05, 0.3],
    [-9.7, 0, -9.7, 0.92, -0.4],
    [-2.2, 0, 11.4, 0.88, 0.15],
    [7.8, 0, 10.9, 0.95, -0.28],
    [13.9, 0, -7.4, 1.05, 0.42],
    [2.1, 0, -11.2, 0.84, -0.12],
    [-14.8, 0, 6.7, 0.82, 0.2],
    [14.6, 0, 7.2, 0.86, -0.25],
  ] as const;

  return (
    <>
      {trees.map(([x, y, z, scale, rotationY], index) => (
        <group key={index} position={[x, y, z]} rotation={[0, rotationY, 0]}>
          <PineTreeModel scale={scale} />
        </group>
      ))}
    </>
  );
});

function GrassTufts() {
  const tufts = [
    [-4.4, 0, 2.8, 0.5],
    [-3.2, 0, 4.3, 0.42],
    [-1.2, 0, 4.2, 0.34],
    [2.5, 0, 3.2, 0.42],
    [4.1, 0, 4.7, 0.5],
    [6, 0, -2.6, 0.38],
    [-6.3, 0, -1.9, 0.42],
    [-7.6, 0, 1.8, 0.34],
    [7.9, 0, 4.1, 0.36],
    [-8.8, 0, 5.7, 0.42],
    [1.8, 0, -6.2, 0.38],
    [-2.2, 0, -6.7, 0.34],
    [-10.8, 0, 6.8, 0.5],
    [-8.6, 0, 7.8, 0.44],
    [-6.5, 0, 7.1, 0.4],
    [9.6, 0, 7.4, 0.46],
    [11.4, 0, 8.6, 0.38],
    [8.8, 0, -7.2, 0.42],
    [6.2, 0, -6.5, 0.36],
    [-8.2, 0, -6.2, 0.44],
    [-10.1, 0, -8.1, 0.38],
    [10.7, 0, -1.2, 0.4],
    [12.2, 0, 1.5, 0.34],
    [-12.4, 0, 2.6, 0.36],
    [-1.8, 0, 8.9, 0.42],
    [2.7, 0, 8.6, 0.42],
  ] as const;

  return (
    <>
      {tufts.map(([x, y, z, scale], index) => (
        <group key={index} position={[x, y, z]} scale={scale} rotation={[0, index * 0.7, 0]}>
          <mesh position={[-0.2, 0.22, 0]} rotation={[0.25, 0, -0.18]}>
            <coneGeometry args={[0.08, 0.5, 5]} />
            <meshStandardMaterial color="#9cbb8e" roughness={1} flatShading />
          </mesh>
          <mesh position={[0.06, 0.28, 0.02]} rotation={[-0.18, 0, 0.08]}>
            <coneGeometry args={[0.09, 0.62, 5]} />
            <meshStandardMaterial color="#8fb286" roughness={1} flatShading />
          </mesh>
          <mesh position={[0.24, 0.2, -0.02]} rotation={[0.15, 0, 0.22]}>
            <coneGeometry args={[0.07, 0.46, 5]} />
            <meshStandardMaterial color="#aac69b" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}

function PathStones() {
  const stones = [
    [0, 0.02, 1.4, 0.9, 0.56],
    [0, 0.02, -0.2, 0.78, 0.48],
    [0, 0.02, -1.85, 0.72, 0.46],
    [0, 0.02, -3.25, 0.74, 0.46],
    [2.7, 0.02, 1.3, 0.78, 0.48],
    [-2.7, 0.02, 1.65, 0.78, 0.48],
    [0.25, 0.02, 4.1, 0.86, 0.5],
    [0.5, 0.02, 5.85, 0.86, 0.5],
    [4.4, 0.02, 2.2, 0.72, 0.44],
    [-4.4, 0.02, 2.2, 0.72, 0.44],
  ] as const;

  return (
    <>
      {stones.map(([x, y, z, width, depth], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[-Math.PI / 2, 0, index * 0.35]} scale={[width, depth, 1]}>
          <circleGeometry args={[1, 8]} />
          <meshStandardMaterial color="#f5efe2" roughness={1} flatShading />
        </mesh>
      ))}
    </>
  );
}
