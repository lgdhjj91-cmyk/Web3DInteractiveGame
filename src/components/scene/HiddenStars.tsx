import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { getHiddenStarSpawns, HIDDEN_STAR_PICKUP_RADIUS, type HiddenStarSpawn } from "../../data/hiddenStars";
import { useQuestStore } from "../../game/questStore";
import { useGameStore } from "../../store/gameStore";
import { TownAssetModel } from "./models/WorldModels";

export function HiddenStars() {
  const activeScene = useGameStore((state) => state.activeScene);
  const collectedHiddenStarIds = useQuestStore((state) => state.collectedHiddenStarIds);

  if (activeScene !== "town") {
    return null;
  }

  return (
    <>
      {getHiddenStarSpawns()
        .filter((star) => !collectedHiddenStarIds.includes(star.id))
        .map((star) => (
          <HiddenStar key={star.id} star={star} />
        ))}
    </>
  );
}

function HiddenStar({ star }: { star: HiddenStarSpawn }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    group.rotation.y = star.rotationY + clock.elapsedTime * 1.7;
    group.position.y = star.position[1] + Math.sin(clock.elapsedTime * 2.4 + star.position[0]) * 0.16;

    const playerPosition = useGameStore.getState().playerPosition;
    const distance = Math.hypot(playerPosition[0] - star.position[0], playerPosition[2] - star.position[2]);
    if (distance <= HIDDEN_STAR_PICKUP_RADIUS) {
      useQuestStore.getState().collectHiddenStar(star.id);
    }
  });

  return (
    <group ref={groupRef} position={star.position}>
      <pointLight color="#ffe58f" intensity={0.55} distance={4} />
      <TownAssetModel assetId="hidden-star" scale={star.scale} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <ringGeometry args={[0.58, 0.74, 20]} />
        <meshBasicMaterial color="#fff0a8" transparent opacity={0.78} />
      </mesh>
      <Html center distanceFactor={9} transform={false} occlude={false} zIndexRange={[5, 0]}>
        <span className="star-pickup-label">Star</span>
      </Html>
    </group>
  );
}
