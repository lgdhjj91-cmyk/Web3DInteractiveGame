import { GameCanvas } from "./components/GameCanvas";
import { CharacterSwitcher } from "./components/ui/CharacterSwitcher";
import { AdminLayoutPanel } from "./components/ui/AdminLayoutPanel";
import { InteractionPrompt } from "./components/ui/InteractionPrompt";
import { ModalOverlay } from "./components/ui/ModalOverlay";
import { TouchControls } from "./components/ui/TouchControls";
import { PlayerControlHint } from "./components/ui/PlayerControlHint";
import { AssetLibrary } from "./editor/AssetLibrary";
import { BuildModeToolbar } from "./editor/BuildModeToolbar";
import { useEditorStore } from "./editor/editorStore";
import { useGameStore } from "./store/gameStore";
import { DailyQuestPanel } from "./ui/DailyQuestPanel";
import { TopRightHUD } from "./ui/TopRightHUD";
import { EnvironmentModeControl } from "./ui/EnvironmentModeControl";
import { WorldFeatureDock } from "./ui/WorldFeatureDock";
import { PhotoModeOverlay } from "./ui/PhotoModeOverlay";
import { FadeTransition } from "./ui/FadeTransition";
import { usePhotoModeStore } from "./game/photoModeStore";
import { StickerPlacementHud } from "./ui/StickerPlacementHud";
import { AchievementToast } from "./ui/AchievementToast";
import type { SceneId } from "./game/sceneIds";

export default function App() {
  const activeScene = useGameStore((state) => state.activeScene);
  const mode = useEditorStore((state) => state.mode);
  const transformMode = useEditorStore((state) => state.transformMode);
  const objectCount = useEditorStore((state) => state.objects.length);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const isBuildMode = mode === "build";
  const isTown = activeScene === "town";
  const isPhotoMode = usePhotoModeStore((state) => state.isActive);

  return (
    <main className="app-shell">
      <GameCanvas />
      {!isPhotoMode ? (
        <>
          <div className="brand-pill" aria-label="Homepage title">
            {sceneLabel(activeScene)}
          </div>
          <TopRightHUD />
          <EnvironmentModeControl />
          <DailyQuestPanel />
          <AdminLayoutPanel activeScene={activeScene} />
          {isTown ? <BuildModeToolbar /> : null}
          {isTown ? <AssetLibrary /> : null}
          {!isBuildMode ? <CharacterSwitcher /> : null}
          {!isBuildMode ? <PlayerControlHint /> : null}
          {!isBuildMode ? <InteractionPrompt /> : null}
          {!isBuildMode ? <TouchControls /> : null}
          <WorldFeatureDock />
          <StickerPlacementHud />
          <ModalOverlay />
          <AchievementToast />
        </>
      ) : null}
      <PhotoModeOverlay />
      <FadeTransition />
      <div
        className="editor-diagnostics"
        data-mode={mode}
        data-transform-mode={transformMode}
        data-object-count={objectCount}
        data-selected-object-id={selectedObjectId ?? ""}
        data-selected-position={selectedObject ? selectedObject.position.join(",") : ""}
        data-selected-rotation={selectedObject ? selectedObject.rotation.join(",") : ""}
        data-selected-scale={selectedObject ? selectedObject.scale.join(",") : ""}
        aria-hidden="true"
      />
    </main>
  );
}

function sceneLabel(scene: SceneId) {
  if (scene === "room") return "Jason's Room";
  if (scene === "tentRoom") return "Main Town Room";
  if (scene === "campArea") return "Cozy Camp";
  if (scene === "coffeeShop") return "Sunbeam Coffee";
  if (scene === "flowerShop") return "Fern & Sprout";
  if (scene === "musicShop") return "Melody Music Shop";
  return "Relax Town";
}
