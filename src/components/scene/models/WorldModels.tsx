import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { RepeatWrapping, type Group } from "three";
import { townAssetRegistry, type TownAssetId } from "../../../data/assetRegistry";
import type { Vec3 } from "../../../types";
import { LowPolyFbxModel } from "./LowPolyFbxModel";
import { LowPolyModel } from "./LowPolyModel";
import { AnimatedSmoke, LightbulbAsset, RiverFlow } from "./AnimatedWorldAssets";
import { bulbIntensityForMode, useEnvironmentStore } from "../../../store/environmentStore";

const MODEL_PATHS = {
  tent: "/models/tent.glb",
  fountain: "/models/fountain.glb",
  collabShop: "/models/collab-shop.glb",
  treePine: "/models/tree-pine.glb",
  infoBoard: "/models/park-info-board.glb",
  camping: "/models/camping-collection.glb",
  campfire: "/models/campfire.glb",
  house: "/models/house.glb",
  roomInterior: "/models/jasons-isometric-room.glb",
  nature: "/models/nature.glb",
  townCenter: "/models/town-center.glb",
  marketStalls: "/models/market-stalls.glb",
  windmill: "/models/windmill.glb",
  watermill: "/models/watermill.glb",
  stallBasic: "/models/stall-basic.glb",
  stallRed: "/models/stall-red.glb",
  stallGreen: "/models/stall-green.glb",
  stallBench: "/models/stall-bench.glb",
} as const;

const FBX_MODEL_PATHS = {
  smallBarn: "/models/small-barn.fbx",
} as const;

export type AnimalKind = "cow" | "sheep" | "pig" | "llama" | "chicken";

type ModelTransformProps = {
  position?: readonly [number, number, number];
  rotationY?: number;
  scale?: number | Vec3;
};

type TownAssetModelProps = ModelTransformProps & {
  assetId: TownAssetId;
  metadata?: Record<string, unknown>;
  id?: string;
};

export function TownAssetModel({ assetId, position = [0, 0, 0], rotationY = 0, scale, metadata, id }: TownAssetModelProps) {
  const asset = townAssetRegistry[assetId];
  const resolvedScale = scale ?? asset.defaultScale;

  if (assetId === "tent") return <TentModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "fountain") return <FountainModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "collab-shop") return <CollabShopModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "info-board" || assetId === "signboard") {
    return <InfoBoardModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  }
  if (assetId === "camping") return <CampingCollectionModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "campfire") return <CampfireModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "house") return <HouseModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "nature") return <NatureIslandModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "town-center") return <TownCenterModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "market-stalls") return <MarketStallsModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "lantern") {
    const castLight = id === undefined || id.startsWith("plaza-") || id.startsWith("market-");
    return <LanternModel position={position} rotationY={rotationY} scale={resolvedScale} castLight={castLight} />;
  }
  if (assetId === "windmill") return <WindmillModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "watermill") return <WatermillModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "animated-smoke") return <group position={position} rotation={[0, rotationY, 0]} scale={resolvedScale}><AnimatedSmoke opacity={typeof metadata?.opacity === "number" ? metadata.opacity : 0.7} /></group>;
  if (assetId === "river-flow") return <group position={position} rotation={[0, rotationY, 0]} scale={resolvedScale}><RiverFlow /></group>;
  if (assetId === "lightbulb") return <group position={position} rotation={[0, rotationY, 0]} scale={resolvedScale}><LightbulbAsset /></group>;
  if (assetId === "light-chain") return <LightChainModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "farm-building") return <FarmBuildingModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "tree") return <PineTreeModel position={position} rotationY={rotationY} scale={resolvedScale} />;
  if (assetId === "cow" || assetId === "sheep" || assetId === "pig" || assetId === "llama" || assetId === "chicken") {
    return <AnimalModel kind={assetId} position={position} rotationY={rotationY} scale={asUniformScale(resolvedScale)} />;
  }
  if (assetId === "sand-floor") {
    return <SandFloorAsset position={position} rotationY={rotationY} scale={resolvedScale} />;
  }
  if (assetId === "custom-model") {
    const modelUrl = typeof metadata?.modelUrl === "string" ? metadata.modelUrl : "";
    return <CustomFolderModel modelUrl={modelUrl} position={position} rotationY={rotationY} scale={resolvedScale} />;
  }
  if (assetId === "bunny-balloon" || assetId === "hot-air-balloon-blue" || assetId === "hot-air-balloon-red") {
    return <FloatingGlbAsset assetId={assetId} position={position} rotationY={rotationY} scale={resolvedScale} />;
  }
  if (asset.kind === "primitive") {
    return <PrimitiveTownAsset assetId={assetId} position={position} rotationY={rotationY} scale={resolvedScale} />;
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={resolvedScale}>
      <LowPolyModel
        url={asset.modelUrl ?? ""}
        fallback={<AssetFallback assetId={assetId} />}
        pastelTint={asset.tint}
        tintStrength={asset.tintStrength}
        alignBottomToGround
        centerOnGround={
          assetId === "pond" ||
          assetId === "waterfall" ||
          assetId === "canal" ||
          assetId === "music-shop-guitar-1" ||
          assetId === "music-shop-guitar-2" ||
          assetId === "music-shop-piano"
        }
      />
    </group>
  );
}

