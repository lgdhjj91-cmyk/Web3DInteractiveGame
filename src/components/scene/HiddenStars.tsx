import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group } from "three";
import { getHiddenStarSpawns, HIDDEN_STAR_PICKUP_RADIUS, type HiddenStarSpawn } from "../../data/hiddenStars";
import { useQuestStore } from "../../game/questStore";
import { useGameStore } from "../../store/gameStore";
import { TownAssetModel } from "./models/WorldModels";
import { hiddenStarStickerMap } from "../../data/stickerDefinitions";
import { useStickerCollectionStore } from "../../game/stickerCollectionStore";
import { playSound } from "../../audio/soundManager";
import { InteractiveObjectWrapper } from "../../world/InteractiveObjectWrapper";
import { getRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { shouldShowWorldLabel } from "./worldLabelVisibility";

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
  const isNearRef = useRef(false);
  const [isNear, setIsNear] = useState(false);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    group.rotation.y = star.rotationY + clock.elapsedTime * 1.7;
    group.position.y = star.position[1] + Math.sin(clock.elapsedTime * 2.4 + star.position[0]) * 0.16;

    const playerPosition = getRuntimePlayerPosition();
    const distance = Math.hypot(playerPosition[0] - star.position[0], playerPosition[2] - star.position[2]);
    const nextIsNear = shouldShowWorldLabel(distance, 4);
    if (nextIsNear !== isNearRef.current) {
      isNearRef.current = nextIsNear;
      setIsNear(nextIsNear);
    }

    if (distance <= HIDDEN_STAR_PICKUP_RADIUS) {
      const collected = useQuestStore.getState().collectHiddenStar(star.id);
      if (collected) {
        const stickerId = hiddenStarStickerMap[star.id];
        if (stickerId) useStickerCollectionStore.getState().collectSticker(stickerId);
        playSound("collect");
      }
    }
  });

  return (
    <group ref={groupRef} position={star.position}>
      <InteractiveObjectWrapper>
        <TownAssetModel assetId="hidden-star" scale={star.scale} />
      </InteractiveObjectWrapper>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <ringGeometry args={[0.58, 0.74, 20]} />
        <meshBasicMaterial color="#fff0a8" transparent opacity={0.78} />
      </mesh>
      {isNear ? (
        <Html center distanceFactor={9} transform={false} occlude={false} zIndexRange={[5, 0]}>
          <span className="star-pickup-label">Star</span>
        </Html>
      ) : null}
    </group>
  );
}
