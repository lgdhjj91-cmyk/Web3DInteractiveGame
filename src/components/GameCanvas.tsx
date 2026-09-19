import { WelcomeCorner } from './scene/WelcomeCorner';
import { FinaleStarItem } from './scene/FinaleStarItem';
import { RoomKeepsakeStand } from './scene/RoomKeepsakeStand';
import { QuestDirectionArrow } from '../ui/QuestDirections';
import { canBuildInScene, isObjectInScene } from "../editor/buildScenes";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { StartupWarmup } from "../ui/StartupLoading";
import { Suspense, useEffect, useRef } from "react";
import { MathUtils, Plane, Raycaster, Vector2, Vector3, type Group } from "three";
import { useEditorStore } from "../editor/editorStore";
import { BuildDragSurface } from "../world/BuildDragSurface";
import { SceneItem } from "../world/SceneItem";
import { FollowCamera } from "./scene/FollowCamera";
import { DailyCoins } from "./scene/DailyCoins";
import { HiddenStars } from "./scene/HiddenStars";
import { HotspotMarkers } from "./scene/HotspotMarkers";
import { MOVEMENT_BOUNDS_BY_SCENE, Player } from "./scene/Player";
import { PlazaWorld } from "./scene/PlazaWorld";
import { RoomWorld } from "./scene/RoomWorld";
import { TentRoomScene } from "../scenes/TentRoomScene";
import { CampAreaScene } from "../scenes/CampAreaScene";
import { WorldFeatureObjects } from "../world/WorldFeatureObjects";
import { useGameStore } from "../store/gameStore";
import { useAdminLayoutStore } from "../store/adminLayoutStore";
import { ENVIRONMENT_PALETTES, useEnvironmentStore } from "../store/environmentStore";
import { registerGameFrameRenderer } from "../utils/gameFrameCapture";
import { StickerPlacementController } from "./scene/StickerPlacementController";
import { PlacedStickerLayer } from "./scene/PlacedStickerLayer";
import { ShopInteriorScene } from "../scenes/ShopInteriorScene";

declare global {
  interface Window {
    __THREE_EDITOR_DIAGNOSTICS__?: {
      mode: "walk" | "build";
      transformMode: "translate" | "rotate" | "scale";
      objectCount: number;
      selectedObjectId: string | null;
    };
  }
}