function LanternModel({ position = [0, 0, 0], rotationY = 0, scale = 1, castLight = true }: ModelTransformProps & { castLight?: boolean }) {
  const mode = useEnvironmentStore((state) => state.mode);
  const intensity = bulbIntensityForMode(mode);
  return <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <LowPolyModel url={townAssetRegistry.lantern.modelUrl ?? ""} fallback={<PrimitiveFallback assetId="lantern" />} pastelTint="#fff3d6" tintStrength={0.04} alignBottomToGround />
    {intensity > 0 ? <group>
      <mesh position={[0, 1.43, 0]}>
        <cylinderGeometry args={[0.115, 0.065, 0.13, 12]} />
        <meshBasicMaterial color="#fff8be" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 1.43, 0]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {castLight ? <pointLight position={[0, 1.43, 0]} color="#ffd87a" intensity={intensity * 3.8} distance={12} decay={2.0} /> : null}
    </group> : null}
  </group>;
}

export function TentModel({ position = [0, 0, -4.1], rotationY = Math.PI, scale = 1.55 }: ModelTransformProps) {
  return (
    // Adjust tent scale/rotation here after swapping in a different circus GLB.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.tent} fallback={<TentFallback />} pastelTint="#fff1df" tintStrength={0.08} />
    </group>
  );
}

export function FountainModel({ position = [-6.6, 0, 2.45], rotationY = -0.2, scale = 1.25 }: ModelTransformProps) {
  return (
    // Adjust fountain scale/rotation here.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.fountain} fallback={<FountainFallback />} pastelTint="#eff4f3" tintStrength={0.2} />
    </group>
  );
}

export function CollabShopModel({ position = [7, 0, 1.7], rotationY = 2.75, scale = 1.65 }: ModelTransformProps) {
  return (
    // Adjust collab shop scale/rotation here.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.collabShop} fallback={<ShopFallback />} pastelTint="#f5e8dc" tintStrength={0.18} />
    </group>
  );
}

export function InfoBoardModel({
  position = [2.2, 0, 7.85],
  rotationY = Math.PI,
  scale = 1.15,
}: {
  position?: readonly [number, number, number];
  rotationY?: number;
  scale?: number | Vec3;
}) {
  return (
    // Adjust info-board scale/rotation here. This replaces the weird gallery frame placeholder.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.infoBoard} fallback={<InfoBoardFallback />} pastelTint="#fff2df" tintStrength={0.08} />
    </group>
  );
}

export function CampingCollectionModel({ position = [-19.4, -0.9, 20.9], rotationY = 1.92, scale = 3.05 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel
        url={MODEL_PATHS.camping}
        fallback={<CampingFallback />}
        pastelTint="#fff2dc"
        tintStrength={0.04}
        alignBottomToGround
      />
    </group>
  );
}

export function CampfireModel({ position = [-7.45, 0, 6.05], rotationY = -0.35, scale = 0.84 }: ModelTransformProps) {
  return (
    // Adjust campfire scale/rotation here.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.campfire} fallback={<CampfireFallback />} pastelTint="#ffe4c8" tintStrength={0.02} />
    </group>
  );
}

export function HouseModel({ position = [-3.9, 0, -9.8], rotationY = 0.58, scale = 4.15 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.house} fallback={<HouseFallback />} pastelTint="#fff2df" tintStrength={0.04} alignBottomToGround />
    </group>
  );
}

