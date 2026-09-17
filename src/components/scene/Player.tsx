import { resolveRoomCollisionSurfaces } from "../../data/roomCollisionLayout";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { getHotspotsForScene, isPositionWithinHotspot } from "../../data/hotspots";
import { getTownStickerLandmarkAreas, getTownVisitAreas, TOWN_MOVEMENT_BOUNDS, townPlayerSpawn, townLayoutItems } from "../../data/townLayout";
import { useEditorStore } from "../../editor/editorStore";
import { recordQuestEvent } from "../../game/questStore";
import { useGameStore } from "../../store/gameStore";
import { useAdminLayoutStore, applyAdminLayoutOverrides } from "../../store/adminLayoutStore";
import { getNextCharacterId } from "./characterSelection";
import { getCharacterAnimationState, type CharacterAnimationState } from "./characterAnimation";
import { createShinchanActionState, reduceShinchanAction, type ShinchanActionState } from "./shinchanActions";
import { createMovementState, getMoveTargetInput, isPlayerInputBlocked, updatePlayerMovement, type MovementBounds } from "./playerMovement";
import { CharacterModel } from "./models/CharacterModel";
import { CatPlayerModel } from "./models/CatPlayerModel";
import { ShinchanModel } from "./models/ShinchanModel";
import type { SceneId } from "../../game/sceneIds";
import { usePhotoModeStore } from "../../game/photoModeStore";
import { setRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { useStickerCollectionStore } from "../../game/stickerCollectionStore";
import { getRuntimeAnimalPosition } from "../../game/runtimeAnimalPositions";
import { getShopGameplaySurfaces, resolveGameplaySurfaces } from "../../game/gameplaySurfaces";

declare global {
  interface Window {
    __THREE_GAME_DIAGNOSTICS__?: {
      activeCharacterId: "cubone" | "cat" | "shinchan";
      activeScene: SceneId;
      playerPosition: [number, number, number];
      isGrounded: boolean;
      isMoving: boolean;
      isGreeting: boolean;
      isSitting: boolean;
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
  const activeVisitAreas = useRef(new Set<string>());
  const activeStickerLandmarks = useRef(new Set<string>());
  const lastJumpRequestId = useRef(useGameStore.getState().jumpRequestId);
  const lastSitRequestId = useRef(useGameStore.getState().sitRequestId);
  const lastSceneChangeId = useRef(useGameStore.getState().sceneChangeId);
  const lastAnimationStateRef = useRef<CharacterAnimationState>("idle");
  const activeCharacterId = useGameStore((state) => state.activeCharacterId);
  const activeScene = useGameStore((state) => state.activeScene);
  const sceneChangeId = useGameStore((state) => state.sceneChangeId);
  const sceneSpawnPosition = useGameStore((state) => state.sceneSpawnPosition);
  const setNearHotspotId = useGameStore((state) => state.setNearHotspotId);
  const moveTarget = useGameStore((state) => state.moveTarget);
  const setMoveTarget = useGameStore((state) => state.setMoveTarget);
  const jumpRequestId = useGameStore((state) => state.jumpRequestId);
  const sitRequestId = useGameStore((state) => state.sitRequestId);
  const townOverrides = useAdminLayoutStore((state) => state.content.overrides);
  const sceneObjects = useEditorStore((state) => state.objects);
  const [animationState, setAnimationState] = useState<CharacterAnimationState>("idle");
  const [shinchanAction, setShinchanAction] = useState<ShinchanActionState>(createShinchanActionState);
  const resolvedHotspots = useMemo(() => getHotspotsForScene(activeScene, townOverrides, sceneObjects), [activeScene, sceneObjects, townOverrides]);
  const townVisitAreas = useMemo(() => getTownVisitAreas(townOverrides), [activeScene, townOverrides]);
  const townStickerLandmarks = useMemo(() => getTownStickerLandmarkAreas(townOverrides), [activeScene, townOverrides]);
  const townItems = useMemo(
    () => applyAdminLayoutOverrides(townLayoutItems, townOverrides),
    [townOverrides]
  );

  const gameplaySurfaces = useMemo(() => {
    const placed = sceneObjects.filter(object => (object.scene ?? "town") === activeScene);
    if (activeScene === "room") return [...resolveRoomCollisionSurfaces(townOverrides), ...resolveGameplaySurfaces(placed)];
    const shopSurfaces = getShopGameplaySurfaces(activeScene, townOverrides);
    if (shopSurfaces.length > 0) return shopSurfaces;
    if (activeScene !== "town") return resolveGameplaySurfaces(placed);
    const combined = [
      ...placed,
      ...townItems.map((item) => ({
        id: item.id,
        assetId: item.assetId,
        position: item.position,
        rotation: [0, item.rotation[1], 0] as [number, number, number],
        scale: item.scale,
        metadata: item.metadata ?? {},
      })),
    ];
    return resolveGameplaySurfaces(combined);
  }, [activeScene, sceneObjects, townItems, townOverrides]);

  const dispatchAnimationState = (nextState: CharacterAnimationState) => {
    if (lastAnimationStateRef.current === nextState) return;
    lastAnimationStateRef.current = nextState;
    setAnimationState(nextState);
  };

  const dispatchShinchanAction = (event: Parameters<typeof reduceShinchanAction>[1]) => {
    setShinchanAction((current) => reduceShinchanAction(current, event));
  };

  const completeGreeting = useCallback(() => {
    setShinchanAction((current) => reduceShinchanAction(current, { type: "greeting-timeout" }));
  }, []);

  useEffect(() => {
    if (activeCharacterId !== "shinchan") {
      dispatchShinchanAction({ type: "interrupt", reason: "character-change" });
    }
  }, [activeCharacterId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        useEditorStore.getState().mode === "build" ||
        useAdminLayoutStore.getState().isDragEnabled ||
        isPlayerInputBlocked(useGameStore.getState().activeModalId)
      ) {
        pressedKeys.current.clear();
        jumpQueuedRef.current = false;
        return;
      }

      pressedKeys.current.add(event.code);

      if (/^Key[WASD]$/.test(event.code) && document.activeElement instanceof HTMLButtonElement) {
        document.activeElement.blur();
      }

      if (event.code === "Space" && !event.repeat) {
        jumpQueuedRef.current = true;
      }

      if (event.code === "KeyX" && !event.repeat) {
        dispatchShinchanAction({ type: "toggle-sit", characterId: useGameStore.getState().activeCharacterId });
      }

      if (event.code === "KeyC" && !event.repeat) {
        const { activeCharacterId: currentCharacterId, setActiveCharacterId } = useGameStore.getState();
        setActiveCharacterId(getNextCharacterId(currentCharacterId));
      }

      if (event.code === "KeyE" && !event.repeat) {
        const { activeScene, nearHotspotId, openModal, setScene } = useGameStore.getState();
        const townOverrides = useAdminLayoutStore.getState().content.overrides;
        const hotspot = getHotspotsForScene(activeScene, townOverrides, useEditorStore.getState().objects).find((item) => item.id === nearHotspotId);
        if (!hotspot) {
          return;
        }

        if (hotspot.action?.type === "scene") {
          if (hotspot.action.targetScene === "room") {
            recordQuestEvent("ENTER_ROOM", 1, { id: hotspot.id, targetScene: hotspot.action.targetScene });
          }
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
      setRuntimePlayerPosition(group.position.x, group.position.y, group.position.z);
      movementStateRef.current = createMovementState();
      pressedKeys.current.clear();
      jumpQueuedRef.current = false;
      lastNearHotspot.current = null;
      activeVisitAreas.current.clear();
      setNearHotspotId(null);
      dispatchAnimationState("idle");
      dispatchShinchanAction({ type: "interrupt", reason: "scene-change" });
    }

    if (
      useEditorStore.getState().mode === "build" ||
      useAdminLayoutStore.getState().isDragEnabled ||
      usePhotoModeStore.getState().isActive ||
      isPlayerInputBlocked(useGameStore.getState().activeModalId)
    ) {
      pressedKeys.current.clear();
      jumpQueuedRef.current = false;
      dispatchAnimationState("idle");
      dispatchShinchanAction({ type: "interrupt", reason: "blocked" });
      window.__THREE_GAME_DIAGNOSTICS__ = {
        activeCharacterId,
        activeScene,
        playerPosition: [group.position.x, group.position.y, group.position.z],
        isGrounded: movementStateRef.current.isGrounded,
        isMoving: false,
        isGreeting: false,
        isSitting: false,
      };
      return;
    }

    const keys = pressedKeys.current;
    let x = 0;
    let z = 0;

    if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) z -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) z += 1;
    const isSprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const hasManualMovement = x !== 0 || z !== 0;
    let movementYaw = cameraYawRef.current;

    if (hasManualMovement) {
      if (moveTarget) setMoveTarget(null);
    } else if (moveTarget) {
      const targetInput = getMoveTargetInput(group.position, moveTarget);
      if (targetInput) {
        ({ x, z } = targetInput);
        movementYaw = 0;
      } else {
        setMoveTarget(null);
      }
    }

    const hasTouchJump = jumpRequestId !== lastJumpRequestId.current;
    if (hasTouchJump) {
      lastJumpRequestId.current = jumpRequestId;
    }

    const hasTouchSit = sitRequestId !== lastSitRequestId.current;
    if (hasTouchSit) {
      lastSitRequestId.current = sitRequestId;
      dispatchShinchanAction({ type: "toggle-sit", characterId: activeCharacterId });
    }

    const wantsMovement = x !== 0 || z !== 0;
    const wantsJump = jumpQueuedRef.current || hasTouchJump;
    const interruptsAction = wantsMovement || isSprinting || wantsJump;
    if (interruptsAction && (shinchanAction.isGreeting || shinchanAction.isSitting)) {
      dispatchShinchanAction({ type: "interrupt", reason: wantsJump ? "jump" : "movement" });
    }
    const holdSittingPose = shinchanAction.isSitting && !interruptsAction;

    const movement = updatePlayerMovement({
      delta: Math.min(delta, 0.05),
      yaw: movementYaw,
      input: {
        x: holdSittingPose ? 0 : x,
        z: holdSittingPose ? 0 : z,
        sprint: holdSittingPose ? false : isSprinting,
        jump: holdSittingPose ? false : wantsJump,
      },
      position: group.position,
      rotationY: group.rotation.y,
      state: movementStateRef.current,
      bounds: MOVEMENT_BOUNDS_BY_SCENE[activeScene],
      surfaces: gameplaySurfaces,
    });
    jumpQueuedRef.current = false;
    movementStateRef.current = movement.state;
    if (
      moveTarget &&
      !hasManualMovement &&
      movement.isMoving &&
      Math.hypot(movement.position.x - group.position.x, movement.position.z - group.position.z) < 0.001
    ) {
      setMoveTarget(null);
    }
    group.position.set(movement.position.x, movement.position.y, movement.position.z);
    group.rotation.y = movement.rotationY;
    const nextAnimationState = getCharacterAnimationState({
      isGrounded: movement.isGrounded,
      isMoving: movement.isMoving,
      isSprinting,
    });
    dispatchAnimationState(nextAnimationState);
    window.__THREE_GAME_DIAGNOSTICS__ = {
      activeCharacterId,
      activeScene,
      playerPosition: [group.position.x, group.position.y, group.position.z],
      isGrounded: movement.isGrounded,
      isMoving: movement.isMoving,
      isGreeting: activeCharacterId === "shinchan" && shinchanAction.isGreeting,
      isSitting: activeCharacterId === "shinchan" && shinchanAction.isSitting,
    };

    const visual = visualRef.current;
    if (visual) {
      const targetBob = movement.isMoving && movement.isGrounded ? Math.sin(state.clock.elapsedTime * 11) * 0.035 : 0;
      visual.position.y = MathUtils.damp(visual.position.y, targetBob, 16, delta);
      visual.rotation.z = MathUtils.damp(visual.rotation.z, 0, 14, delta);
    }

    setRuntimePlayerPosition(group.position.x, group.position.y, group.position.z);
    recordLocationVisits(activeScene, group.position.x, group.position.z, activeVisitAreas.current, townVisitAreas);
    recordStickerLandmarkVisits(activeScene, group.position.x, group.position.z, activeStickerLandmarks.current, townStickerLandmarks);

    let closestId: string | null = null;
    let closestDistance = Infinity;
    for (const hotspot of resolvedHotspots) {
      const hotspotPosition = getRuntimeAnimalPosition(hotspot.id) ?? hotspot.position;
      const distance = Math.hypot(hotspotPosition[0] - group.position.x, hotspotPosition[2] - group.position.z);
      const resolvedPositionHotspot = hotspotPosition === hotspot.position ? hotspot : { ...hotspot, position: hotspotPosition };
      if (isPositionWithinHotspot(resolvedPositionHotspot, [group.position.x, group.position.y, group.position.z]) && distance < closestDistance) {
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
    <group ref={mergeRefs(localRef, ref)} position={townPlayerSpawn} userData={{ ignoreStickerPlacement: true }}>
      <group ref={visualRef} scale={0.86}>
        <ActiveCharacterModel
          characterId={activeCharacterId}
          animationState={animationState}
          isGreeting={shinchanAction.isGreeting}
          isSitting={shinchanAction.isSitting}
          onGreetingComplete={completeGreeting}
        />
      </group>
    </group>
  );
});

export const MOVEMENT_BOUNDS_BY_SCENE: Record<SceneId, MovementBounds> = {
  town: TOWN_MOVEMENT_BOUNDS,
  room: { minX: -3.4, maxX: 3.5, minZ: -2.15, maxZ: 4.1 },
  tentRoom: { minX: -3.2, maxX: 3.2, minZ: -6.7, maxZ: 6.7 },
  campArea: { minX: -6.2, maxX: 6.2, minZ: -5.8, maxZ: 5.35 },
  coffeeShop: { minX: -3.25, maxX: 3.25, minZ: -3.1, maxZ: 3.35 },
  flowerShop: { minX: -3.35, maxX: 3.35, minZ: -3.1, maxZ: 3.35 },
  musicShop: { minX: -3.35, maxX: 3.35, minZ: -3.1, maxZ: 3.35 },
};

function recordLocationVisits(
  activeScene: SceneId,
  x: number,
  z: number,
  activeVisitAreas: Set<string>,
  townVisitAreas: ReturnType<typeof getTownVisitAreas>
) {
  if (activeScene !== "town") {
    activeVisitAreas.clear();
    return;
  }
  for (const area of townVisitAreas) {
    if (area.scene !== activeScene) {
      activeVisitAreas.delete(area.id);
      continue;
    }

    const isInside = Math.hypot(area.x - x, area.z - z) <= area.radius;
    if (isInside && !activeVisitAreas.has(area.id)) {
      activeVisitAreas.add(area.id);
      recordQuestEvent("VISIT_LOCATION", 1, { id: area.id });
    } else if (!isInside) {
      activeVisitAreas.delete(area.id);
    }
  }
}

function recordStickerLandmarkVisits(
  activeScene: SceneId,
  x: number,
  z: number,
  activeLandmarks: Set<string>,
  landmarks: ReturnType<typeof getTownStickerLandmarkAreas>
) {
  if (activeScene !== "town") {
    activeLandmarks.clear();
    return;
  }

  for (const landmark of landmarks) {
    const isInside = Math.hypot(landmark.position[0] - x, landmark.position[2] - z) <= landmark.radius;
    if (isInside && !activeLandmarks.has(landmark.id)) {
      activeLandmarks.add(landmark.id);
      useStickerCollectionStore.getState().collectForEvent({ type: "DISCOVER_LANDMARK", id: landmark.eventId });
    } else if (!isInside) {
      activeLandmarks.delete(landmark.id);
    }
  }
}

function ActiveCharacterModel({
  characterId,
  animationState,
  isGreeting,
  isSitting,
  onGreetingComplete,
}: {
  characterId: "cubone" | "cat" | "shinchan";
  animationState: CharacterAnimationState;
  isGreeting: boolean;
  isSitting: boolean;
  onGreetingComplete: () => void;
}) {
  if (characterId === "shinchan") {
    return (
      <ShinchanModel
        animationState={animationState}
        isGreeting={isGreeting}
        isSitting={isSitting}
        onGreetingComplete={onGreetingComplete}
      />
    );
  }

  if (characterId === "cat") {
    return <CatPlayerModel animationState={animationState} />;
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

