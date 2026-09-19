import { getRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { memo, useRef, useState } from "react";
import type { Group } from "three";
import { getHotspotsForScene, isPositionWithinHotspot, type Hotspot } from "../../data/hotspots";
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
  const isRoomItem = hotspot.scene === "room" && !hotspot.action;
  const [isInReach, setInReach] = useState(false);
  const canInteract = isRoomItem ? isInReach : isNear;

  useFrame(({ clock }) => {
    const reachable = isRoomItem && isPositionWithinHotspot(hotspot, getRuntimePlayerPosition());
    if (reachable !== isInReach) setInReach(reachable);
    if (!groupRef.current) return;
    groupRef.current.position.y = (hotspot.markerHeight ?? 1.9) + Math.sin(clock.elapsedTime * 1.8 + hotspot.position[0]) * 0.08;
  });

  const isAnimal = hotspot.modal.variant === "animal";
  const markerVisual = isNear ? HOTSPOT_MARKER_VISUALS.near : HOTSPOT_MARKER_VISUALS.idle;
  const handleInteract = () => {
    if (isRoomItem && !isPositionWithinHotspot(hotspot, getRuntimePlayerPosition())) return;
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
      {!hotspot.hideCircle ? (
        <mesh
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(event) => {
            event.stopPropagation();
            if (canInteract) {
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
      ) : (
        <mesh
          position={[0, 1.1, 0]}
          onClick={(event) => {
            event.stopPropagation();
            if (canInteract) {
              handleInteract();
            }
          }}
        >
          <boxGeometry args={[2, 2.2, 0.8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <group ref={groupRef}>
        {canInteract ? (
          <Html center distanceFactor={9} transform={false} occlude={false} zIndexRange={[4, 0]}>
            <button
              className={`floating-label${isAnimal ? " floating-label--animal" : ""}${isNear ? " floating-label--near" : ""}`}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleInteract();
              }}
            >
              {isRoomItem ? hotspot.modal.title : hotspot.label}
            </button>
          </Html>
        ) : null}
      </group>
    </group>
  );
});