export function RoomInteriorModel() {
  return (
    <group position={[0, -0.02, -0.08]} rotation={[0, 0, 0]} scale={1.85}>
      <LowPolyModel
        url={MODEL_PATHS.roomInterior}
        fallback={<RoomInteriorFallback />}
        pastelTint="#fff6e8"
        tintStrength={0.03}
        alignBottomToGround
      />
    </group>
  );
}

export function NatureIslandModel({ position = [21.6, -3.75, 20.1], rotationY = 3.35, scale = 5.35 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel
        url={MODEL_PATHS.nature}
        fallback={<NatureFallback />}
        pastelTint="#edffd9"
        tintStrength={0.06}
        alignBottomToGround
      />
    </group>
  );
}

export function TownCenterModel({ position = [0.15, 0, -0.2], rotationY = 0.72, scale = 1.72 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel
        url={MODEL_PATHS.townCenter}
        fallback={<TownCenterFallback />}
        pastelTint="#fff5df"
        tintStrength={0.04}
        alignBottomToGround
      />
    </group>
  );
}

export function FarmBuildingModel({ position = [13.2, 0, 11.35], rotationY = -2.38, scale = 0.0065 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyFbxModel
        url={FBX_MODEL_PATHS.smallBarn}
        fallback={<BarnFallback />}
        pastelTint="#fff1df"
        tintStrength={0.08}
        alignBottomToGround
        centerOnOrigin
      />
    </group>
  );
}

export function MarketStallsModel({ position = [7.2, 0, -7.05], rotationY = 2.65, scale = 1.05 }: ModelTransformProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel
        url={MODEL_PATHS.marketStalls}
        fallback={<ShopFallback />}
        pastelTint="#fff2df"
        tintStrength={0.05}
        alignBottomToGround
      />
    </group>
  );
}

export function AnimalModel({
  kind,
  position,
  rotationY = 0,
  scale = 1,
}: {
  kind: AnimalKind;
  position: readonly [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  if (kind === "pig" || kind === "chicken") {
    const asset = townAssetRegistry[kind];
    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
        <LowPolyModel
          url={asset.modelUrl ?? ""}
          fallback={<AnimalFallback kind={kind} />}
          pastelTint={asset.tint}
          tintStrength={asset.tintStrength}
          alignBottomToGround
          centerOnGround
        />
      </group>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <VisibleAnimalModel kind={kind} />
    </group>
  );
}

export function WindmillModel({ position = [11.2, 0, -10.8], rotationY = 1.2, scale = 1.25 }: ModelTransformProps) {
  const bladeRef = useRef<Group>(null);
  useFrame((_, delta) => { if (bladeRef.current) bladeRef.current.rotation.x += delta * 0.55; });
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[0.34, 0.58, 2.24, 6]} />
        <meshStandardMaterial color="#f0d4b7" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 2.48, 0]}>
        <coneGeometry args={[0.76, 0.72, 6]} />
        <meshStandardMaterial color="#a8d8db" roughness={1} flatShading />
      </mesh>
      <group ref={bladeRef} position={[0, 2.82, 0.08]} scale={0.78}>
        <LowPolyModel url={MODEL_PATHS.windmill} fallback={<WindmillFallback />} pastelTint="#fff0df" tintStrength={0.05} />
      </group>
    </group>
  );
}

export function WatermillModel({ position = [-8.8, 0, -7.7], rotationY = -0.88, scale = 2.2 }: ModelTransformProps) {
  const wheelRef = useRef<Group>(null);
  useFrame((_, delta) => { if (wheelRef.current) wheelRef.current.rotation.x += delta * 0.42; });
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group ref={wheelRef} position={[0, 0.9, 0]}>
        <LowPolyModel
          url={MODEL_PATHS.watermill}
          fallback={<WatermillFallback />}
          pastelTint="#fff0df"
          tintStrength={0.05}
        />
      </group>
    </group>
  );
}

