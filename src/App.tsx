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

export default function App() {
  const activeScene = useGameStore((state) => state.activeScene);
  const mode = useEditorStore((state) => state.mode);
  const transformMode = useEditorStore((state) => state.transformMode);
  const objectCount = useEditorStore((state) => state.objects.length);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const isBuildMode = mode === "build";
  const isTown = activeScene === "town";

  return (
    <main className="app-shell">
      <GameCanvas />
      <div className="brand-pill" aria-label="Homepage title">
        {isTown ? "Pastel Plaza" : "Jason's Room"}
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
      <ModalOverlay />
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
