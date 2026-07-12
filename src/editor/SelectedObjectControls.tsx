import { useState, type ReactNode } from "react";
import { useEditorStore } from "./editorStore";

export function SelectedObjectControls() {
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const duplicateSelectedObject = useEditorStore((state) => state.duplicateSelectedObject);
  const deleteSelectedObject = useEditorStore((state) => state.deleteSelectedObject);
  const storeSelectedObject = useEditorStore((state) => state.storeSelectedObject);
  const rotateSelectedObject = useEditorStore((state) => state.rotateSelectedObject);
  const scaleSelectedObject = useEditorStore((state) => state.scaleSelectedObject);
  const adjustSelectedObjectHeight = useEditorStore((state) => state.adjustSelectedObjectHeight);
  const adjustSelectedObjectOpacity = useEditorStore((state) => state.adjustSelectedObjectOpacity);
  const selectObject = useEditorStore((state) => state.selectObject);
  const [message, setMessage] = useState("");
  const [deleteArmed, setDeleteArmed] = useState(false);

  if (!selectedObject) {
    return (
      <div className="selected-object selected-object--empty">
        <span>No selection</span>
      </div>
    );
  }

  const handleDuplicate = () => {
    setDeleteArmed(false);
    if (duplicateSelectedObject()) {
      setMessage("");
      return;
    }

    setMessage("Not enough coins. Complete daily quests to earn more.");
  };

  const handleDelete = () => {
    if (!deleteArmed) {
      setDeleteArmed(true);
      return;
    }
    deleteSelectedObject();
    setDeleteArmed(false);
  };

  const runAction = (action: () => void) => {
    setDeleteArmed(false);
    action();
  };

  return (
    <div className="selected-object">
      <div className="selected-object__header">
        <span>{selectedObject.label}</span>
        <small>Drag to move · use Height for up/down</small>
      </div>
      <div className="selected-object__actions">
        <ControlGroup label="Rotate"><button type="button" onClick={() => runAction(() => rotateSelectedObject(-1))}>Left</button><button type="button" onClick={() => runAction(() => rotateSelectedObject(1))}>Right</button></ControlGroup>
        <ControlGroup label="Size"><button type="button" onClick={() => runAction(() => scaleSelectedObject(-1))}>Smaller</button><button type="button" onClick={() => runAction(() => scaleSelectedObject(1))}>Larger</button></ControlGroup>
        <ControlGroup label="Height"><button type="button" onClick={() => runAction(() => adjustSelectedObjectHeight(-1))}>Down</button><button type="button" onClick={() => runAction(() => adjustSelectedObjectHeight(1))}>Up</button></ControlGroup>
        {selectedObject.assetId === "animated-smoke" ? <ControlGroup label="Transparency"><button type="button" onClick={() => runAction(() => adjustSelectedObjectOpacity(-1))}>More transparent</button><button type="button" onClick={() => runAction(() => adjustSelectedObjectOpacity(1))}>More solid</button></ControlGroup> : null}
      </div>
      <div className="selected-object__item-actions">
        <button type="button" onClick={handleDuplicate}>Copy</button>
        <button className="selected-object__store" type="button" onClick={() => runAction(storeSelectedObject)}>Store</button>
        <button className="selected-object__delete" type="button" onClick={handleDelete}>{deleteArmed ? "Confirm delete" : "Delete"}</button>
        <button type="button" onClick={() => runAction(() => selectObject(null))}>Done</button>
      </div>
      {message ? <p className="selected-object__message">{message}</p> : null}
    </div>
  );
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) {
  return <div className="selected-object__group"><small>{label}</small><div>{children}</div></div>;
}