export function StallModel({
  kind,
  position,
  rotationY = 0,
  scale = 1,
}: {
  kind: "basic" | "red" | "green" | "bench";
  position: readonly [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const url =
    kind === "red"
      ? MODEL_PATHS.stallRed
      : kind === "green"
        ? MODEL_PATHS.stallGreen
        : kind === "bench"
          ? MODEL_PATHS.stallBench
          : MODEL_PATHS.stallBasic;

  return (
    // Adjust stall scale/rotation here or in the parent list.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={url} fallback={<ShopFallback />} pastelTint="#fff2df" tintStrength={0.05} />
    </group>
  );
}

export function PineTreeModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: {
  position?: readonly [number, number, number];
  rotationY?: number;
  scale?: number | Vec3;
}) {
  return (
    // Adjust tree scale/rotation from the parent placement.
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <LowPolyModel url={MODEL_PATHS.treePine} fallback={<TreeFallback />} pastelTint="#e6f1df" tintStrength={0.2} />
    </group>
  );
}

function FloatingGlbAsset({ assetId, position = [0, 0, 0], rotationY = 0, scale = 1 }: TownAssetModelProps) {
  const ref = useRef<Group>(null);
  const asset = townAssetRegistry[assetId];
  const phase = assetId === "hot-air-balloon-red" ? 2.1 : assetId === "bunny-balloon" ? 4.2 : 0.4;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const time = clock.elapsedTime;
    ref.current.position.y = Math.sin(time * 0.34 + phase) * (assetId === "bunny-balloon" ? 0.12 : 0.28);
    ref.current.rotation.y = Math.sin(time * 0.12 + phase) * 0.08;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group ref={ref}>
        <LowPolyModel
          url={asset.modelUrl ?? ""}
          fallback={<ShopFallback />}
          pastelTint={asset.tint}
          tintStrength={asset.tintStrength}
          alignBottomToGround
          centerOnGround
        />
      </group>
    </group>
  );
}

function CustomFolderModel({ modelUrl, position = [0, 0, 0], rotationY = 0, scale = 1 }: ModelTransformProps & { modelUrl: string }) {
  if (modelUrl.endsWith("/Latern_Path.glb")) {
    return <LaternPathModel modelUrl={modelUrl} position={position} rotationY={rotationY} scale={scale} />;
  }
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {modelUrl ? (
        <LowPolyModel
          url={modelUrl}
          fallback={<ShopFallback />}
          pastelTint="#ffffff"
          tintStrength={0}
          alignBottomToGround
          centerOnGround
        />
      ) : (
        <ShopFallback />
      )}
    </group>
  );
}

const stringLightColors = ["#ffcf62", "#ff8fc4", "#82e5ed", "#a9e66f", "#ff9f7f"];

function LaternPathModel({ modelUrl, position = [0, 0, 0], rotationY = 0, scale = 1 }: ModelTransformProps & { modelUrl: string }) {
  const intensity = bulbIntensityForMode(useEnvironmentStore((state) => state.mode));
  return <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <LowPolyModel url={modelUrl} fallback={<ShopFallback />} pastelTint="#ffffff" tintStrength={0} alignBottomToGround centerOnGround />
    {intensity > 0 ? <>
      <mesh position={[0, 2.9, 0]}><sphereGeometry args={[0.52, 16, 12]} /><meshBasicMaterial color="#fff7d6" /></mesh>
      <pointLight position={[0, 2.7, 0]} color="#ffe3a0" intensity={intensity * 3.8} distance={10} decay={2} />
    </> : null}
  </group>;
}

function LightChainModel({ position = [0, 0, 0], rotationY = 0, scale = 1 }: ModelTransformProps) {
  const intensity = bulbIntensityForMode(useEnvironmentStore((state) => state.mode));
  return <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <LowPolyModel url={townAssetRegistry["light-chain"].modelUrl ?? ""} fallback={<ShopFallback />} pastelTint="#fff8dd" tintStrength={0.01} alignBottomToGround centerOnGround />
    {intensity > 0 ? Array.from({ length: 9 }, (_, index) => {
      const x = -2.2 + index * 0.55;
      return <mesh key={index} position={[x, 0.68 - (1 - Math.abs(x) / 2.2) * 0.18, 0]}>
        <sphereGeometry args={[0.11, 8, 8]} />
        <meshBasicMaterial color={stringLightColors[index % stringLightColors.length]} />
      </mesh>;
    }) : null}
  </group>;
}

function SandFloorAsset({ position = [0, 0, 0], rotationY = 0, scale = 1 }: ModelTransformProps) {
  const texture = useTexture(townAssetRegistry["sand-floor"].modelUrl ?? "");
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial map={texture} color="#fff4d6" roughness={1} />
      </mesh>
    </group>
  );
}

function PrimitiveTownAsset({ assetId, position = [0, 0, 0], rotationY = 0, scale = 1 }: TownAssetModelProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <PrimitiveFallback assetId={assetId} />
    </group>
  );
}

