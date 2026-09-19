import { canBuildInScene } from "./editor/buildScenes";
import { GameCanvas } from "./components/GameCanvas";
import { useCallback, useEffect, useRef, useState } from "react";
import { StartupLoading } from "./ui/StartupLoading";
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
import { QuestJournal } from './ui/QuestJournal';
import { QuestDirections } from './ui/QuestDirections';
import { TopRightHUD } from "./ui/TopRightHUD";
import { EnvironmentModeControl } from "./ui/EnvironmentModeControl";
import { WorldFeatureDock } from "./ui/WorldFeatureDock";
import { PhotoModeOverlay } from "./ui/PhotoModeOverlay";
import { FadeTransition } from "./ui/FadeTransition";
import { usePhotoModeStore } from "./game/photoModeStore";
import { StickerPlacementHud } from "./ui/StickerPlacementHud";
import { AchievementToast } from "./ui/AchievementToast";
import { FinalChapterBanner } from "./ui/FinalChapterBanner";
import { useTownProgressStore } from "./game/townProgressStore";
import type { SceneId } from "./game/sceneIds";

export default function App() {
  const isAdminRoute = /^\/admin\/?$/.test(window.location.pathname);
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const activeScene = useGameStore((state) => state.activeScene);
  const mode = useEditorStore((state) => state.mode);
  const transformMode = useEditorStore((state) => state.transformMode);
  const objectCount = useEditorStore((state) => state.objects.length);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const isBuildMode = mode === "build";
  const canBuild = canBuildInScene(activeScene);
  const isPhotoMode = usePhotoModeStore((state) => state.isActive);

  // Final chapter banner
  const finaleStage = useTownProgressStore((state) => state.finale.stage);
  const [showFinaleBanner, setShowFinaleBanner] = useState(false);
  const prevFinaleStage = useRef(finaleStage);
  useEffect(() => {
    if (prevFinaleStage.current !== 'planning' && finaleStage === 'planning') {
      setShowFinaleBanner(true);
    }
    prevFinaleStage.current = finaleStage;
  }, [finaleStage]);

  return (
    <main className="app-shell" inert={!ready}>
      <StartupLoading ready={ready} />
      <GameCanvas onReady={handleReady} />
      {ready && !isPhotoMode ? (
        <>
          <div className="brand-pill" aria-label="Homepage title">
            {sceneLabel(activeScene)}
          </div>
          <TopRightHUD />
          <EnvironmentModeControl />
          <aside className="town-journal" aria-label="Your town story" data-building={isBuildMode}>
            <QuestDirections />
            <QuestJournal />
            <DailyQuestPanel />
          </aside>
          {isAdminRoute ? <AdminLayoutPanel activeScene={activeScene} /> : null}
          {canBuild ? <BuildModeToolbar /> : null}
          {canBuild ? <AssetLibrary key={activeScene} /> : null}
          {!isBuildMode ? <CharacterSwitcher /> : null}
          {!isBuildMode ? <PlayerControlHint /> : null}
          {!isBuildMode ? <InteractionPrompt /> : null}
          {!isBuildMode ? <TouchControls /> : null}
          <WorldFeatureDock />
          <StickerPlacementHud />
          <ModalOverlay />
          <AchievementToast />
          {showFinaleBanner ? <FinalChapterBanner onDismiss={() => setShowFinaleBanner(false)} /> : null}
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
