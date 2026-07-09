import { forwardRef, useEffect, useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { getHotspotsForScene } from "../../data/hotspots";
import { useEditorStore } from "../../editor/editorStore";
import { useGameStore } from "../../store/gameStore";
import { getNextCharacterId } from "./characterSelection";
import { createMovementState, updatePlayerMovement, type MovementBounds } from "./playerMovement";
import { CharacterModel } from "./models/CharacterModel";
import { CatPlayerModel } from "./models/CatPlayerModel";
import { ShinchanModel } from "./models/ShinchanModel";

declare global {
  interface Window {
    __THREE_GAME_DIAGNOSTICS__?: {
      activeCharacterId: "cubone" | "cat" | "shinchan";
      activeScene: "town" | "room";
      playerPosition: [number, number, number];
      isGrounded: boolean;
      isMoving: boolean;
    };
  }
}

export const Player = forwardRef<Group>(function Player(_, ref) {
  const localRef = useRef<Group>(null);
  const visualRef = useRef<Group>(null);
  const pressedKeys = useRef(new Set<string>());
  const jumpQueuedRef = useRef(false);
  const cameraYawRef = useRef(useGameStore.getState().cameraYaw);
  const movementStateRef = useRef(createMovementState());
  const lastNearHotspot = useRef<string | null>(null);
  const lastJumpRequestId = useRef(useGameStore.getState().jumpRequestId);
  const lastSceneChangeId = useRef(useGameStore.getState().sceneChangeId);
  const activeCharacterId = useGameStore((state) => state.activeCharacterId);
  const activeScene = useGameStore((state) => state.activeScene);
  const sceneChangeId = useGameStore((state) => state.sceneChangeId);
  const sceneSpawnPosition = useGameStore((state) => state.sceneSpawnPosition);
  const setPlayerPosition = useGameStore((state) => state.setPlayerPosition);
  const setNearHotspotId = useGameStore((state) => state.setNearHotspotId);
  const touchInput = useGameStore((state) => state.touchInput);
  const jumpRequestId = useGameStore((state) => state.jumpRequestId);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (useEditorStore.getState().mode === "build") {
        pressedKeys.current.clear();
        return;
      }

      pressedKeys.current.add(event.code);

      if (event.code === "Space" && !event.repeat) {
        jumpQueuedRef.current = true;
      }

      if (event.code === "KeyC" && !event.repeat) {
        const { activeCharacterId: currentCharacterId, setActiveCharacterId } = useGameStore.getState();
        setActiveCharacterId(getNextCharacterId(currentCharacterId));
      }

      if (event.code === "KeyE" && !event.repeat) {
        const { activeScene, nearHotspotId, openModal, setScene } = useGameStore.getState();
        const hotspot = getHotspotsForScene(activeScene).find((item) => item.id === nearHotspotId);
        if (!hotspot) {
          return;
        }

        if (hotspot.action?.type === "scene") {
          setScene(hotspot.action.targetScene, hotspot.action.spawnPosition);
          return;
        }

        openModal(hotspot.id);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      pressedKeys.current.delete(event.code);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    const unsubscribeCameraYaw = useGameStore.subscribe((state) => {
      cameraYawRef.current = state.cameraYaw;
    });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      unsubscribeCameraYaw();
    };
  }, []);

  useFrame((state, delta) => {
    const group = localRef.current;
    if (!group) {
      return;
    }

    if (lastSceneChangeId.current !== sceneChangeId) {
      lastSceneChangeId.current = sceneChangeId;
      group.position.set(sceneSpawnPosition[0], sceneSpawnPosition[1], sceneSpawnPosition[2]);
      movementStateRef.current = createMovementState();
      pressedKeys.current.clear();
      jumpQueuedRef.current = false;
      lastNearHotspot.current = null;
      setNearHotspotId(null);
    }

    if (useEditorStore.getState().mode === "build") {
      pressedKeys.current.clear();
      jumpQueuedRef.current = false;
      window.__THREE_GAME_DIAGNOSTICS__ = {
        activeCharacterId,
        activeScene,
        playerPosition: [group.position.x, group.position.y, group.position.z],
        isGrounded: movementStateRef.current.isGrounded,
        isMoving: false,
      };
      return;
    }

    const keys = pressedKeys.current;
    let x = touchInput.x;
    let z = touchInput.z;

    if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) z -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) z += 1;

    const hasTouchJump = jumpRequestId !== lastJumpRequestId.current;
    if (hasTouchJump) {
      lastJumpRequestId.current = jumpRequestId;
    }

    const movement = updatePlayerMovement({
      delta: Math.min(delta, 0.05),
      yaw: cameraYawRef.current,
      input: {
        x,
        z,
        sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
        jump: jumpQueuedRef.current || hasTouchJump,
      },
      position: group.position,
      rotationY: group.rotation.y,
      state: movementStateRef.current,
      bounds: MOVEMENT_BOUNDS_BY_SCENE[activeScene],
    });
    jumpQueuedRef.current = false;
    movementStateRef.current = movement.state;
    group.position.set(movement.position.x, movement.position.y, movement.position.z);
    group.rotation.y = movement.rotationY;
    window.__THREE_GAME_DIAGNOSTICS__ = {
      activeCharacterId,
      activeScene,
      playerPosition: [group.position.x, group.position.y, group.position.z],
      isGrounded: movement.isGrounded,
      isMoving: movement.isMoving,
    };

    const visual = visualRef.current;
    if (visual) {
      const targetBob = movement.isMoving && movement.isGrounded ? Math.sin(state.clock.elapsedTime * 11) * 0.035 : 0;
      const targetWave = activeCharacterId === "shinchan" && movement.isMoving ? Math.sin(state.clock.elapsedTime * 9) * 0.1 : 0;
      visual.position.y = MathUtils.damp(visual.position.y, targetBob, 16, delta);
      visual.rotation.z = MathUtils.damp(visual.rotation.z, targetWave, 14, delta);
    }

    setPlayerPosition([group.position.x, group.position.y, group.position.z]);

    let closestId: string | null = null;
    let closestDistance = Infinity;
    for (const hotspot of getHotspotsForScene(activeScene)) {
      const dx = hotspot.position[0] - group.position.x;
      const dz = hotspot.position[2] - group.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance <= hotspot.radius && distance < closestDistance) {
        closestId = hotspot.id;
        closestDistance = distance;
      }
    }

    if (closestId !== lastNearHotspot.current) {
      lastNearHotspot.current = closestId;
      setNearHotspotId(closestId);
    }
  });

  return (
    <group ref={mergeRefs(localRef, ref)} position={[0, 0, 3.6]}>
      <group ref={visualRef}>
        <ActiveCharacterModel characterId={activeCharacterId} />
      </group>
    </group>
  );
});

const MOVEMENT_BOUNDS_BY_SCENE: Record<"town" | "room", MovementBounds> = {
  town: { minX: -24, maxX: 30, minZ: -18, maxZ: 25 },
  room: { minX: -3.4, maxX: 3.5, minZ: -2.15, maxZ: 4.1 },
};

function ActiveCharacterModel({ characterId }: { characterId: "cubone" | "cat" | "shinchan" }) {
  if (characterId === "shinchan") {
    return <ShinchanModel />;
  }

  if (characterId === "cat") {
    return <CatPlayerModel />;
  }

  return <CharacterModel />;
}

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (value: T) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        ref(value);
      } else {
        ref.current = value;
      }
    }
  };
}