export function GameCanvas({ onReady }: { onReady: () => void }) {
  const playerRef = useRef<Group>(null);
  const editorMode = useEditorStore((state) => state.mode);
  const transformMode = useEditorStore((state) => state.transformMode);
  const objectCount = useEditorStore((state) => state.objects.length);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const isAdminDragEnabled = useAdminLayoutStore((state) => state.isDragEnabled);
  const activeScene = useGameStore((state) => state.activeScene);
  const isTown = activeScene === "town";
  const isRoom = activeScene === "room";
  const environmentMode = useEnvironmentStore((state) => state.mode);
  const palette = ENVIRONMENT_PALETTES[environmentMode];

  useEffect(() => {
    window.__THREE_EDITOR_DIAGNOSTICS__ = {
      mode: editorMode,
      transformMode,
      objectCount,
      selectedObjectId,
    };
  }, [editorMode, objectCount, selectedObjectId, transformMode]);

  return (
    <Canvas
      className="game-canvas"
      camera={{ position: [0, 7.8, 12.2], fov: 45, near: 0.5, far: 100 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => {
        const editor = useEditorStore.getState();
        if (editor.mode === "build" && !editor.selectedObjectId) {
          editor.selectObject(null);
        }
      }}
    >
      <CaptureFrameBridge />
      <color attach="background" args={[isTown ? palette.background : activeScene === "campArea" ? "#d8e8c7" : environmentMode === "day" ? "#fff5e7" : palette.background]} />
      <fog attach="fog" args={[isTown ? palette.fog : activeScene === "campArea" ? "#d8e8c7" : environmentMode === "day" ? "#fff5e7" : palette.fog, isTown ? 46 : 18, isTown ? 96 : 42]} />
      <ambientLight intensity={isTown ? palette.ambient : environmentMode === "day" ? 1.38 : palette.ambient} />
      <hemisphereLight args={[palette.sky, isTown ? palette.ground : "#e7cdb4", isTown ? palette.ambient + 0.06 : 1.15]} />
      <directionalLight position={[7, 10, 6]} intensity={isTown ? palette.directional : 0.75} />
      {!isTown ? <pointLight position={[-2.6, 4.8, 2.6]} intensity={1.25} color="#ffe3b8" /> : null}
      <Suspense fallback={null}>
        {isTown ? <PlazaWorld /> : null}
        {isRoom ? <RoomWorld /> : null}
        {activeScene === "tentRoom" ? <TentRoomScene /> : null}
        {activeScene === "campArea" ? <CampAreaScene /> : null}
        {activeScene === "coffeeShop" ? <ShopInteriorScene shop="coffee" /> : null}
        {activeScene === "flowerShop" ? <ShopInteriorScene shop="flower" /> : null}
        {activeScene === "musicShop" ? <ShopInteriorScene shop="music" /> : null}
        {canBuildInScene(activeScene) ? <EditableSceneItems /> : null}
        {isTown ? <WorldFeatureObjects /> : null}
        {isTown ? <DailyCoins /> : null}
        {isTown ? <HiddenStars /> : null}
        {canBuildInScene(activeScene) ? <BuildDragSurface key={activeScene} /> : null}
        <Suspense fallback={null}>
          <PlacedStickerLayer />
        </Suspense>
        <StickerPlacementController />
        {editorMode === "walk" && !isAdminDragEnabled ? <TapMoveController /> : null}
        {editorMode === "walk" && !isAdminDragEnabled ? <HotspotMarkers /> : null}
        <Player ref={playerRef} />
        <QuestDirectionArrow />
        <WelcomeCorner />
        <FinaleStarItem />
        <RoomKeepsakeStand />
        <FollowCamera targetRef={playerRef} />
        <StartupWarmup onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

const tapGroundPlane = new Plane(new Vector3(0, 1, 0), 0);
const tapGroundPoint = new Vector3();
const tapPointer = new Vector2();
const tapRaycaster = new Raycaster();

function TapMoveController() {
  const { camera, gl } = useThree();
  const activeScene = useGameStore((state) => state.activeScene);
  const setMoveTarget = useGameStore((state) => state.setMoveTarget);
  const touchRef = useRef<{ pointerId: number; x: number; y: number; startX: number; startY: number; startedAt: number; moved: boolean; multiTouch: boolean } | null>(null);
  const touchPointersRef = useRef(new Set<number>());
  const mouseRef = useRef<{ pointerId: number; startX: number; startY: number; moved: boolean } | null>(null);

  const moveToScreenPoint = (clientX: number, clientY: number) => {
    const rect = gl.domElement.getBoundingClientRect();
    tapPointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    tapRaycaster.setFromCamera(tapPointer, camera);
    if (!tapRaycaster.ray.intersectPlane(tapGroundPlane, tapGroundPoint)) return;
    const bounds = MOVEMENT_BOUNDS_BY_SCENE[activeScene];
    setMoveTarget({
      x: MathUtils.clamp(tapGroundPoint.x, bounds.minX, bounds.maxX),
      z: MathUtils.clamp(tapGroundPoint.z, bounds.minZ, bounds.maxZ),
    });
  };

  useFrame(() => {
    const touch = touchRef.current;
    if (touch && !touch.multiTouch) moveToScreenPoint(touch.x, touch.y);
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        if (event.button === 0 && window.matchMedia("(max-width: 760px)").matches) {
          mouseRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
        }
        return;
      }
      if (event.pointerType !== "touch") return;
      touchPointersRef.current.add(event.pointerId);
      if (touchPointersRef.current.size > 1) {
        if (touchRef.current) touchRef.current.multiTouch = true;
        setMoveTarget(null);
        return;
      }
      touchRef.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        startX: event.clientX,
        startY: event.clientY,
        startedAt: performance.now(),
        moved: false,
        multiTouch: false,
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      const mouse = mouseRef.current;
      if (mouse && event.pointerId === mouse.pointerId) {
        mouse.moved ||= Math.hypot(event.clientX - mouse.startX, event.clientY - mouse.startY) > 8;
        return;
      }
      const touch = touchRef.current;
      if (!touch || event.pointerId !== touch.pointerId) return;
      touch.x = event.clientX;
      touch.y = event.clientY;
      touch.moved ||= Math.hypot(touch.x - touch.startX, touch.y - touch.startY) > 8;
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        const mouse = mouseRef.current;
        mouseRef.current = null;
        if (event.type === "pointerup" && event.button === 0 && !mouse?.moved && window.matchMedia("(max-width: 760px)").matches) {
          moveToScreenPoint(event.clientX, event.clientY);
        }
        return;
      }
      if (event.pointerType !== "touch") return;
      const touch = touchRef.current;
      touchPointersRef.current.delete(event.pointerId);
      if (!touch || event.pointerId !== touch.pointerId) return;
      const isTap = event.type === "pointerup" && !touch.multiTouch && !touch.moved && performance.now() - touch.startedAt < 250;
      if (isTap) moveToScreenPoint(event.clientX, event.clientY);
      else setMoveTarget(null);
      touchRef.current = null;
    };

    canvas.addEventListener("pointerdown", handlePointerDown, true);
    canvas.addEventListener("pointermove", handlePointerMove, true);
    canvas.addEventListener("pointerup", handlePointerEnd, true);
    canvas.addEventListener("pointercancel", handlePointerEnd, true);
    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown, true);
      canvas.removeEventListener("pointermove", handlePointerMove, true);
      canvas.removeEventListener("pointerup", handlePointerEnd, true);
      canvas.removeEventListener("pointercancel", handlePointerEnd, true);
    };
  }, [activeScene, camera, gl, setMoveTarget]);

  return null;
}

function CaptureFrameBridge() {
  const { gl, scene, camera } = useThree();

  useEffect(
    () => registerGameFrameRenderer(() => gl.render(scene, camera)),
    [camera, gl, scene],
  );

  return null;
}

function EditableSceneItems() {
  const activeScene = useGameStore(state => state.activeScene);
  const objects = useEditorStore((state) => state.objects);

  return (
    <>
      {objects.filter(item => isObjectInScene(item, activeScene)).map((item) => (
        <SceneItem key={item.id} item={item} />
      ))}
    </>
  );
}