function asUniformScale(scale: number | Vec3) {
  return typeof scale === "number" ? scale : scale[0];
}

function AssetFallback({ assetId }: { assetId: TownAssetId }) {
  if (assetId === "fountain") return <FountainFallback />;
  if (assetId === "tent") return <TentFallback />;
  if (assetId === "camping") return <CampingFallback />;
  if (assetId === "campfire") return <CampfireFallback />;
  if (assetId === "house") return <HouseFallback />;
  if (assetId === "town-center") return <TownCenterFallback />;
  if (assetId === "windmill") return <WindmillFallback />;
  if (assetId === "watermill") return <WatermillFallback />;
  if (assetId === "tree") return <TreeFallback />;
  if (assetId === "info-board" || assetId === "signboard") return <InfoBoardFallback />;

  return <ShopFallback />;
}

function PrimitiveFallback({ assetId }: { assetId: TownAssetId }) {
  if (assetId === "grass-tuft") {
    return (
      <group>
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
    );
  }

  if (assetId === "contact-sign") {
    return (
      <group>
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

  if (assetId === "hidden-star") {
    return (
      <group>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#ffe58f" roughness={0.86} flatShading emissive="#ffd46b" emissiveIntensity={0.12} />
        </mesh>
      </group>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1, 8]} />
      <meshStandardMaterial color="#f5efe2" roughness={1} flatShading />
    </mesh>
  );
}

function TentFallback() {
  return (
    <group>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[1.45, 1.7, 1.5, 8]} />
        <meshStandardMaterial color="#f0b8c6" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <coneGeometry args={[1.95, 1.65, 8]} />
        <meshStandardMaterial color="#f6e2a8" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 2.85, 0]}>
        <coneGeometry args={[0.42, 0.7, 6]} />
        <meshStandardMaterial color="#a8c9d1" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function FountainFallback() {
  return (
    <group>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.12, 1.24, 0.3, 12]} />
        <meshStandardMaterial color="#c9d4dc" roughness={0.96} flatShading />
      </mesh>
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 0.72, 8]} />
        <meshStandardMaterial color="#c4cbd0" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function ShopFallback() {
  return (
    <group>
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[2.2, 1.6, 1.7]} />
        <meshStandardMaterial color="#d7c9e7" roughness={0.96} flatShading />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <coneGeometry args={[1.65, 0.82, 4]} />
        <meshStandardMaterial color="#a8c9d1" roughness={0.94} flatShading />
      </mesh>
    </group>
  );
}

