import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import type { Group } from "three";
import { useEditorStore } from "../editor/editorStore";
import { BuildDragSurface } from "../world/BuildDragSurface";
import { SceneItem } from "../world/SceneItem";
import { FollowCamera } from "./scene/FollowCamera";
import { HotspotMarkers } from "./scene/HotspotMarkers";
import { Player } from "./scene/Player";
import { PlazaWorld } from "./scene/PlazaWorld";
import { RoomWorld } from "./scene/RoomWorld";
import { useGameStore } from "../store/gameStore";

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

export function GameCanvas() {
  const playerRef = useRef<Group>(null);
  const editorMode = useEditorStore((state) => state.mode);
  const transformMode = useEditorStore((state) => state.transformMode);
  const objectCount = useEditorStore((state) => state.objects.length);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const activeScene = useGameStore((state) => state.activeScene);
  const isTown = activeScene === "town";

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
      camera={{ position: [0, 7.8, 12.2], fov: 45, near: 0.1, far: 100 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => {
        const editor = useEditorStore.getState();
        if (editor.mode === "build" && !editor.selectedObjectId) {
          editor.selectObject(null);
        }
      }}
    >
      <color attach="background" args={[isTown ? "#f4fff4" : "#fff5e7"]} />
      <fog attach="fog" args={[isTown ? "#f4fff4" : "#fff5e7", isTown ? 46 : 24, isTown ? 96 : 52]} />
      <ambientLight intensity={isTown ? 1.22 : 1.38} />
      <hemisphereLight args={["#fff8df", isTown ? "#b8f0d2" : "#e7cdb4", isTown ? 1.28 : 1.15]} />
      <directionalLight position={[7, 10, 6]} intensity={isTown ? 1.22 : 0.75} />
      {!isTown ? <pointLight position={[-2.6, 4.8, 2.6]} intensity={1.25} color="#ffe3b8" /> : null}
      <Suspense fallback={null}>
        {isTown ? <PlazaWorld /> : <RoomWorld />}
        {isTown ? <EditableSceneItems /> : null}
        {isTown ? <BuildDragSurface /> : null}
        {editorMode === "walk" ? <HotspotMarkers /> : null}
        <Player ref={playerRef} />
        <FollowCamera targetRef={playerRef} />
      </Suspense>
    </Canvas>
  );
}

function EditableSceneItems() {
  const objects = useEditorStore((state) => state.objects);

  return (
    <>
      {objects.map((item) => (
        <SceneItem key={item.id} item={item} />
      ))}
    </>
  );
}
