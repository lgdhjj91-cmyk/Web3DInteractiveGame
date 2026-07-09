import { useEditorStore } from "./editorStore";

export function SelectedObjectControls() {
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const duplicateSelectedObject = useEditorStore((state) => state.duplicateSelectedObject);
  const deleteSelectedObject = useEditorStore((state) => state.deleteSelectedObject);
  const rotateSelectedObject = useEditorStore((state) => state.rotateSelectedObject);
  const scaleSelectedObject = useEditorStore((state) => state.scaleSelectedObject);
  const selectObject = useEditorStore((state) => state.selectObject);

  if (!selectedObject) {
    return (
      <div className="selected-object selected-object--empty">
        <span>No selection</span>
      </div>
    );
  }

  return (
    <div className="selected-object">
      <div>
        <span>{selectedObject.label}</span>
        <small>Drag object to move</small>
      </div>
      <div className="selected-object__actions">
        <button type="button" onClick={() => rotateSelectedObject(-1)} aria-label="Rotate selected object left">
          Rot -
        </button>
        <button type="button" onClick={() => rotateSelectedObject(1)} aria-label="Rotate selected object right">
          Rot +
        </button>
        <button type="button" onClick={() => scaleSelectedObject(-1)} aria-label="Make selected object smaller">
          -
        </button>
        <button type="button" onClick={() => scaleSelectedObject(1)} aria-label="Make selected object bigger">
          +
        </button>
        <button type="button" onClick={duplicateSelectedObject} aria-label="Duplicate selected object">
          Copy
        </button>
        <button type="button" onClick={deleteSelectedObject} aria-label="Delete selected object">
          Del
        </button>
        <button type="button" onClick={() => selectObject(null)} aria-label="Deselect object">
          Esc
        </button>
      </div>
    </div>
  );
}