function InfoBoardFallback() {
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

function CampingFallback() {
  return (
    <group>
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[1.1, 1.1, 4]} />
        <meshStandardMaterial color="#e8b6a8" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[1.35, 0.18, 0.2]}>
        <boxGeometry args={[0.8, 0.35, 0.55]} />
        <meshStandardMaterial color="#c9a06e" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function TownCenterFallback() {
  return (
    <group>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1.05, 1.2, 0.6, 10]} />
        <meshStandardMaterial color="#d8d3c2" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 1.1, 8]} />
        <meshStandardMaterial color="#d0b48a" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function HouseFallback() {
  return (
    <group>
      <mesh position={[0, 0.74, 0]}>
        <boxGeometry args={[2.2, 1.48, 1.8]} />
        <meshStandardMaterial color="#f2d2a9" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.72, 0.86, 4]} />
        <meshStandardMaterial color="#d68774" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.44, 0.92]}>
        <boxGeometry args={[0.52, 0.88, 0.08]} />
        <meshStandardMaterial color="#8d7460" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function RoomInteriorFallback() {
  return (
    <group>
      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[9.5, 7.1, 0.08]} />
        <meshStandardMaterial color="#f3dfca" roughness={1} flatShading />
      </mesh>
      <mesh position={[-4.75, 1.6, 0]}>
        <boxGeometry args={[0.1, 3.2, 7.1]} />
        <meshStandardMaterial color="#e5cdb7" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.6, -3.55]}>
        <boxGeometry args={[9.5, 3.2, 0.1]} />
        <meshStandardMaterial color="#ead6bf" roughness={1} flatShading />
      </mesh>
      <mesh position={[2.15, 0.36, -1.45]}>
        <boxGeometry args={[2.4, 0.72, 1.22]} />
        <meshStandardMaterial color="#bfd5d1" roughness={1} flatShading />
      </mesh>
      <mesh position={[-2.55, 0.5, 1.25]}>
        <boxGeometry args={[1.2, 1, 1]} />
        <meshStandardMaterial color="#d7b58f" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function BarnFallback() {
  return (
    <group>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[2.1, 1.3, 1.7]} />
        <meshStandardMaterial color="#d89269" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[1.55, 0.8, 4]} />
        <meshStandardMaterial color="#c66955" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function AnimalFallback({ kind }: { kind: AnimalKind }) {
  const color = kind === "pig" ? "#e8a2a2" : kind === "chicken" ? "#f3d98a" : kind === "cow" ? "#f0ece3" : "#e9dfcf";

  return (
    <group>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.9, 0.48, 0.42]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      <mesh position={[0.48, 0.58, 0]}>
        <boxGeometry args={[0.32, 0.32, 0.32]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function VisibleAnimalModel({ kind }: { kind: "cow" | "sheep" | "llama" }) {
  if (kind === "sheep") {
    return (
      <group>
        <mesh position={[0, 0.56, 0]}>
          <dodecahedronGeometry args={[0.54, 0]} />
          <meshStandardMaterial color="#f2eadf" roughness={1} flatShading />
        </mesh>
        <mesh position={[0.48, 0.62, 0]}>
          <boxGeometry args={[0.34, 0.28, 0.3]} />
          <meshStandardMaterial color="#7b604f" roughness={1} flatShading />
        </mesh>
        <AnimalLegs color="#7b604f" />
      </group>
    );
  }

  if (kind === "llama") {
    return (
      <group>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.72, 0.5, 0.36]} />
          <meshStandardMaterial color="#d9c1a5" roughness={1} flatShading />
        </mesh>
        <mesh position={[0.42, 1.05, 0]}>
          <boxGeometry args={[0.22, 0.72, 0.24]} />
          <meshStandardMaterial color="#d9c1a5" roughness={1} flatShading />
        </mesh>
        <mesh position={[0.52, 1.48, 0]}>
          <boxGeometry args={[0.34, 0.28, 0.3]} />
          <meshStandardMaterial color="#e5d2bd" roughness={1} flatShading />
        </mesh>
        <AnimalLegs color="#a77f60" height={0.72} />
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[1.02, 0.52, 0.46]} />
        <meshStandardMaterial color="#f1ece1" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.56, 0.68, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshStandardMaterial color="#f1ece1" roughness={1} flatShading />
      </mesh>
      <mesh position={[-0.16, 0.64, -0.24]}>
        <boxGeometry args={[0.24, 0.26, 0.04]} />
        <meshStandardMaterial color="#3b332d" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.18, 0.64, 0.24]}>
        <boxGeometry args={[0.24, 0.26, 0.04]} />
        <meshStandardMaterial color="#3b332d" roughness={1} flatShading />
      </mesh>
      <AnimalLegs color="#5f5148" />
    </group>
  );
}

function AnimalLegs({ color, height = 0.46 }: { color: string; height?: number }) {
  const legY = height / 2;
  const legs = [
    [-0.32, legY, -0.16],
    [-0.32, legY, 0.16],
    [0.28, legY, -0.16],
    [0.28, legY, 0.16],
  ] as const;

  return (
    <>
      {legs.map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]}>
          <boxGeometry args={[0.12, height, 0.12]} />
          <meshStandardMaterial color={color} roughness={1} flatShading />
        </mesh>
      ))}
    </>
  );
}

function CampfireFallback() {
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

function NatureFallback() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.6, 8]} />
      <meshStandardMaterial color="#bfe6aa" roughness={1} flatShading />
    </mesh>
  );
}

function WindmillFallback() {
  return (
    <group>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.38, 0.52, 1.8, 6]} />
        <meshStandardMaterial color="#f0d4b7" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <coneGeometry args={[0.62, 0.65, 6]} />
        <meshStandardMaterial color="#a8d8db" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function WatermillFallback() {
  return (
    <group>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.1, 1.1, 0.9]} />
        <meshStandardMaterial color="#e6c7a5" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.7, 0.6, 0]}>
        <torusGeometry args={[0.45, 0.08, 6, 10]} />
        <meshStandardMaterial color="#b88b62" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function TreeFallback() {
  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.9, 6]} />
        <meshStandardMaterial color="#b8a08e" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <coneGeometry args={[0.74, 1.2, 7]} />
        <meshStandardMaterial color="#b7d7bf" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

Object.values(MODEL_PATHS).forEach((path) => useGLTF.preload(path));
