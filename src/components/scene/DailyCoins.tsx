import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { getDailyCoinSpawns, type DailyCoinSpawn } from "../../data/dailyCoins";
import { getTodayDateKey, useQuestStore } from "../../game/questStore";
import { useGameStore } from "../../store/gameStore";
import { playSound } from "../../audio/soundManager";
import { getRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { TownAssetModel } from "./models/WorldModels";
import { useStickerCollectionStore } from "../../game/stickerCollectionStore";

export function DailyCoins() {
  const activeScene = useGameStore((state) => state.activeScene);
  const dailyCoinDate = useQuestStore((state) => state.dailyCoinDate);
  const collectedDailyCoinIds = useQuestStore((state) => state.collectedDailyCoinIds);
  const dateKey = dailyCoinDate || getTodayDateKey();
  const spawns = useMemo(() => getDailyCoinSpawns(dateKey), [dateKey]);

  if (activeScene !== "town") {
    return null;
  }

  return (
    <>
      {spawns
        .filter((spawn) => !collectedDailyCoinIds.includes(spawn.id))
        .map((spawn) => (
          <DailyCoin key={spawn.id} spawn={spawn} />
        ))}
    </>
  );
}

function DailyCoin({ spawn }: { spawn: DailyCoinSpawn }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    group.rotation.y = clock.elapsedTime * 2.2;
    group.position.y = spawn.position[1] + Math.sin(clock.elapsedTime * 2.6 + spawn.position[0]) * 0.12;

    const playerPosition = getRuntimePlayerPosition();
    const horizontalDistance = Math.hypot(playerPosition[0] - spawn.position[0], playerPosition[2] - spawn.position[2]);
    if (horizontalDistance <= 0.75 && playerPosition[1] >= 0.35) {
      if (useQuestStore.getState().collectDailyCoin(spawn.id)) {
        playSound("coin");
        if (useQuestStore.getState().collectedDailyCoinIds.length >= 5) {
          useStickerCollectionStore.getState().collectForEvent({ type: "COLLECT_DAILY_COIN_SET", id: "all-five" });
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={spawn.position}>
      <TownAssetModel assetId="coin" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <ringGeometry args={[0.48, 0.68, 24]} />
        <meshBasicMaterial color="#ffe98a" transparent opacity={0.88} />
      </mesh>
      <mesh scale={0.72}><sphereGeometry args={[0.55, 16, 12]} /><meshBasicMaterial color="#ffd85b" transparent opacity={0.12} depthWrite={false} /></mesh>
    </group>
  );
}
