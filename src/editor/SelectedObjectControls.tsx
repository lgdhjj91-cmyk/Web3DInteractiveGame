import { useEffect, useState, type ReactNode } from "react";
import { townLayoutItems } from "../data/townLayout";
import { assetsById } from "../data/assets";
import { isPositionLocked, useEditorStore } from "./editorStore";

export function SelectedObjectControls() {
  const selectedId = useEditorStore(state => state.selectedObjectId);
  const locked = useEditorStore(state => isPositionLocked(state.selectedObjectId ?? "", state.unlockedPositionIds));
  const toggleLock = useEditorStore(state => state.togglePositionLock);
  const townItem = townLayoutItems.find(item => item.id === selectedId);
  const selectedObject = useEditorStore((state) => state.objects.find((object) => object.id === state.selectedObjectId));
  const duplicateSelectedObject = useEditorStore((state) => state.duplicateSelectedObject);
  const deleteSelectedObject = useEditorStore((state) => state.deleteSelectedObject);
  const storeSelectedObject = useEditorStore((state) => state.storeSelectedObject);
  const rotateSelectedObject = useEditorStore((state) => state.rotateSelectedObject);
  const scaleSelectedObject = useEditorStore((state) => state.scaleSelectedObject);
  const adjustSelectedObjectHeight = useEditorStore((state) => state.adjustSelectedObjectHeight);
  const adjustSelectedObjectOpacity = useEditorStore((state) => state.adjustSelectedObjectOpacity);
  const confirmPlacement = useEditorStore(state => state.confirmPlacement);
  const pending = useEditorStore(state => state.pendingPurchase);
  const [message, setMessage] = useState("");
  const [deleteArmed, setDeleteArmed] = useState(false);

  useEffect(() => { setMessage(""); setDeleteArmed(false); }, [selectedObject?.id]);

  if (!selectedObject && townItem) {
    return <div className="selected-object"><div className="selected-object__header"><span>{assetsById[townItem.assetId].name}</span><small>{locked ? "Position locked — unlock to move this world item." : "Position unlocked — drag to move."}</small></div><div className="selected-object__item-actions"><button type="button" onClick={() => toggleLock(townItem.id)}>{locked ? "Unlock position" : "Lock position"}</button><button type="button" onClick={() => useEditorStore.getState().selectObject(null)}>Done</button></div></div>;
  }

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
    if (pending?.id === selectedObject.id) { deleteSelectedObject(); return; }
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
        <small>{locked ? "Position locked — unlock before moving." : "Drag to move · use Height for up/down"}</small>
      </div>
      <div className="selected-object__actions">
        <ControlGroup label="Rotate"><button type="button" onClick={() => runAction(() => rotateSelectedObject(-1))}>Left</button><button type="button" onClick={() => runAction(() => rotateSelectedObject(1))}>Right</button></ControlGroup>
        <ControlGroup label="Size"><button type="button" onClick={() => runAction(() => scaleSelectedObject(-1))}>Smaller</button><button type="button" onClick={() => runAction(() => scaleSelectedObject(1))}>Larger</button></ControlGroup>
        <ControlGroup label="Height"><button disabled={locked} type="button" onClick={() => runAction(() => adjustSelectedObjectHeight(-1))}>Down</button><button disabled={locked} type="button" onClick={() => runAction(() => adjustSelectedObjectHeight(1))}>Up</button></ControlGroup>
        {selectedObject.assetId === "animated-smoke" ? <ControlGroup label="Transparency"><button type="button" onClick={() => runAction(() => adjustSelectedObjectOpacity(-1))}>More transparent</button><button type="button" onClick={() => runAction(() => adjustSelectedObjectOpacity(1))}>More solid</button></ControlGroup> : null}
      </div>
      <div className="selected-object__item-actions">
        {isPositionLocked(selectedObject.id, []) ? <button type="button" onClick={() => toggleLock(selectedObject.id)}>{locked ? "Unlock position" : "Lock position"}</button> : null}
        <button type="button" onClick={handleDuplicate}>Copy</button>
        <button className="selected-object__store" type="button" onClick={() => { setDeleteArmed(false); if (!storeSelectedObject()) setMessage("Not enough coins to store this preview."); }}>Store</button>
        <button className="selected-object__delete" type="button" onClick={handleDelete}>{pending ? "Cancel preview" : deleteArmed ? "Confirm delete" : "Delete"}</button>
        <button type="button" onClick={() => { setDeleteArmed(false); if (!confirmPlacement()) setMessage("Not enough coins to place this preview."); }}>{pending ? "Place item" : "Done"}</button>
      </div>
      <p className="selected-object__message">{pending ? `Preview: ${pending.cost === 0 ? "free" : `${pending.cost} coins`}. Coins only deduct when you place or store.` : "Owned item. Moving or storing it costs no coins."}</p>
      {message ? <p className="selected-object__message">{message}</p> : null}
    </div>
  );
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) {
  return <div className="selected-object__group"><small>{label}</small><div>{children}</div></div>;
}
