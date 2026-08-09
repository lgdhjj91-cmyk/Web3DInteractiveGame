import { useEffect } from "react";
import { SelectedObjectControls } from "./SelectedObjectControls";
import { useEditorStore, type EditorMode } from "./editorStore";

export function BuildModeToolbar() {
  const mode = useEditorStore((state) => state.mode);
  const setMode = useEditorStore((state) => state.setMode);
  const hasSelection = useEditorStore((state) => state.selectedObjectId !== null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const state = useEditorStore.getState();
      if (state.mode !== "build") {
        return;
      }

      if (event.ctrlKey && event.code === "KeyD") {
        event.preventDefault();
        state.duplicateSelectedObject();
        return;
      }

      if (event.code === "Delete") {
        event.preventDefault();
        state.deleteSelectedObject();
        return;
      }

      if (event.code === "Escape") {
        event.preventDefault();
        state.selectObject(null);
        return;
      }

      if (event.code === "KeyQ") {
        event.preventDefault();
        state.rotateSelectedObject(-1);
      } else if (event.code === "KeyE") {
        event.preventDefault();
        state.rotateSelectedObject(1);
      } else if (event.code === "Equal" || event.code === "NumpadAdd") {
        event.preventDefault();
        state.scaleSelectedObject(1);
      } else if (event.code === "Minus" || event.code === "NumpadSubtract") {
        event.preventDefault();
        state.scaleSelectedObject(-1);
      } else if (event.code === "KeyR") {
        event.preventDefault();
        state.adjustSelectedObjectHeight(1);
      } else if (event.code === "KeyF") {
        event.preventDefault();
        state.adjustSelectedObjectHeight(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <div className={`build-mode-ui build-mode-ui--${mode}`}>
        <div className="mode-switcher" aria-label="World mode">
          <ModeButton label="Walk" value="walk" activeMode={mode} onSelect={setMode} />
          <ModeButton label="Build" value="build" activeMode={mode} onSelect={setMode} />
        </div>
        {mode === "build" ? (
          <div className="build-toolbar" aria-label="Editor toolbar">
            <div className="drag-help" aria-hidden="true">
              <strong>Drag</strong>
              <span>Drag a town asset or placed item</span>
            </div>
            {!hasSelection ? <span className="build-toolbar__hint">Click an object</span> : null}
          </div>
        ) : null}
      </div>
      {mode === "build" ? <SelectedObjectControls /> : null}
    </>
  );
}

function ModeButton({
  label,
  value,
  activeMode,
  onSelect,
}: {
  label: string;
  value: EditorMode;
  activeMode: EditorMode;
  onSelect: (mode: EditorMode) => void;
}) {
  return (
    <button className={activeMode === value ? "is-active" : ""} type="button" onClick={() => onSelect(value)}>
      {label}
    </button>
  );
}
