import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { memo, useRef } from "react";
import type { Group } from "three";
import { getHotspotsForScene, type Hotspot } from "../../data/hotspots";
import { useGameStore } from "../../store/gameStore";

export function HotspotMarkers() {
  const activeScene = useGameStore((state) => state.activeScene);

  return (
    <>
      {getHotspotsForScene(activeScene)
        .filter((hotspot) => hotspot.modal.variant !== "animal")
        .map((hotspot) => (
          <HotspotMarker key={hotspot.id} hotspot={hotspot} />
        ))}
    </>
  );
}

const HotspotMarker = memo(function HotspotMarker({ hotspot }: { hotspot: Hotspot }) {
  const groupRef = useRef<Group>(null);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const openModal = useGameStore((state) => state.openModal);
  const setScene = useGameStore((state) => state.setScene);
  const isNear = nearHotspotId === hotspot.id;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = (hotspot.markerHeight ?? 1.9) + Math.sin(clock.elapsedTime * 1.8 + hotspot.position[0]) * 0.08;
  });

  const isAnimal = hotspot.modal.variant === "animal";
  const handleInteract = () => {
    if (hotspot.action?.type === "scene") {
      setScene(hotspot.action.targetScene, hotspot.action.spawnPosition);
      return;
    }

    openModal(hotspot.id);
  };

  return (
    <group position={hotspot.position}>
      <mesh
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          handleInteract();
        }}
      >
        <circleGeometry args={[hotspot.radius, 24]} />
        <meshBasicMaterial color={isNear ? "#fff4c8" : "#f4dccf"} transparent opacity={isNear ? 0.34 : 0.16} />
      </mesh>
      <group ref={groupRef}>
        <Html center distanceFactor={9} transform={false} occlude={false} zIndexRange={[4, 0]}>
          <button
            className={`floating-label${isAnimal ? " floating-label--animal" : ""}${isNear ? " floating-label--near" : ""}`}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              handleInteract();
            }}
          >
            {hotspot.label}
          </button>
        </Html>
      </group>
    </group>
  );
});
