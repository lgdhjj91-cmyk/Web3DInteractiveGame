import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { memo, useRef } from "react";
import type { Group } from "three";
import { getHotspotsForScene, type Hotspot } from "../../data/hotspots";
import { recordQuestEvent } from "../../game/questStore";
import { useGameStore } from "../../store/gameStore";
import { useAdminLayoutStore } from "../../store/adminLayoutStore";
import { HOTSPOT_MARKER_VISUALS } from "./hotspotMarkerVisuals";
import { useEditorStore } from "../../editor/editorStore";

export function HotspotMarkers() {
  const activeScene = useGameStore((state) => state.activeScene);
  const townOverrides = useAdminLayoutStore((state) => state.content.overrides);
  const sceneObjects = useEditorStore((state) => state.objects);

  return (
    <>
      {getHotspotsForScene(activeScene, townOverrides, sceneObjects)
        .filter((hotspot) => hotspot.modal.variant !== "animal" && !hotspot.modalOnly)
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
  const markerVisual = isNear ? HOTSPOT_MARKER_VISUALS.near : HOTSPOT_MARKER_VISUALS.idle;
  const handleInteract = () => {
    if (hotspot.action?.type === "scene") {
      if (hotspot.action.targetScene === "room") {
        recordQuestEvent("ENTER_ROOM", 1, { id: hotspot.id, targetScene: hotspot.action.targetScene });
      }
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
          if (isNear) {
            handleInteract();
          }
        }}
      >
        <circleGeometry args={[hotspot.radius, 24]} />
        <meshBasicMaterial
          color={markerVisual.color}
          transparent
          opacity={markerVisual.opacity}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-4}
          polygonOffsetUnits={-4}
        />
      </mesh>
      <group ref={groupRef}>
        {isNear ? (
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
        ) : null}
      </group>
    </group>
  );
});
