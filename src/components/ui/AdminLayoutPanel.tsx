import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import type { SceneId } from "../../store/gameStore";
import {
  type AdminLayoutAssetId,
  ADMIN_LAYOUT_ASSET_IDS,
  type AdminLayoutTransform,
  getAdminLayoutTransform,
  useAdminLayoutStore,
} from "../../store/adminLayoutStore";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets";
import { assets, type AssetId } from "../../data/assets";
import { useEditorStore } from "../../editor/editorStore";
import { createLayoutExportJson, downloadLayoutExport } from "./layoutExport";
import { getRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { useCustomModelAssets } from "../../editor/useCustomModelAssets";

const QUICK_ASSET_LABELS: Record<string, string> = {
  "camp-collection": "Camp",
  "camp-nature-island": "Nature",
  "camp-barn": "Barn",
};

export function AdminLayoutPanel({ activeScene }: { activeScene: SceneId }) {
  const content = useAdminLayoutStore((state) => state.content);
  const isUnlocked = useAdminLayoutStore((state) => state.isUnlocked);
  const isDragEnabled = useAdminLayoutStore((state) => state.isDragEnabled);
  const selectedAssetId = useAdminLayoutStore((state) => state.selectedAssetId);
  const setPassword = useAdminLayoutStore((state) => state.setPassword);
  const unlock = useAdminLayoutStore((state) => state.unlock);
  const lock = useAdminLayoutStore((state) => state.lock);
  const setDragEnabled = useAdminLayoutStore((state) => state.setDragEnabled);
  const selectAsset = useAdminLayoutStore((state) => state.selectAsset);
  const updateTransform = useAdminLayoutStore((state) => state.updateTransform);
  const resetTransform = useAdminLayoutStore((state) => state.resetTransform);
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPasswordInput] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [assetToAdd, setAssetToAdd] = useState<AssetId>(assets[0].id);
  const [customAssetUrl, setCustomAssetUrl] = useState("");
  const customModels = useCustomModelAssets();
  const placedObjects = useEditorStore((state) => state.objects);
  const selectedPlacedId = useEditorStore((state) => state.selectedObjectId);
  const selectPlaced = useEditorStore((state) => state.selectObject);
  const updatePlaced = useEditorStore((state) => state.updateObjectTransform);
  const addAdminObject = useEditorStore((state) => state.addAdminObject);
  const addAdminCustomObject = useEditorStore((state) => state.addAdminCustomObject);
  const selectedCustomAsset = customModels.assets.find((asset) => asset.url === customAssetUrl) ?? customModels.assets[0];

  const sceneAssets = getAdminAssetsForScene(activeScene);
  const activeAssetId = sceneAssets.some((asset) => asset.id === selectedAssetId) ? selectedAssetId : sceneAssets[0].id;
  const selectedPlaced = activeScene === "town" ? placedObjects.find((object) => object.id === selectedPlacedId) : undefined;
  const activeTransform = selectedPlaced ? {
    position: selectedPlaced.position,
    rotationY: selectedPlaced.rotation[1],
    scaleMultiplier: selectedPlaced.scale[0],
  } : getAdminLayoutTransform(activeAssetId, content.overrides);
  const selectedAsset = sceneAssets.find((asset) => asset.id === activeAssetId);
  const selectedAssetLabel = QUICK_ASSET_LABELS[activeAssetId] ?? selectedAsset?.label ?? activeAssetId;
  const hasPassword = content.passwordHash !== null;
  const resolvedAdminTransforms = Object.fromEntries(ADMIN_LAYOUT_ASSET_IDS.map((id) => [id, getAdminLayoutTransform(id, content.overrides)]));

  useEffect(() => {
    if (selectedAssetId !== activeAssetId) {
      selectAsset(activeAssetId);
    }
  }, [activeAssetId, selectAsset, selectedAssetId]);

  const openPanel = () => {
    setMessage("");
    setPasswordInput("");
    setConfirmation("");
    setIsOpen(true);
  };

  const submitPassword = () => {
    if (!hasPassword && password !== confirmation) {
      setMessage("Passwords do not match.");
      return;
    }

    const accepted = hasPassword ? unlock(password) : setPassword(password);
    if (!accepted) {
      setMessage(hasPassword ? "Incorrect password." : "Use at least 4 characters.");
      return;
    }

    setMessage("");
    setPasswordInput("");
    setConfirmation("");
  };

  const updateActiveTransform = (next: Partial<AdminLayoutTransform>) => {
    const merged = { ...activeTransform, ...next };
    if (selectedPlaced) {
      updatePlaced(selectedPlaced.id, {
        position: [...merged.position],
        rotation: [selectedPlaced.rotation[0], merged.rotationY, selectedPlaced.rotation[2]],
        scale: [merged.scaleMultiplier, merged.scaleMultiplier, merged.scaleMultiplier],
      });
    } else {
      updateTransform(activeAssetId, merged);
    }
  };

  return (
    <>
      <button className="admin-layout-trigger" type="button" onClick={openPanel} onKeyDown={stopGameKeys}>
        Admin
      </button>
      {isOpen ? (
        <aside className="admin-layout-panel" aria-label="Town base editor" onKeyDown={stopGameKeys}>
          {!isUnlocked ? (
            <form
              className="admin-layout-panel__unlock"
              onSubmit={(event) => {
                event.preventDefault();
                submitPassword();
              }}
            >
              <div className="admin-layout-panel__heading">
                <h2>{hasPassword ? "Admin access" : "Set admin password"}</h2>
                <button type="button" aria-label="Close admin panel" onClick={() => setIsOpen(false)}>
                  Close
                </button>
              </div>
              <label>
                Password
                <input
                  autoComplete={hasPassword ? "current-password" : "new-password"}
                  autoFocus
                  minLength={4}
                  name="admin-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPasswordInput(event.target.value)}
                />
              </label>
              {!hasPassword ? (
                <label>
                  Confirm password
                  <input
                    autoComplete="new-password"
                    minLength={4}
                    name="admin-password-confirmation"
                    type="password"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                  />
                </label>
              ) : null}
              {message ? <p className="admin-layout-panel__message">{message}</p> : null}
              <button className="admin-layout-panel__primary" type="submit">
                {hasPassword ? "Unlock" : "Create password"}
              </button>
            </form>
          ) : (
            <section className="admin-layout-panel__editor">
              <div className="admin-layout-panel__heading">
                <h2>{activeScene === "room" ? "Room editor" : "Town base editor"}</h2>
                <button
                  className={isDragEnabled ? "is-active" : ""}
                  type="button"
                  aria-pressed={isDragEnabled}
                  onClick={() => setDragEnabled(!isDragEnabled)}
                >
                  Drag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lock();
                    setIsOpen(false);
                  }}
                >
                  Lock
                </button>
              </div>
              <div className="admin-layout-panel__tabs" role="tablist" aria-label="Editable town assets">
                {(activeScene === "room" ? sceneAssets : sceneAssets.filter((asset) => asset.id in QUICK_ASSET_LABELS)).map((asset) => (
                  <button
                    key={asset.id}
                    className={asset.id === activeAssetId ? "is-active" : ""}
                    role="tab"
                    type="button"
                    aria-selected={asset.id === activeAssetId}
                    onClick={() => { selectPlaced(null); selectAsset(asset.id); }}
                  >
                    {QUICK_ASSET_LABELS[asset.id] ?? asset.label}
                  </button>
                ))}
              </div>
              <label className="admin-layout-panel__asset-picker">
                {getAdminAssetPickerLabel(activeScene)}
                <select value={selectedPlaced ? "" : activeAssetId} onChange={(event) => { selectPlaced(null); selectAsset(event.target.value as AdminLayoutAssetId); }}>
                  {sceneAssets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.label}
                    </option>
                  ))}
                </select>
              </label>
              {activeScene === "town" ? <label className="admin-layout-panel__asset-picker">
                User-placed asset
                <select value={selectedPlaced?.id ?? ""} onChange={(event) => selectPlaced(event.target.value || null)}>
                  <option value="">Select a user asset</option>
                  {placedObjects.map((object, index) => <option key={object.id} value={object.id}>{index + 1}. {object.label}</option>)}
                </select>
              </label> : null}
              <div className="admin-layout-panel__fields">
                <NumberField
                  id={`${activeAssetId}-x`}
                  label="X"
                  value={activeTransform.position[0]}
                  step={0.1}
                  onChange={(value) => updateActiveTransform({ position: [value, activeTransform.position[1], activeTransform.position[2]] })}
                />
                <NumberField
                  id={`${activeAssetId}-y`}
                  label="Y"
                  value={activeTransform.position[1]}
                  step={0.1}
                  onChange={(value) => updateActiveTransform({ position: [activeTransform.position[0], value, activeTransform.position[2]] })}
                />
                <NumberField
                  id={`${activeAssetId}-z`}
                  label="Z"
                  value={activeTransform.position[2]}
                  step={0.1}
                  onChange={(value) => updateActiveTransform({ position: [activeTransform.position[0], activeTransform.position[1], value] })}
                />
                <NumberField
                  id={`${activeAssetId}-rotation`}
                  label="Turn"
                  value={(activeTransform.rotationY * 180) / Math.PI}
                  step={5}
                  onChange={(value) => updateActiveTransform({ rotationY: (value * Math.PI) / 180 })}
                />
                <NumberField
                  id={`${activeAssetId}-size`}
                  label="Size"
                  min={selectedPlaced ? 0.0000001 : 0.1}
                  value={activeTransform.scaleMultiplier}
                  step={0.05}
                  onChange={(value) => updateActiveTransform({ scaleMultiplier: value })}
                />
                {selectedPlaced?.assetId === "animated-smoke" ? <NumberField
                  id={`${selectedPlaced.id}-opacity`}
                  label="Opacity"
                  min={0.1}
                  max={1}
                  value={typeof selectedPlaced.metadata.opacity === "number" ? selectedPlaced.metadata.opacity : 0.7}
                  step={0.1}
                  onChange={(value) => updatePlaced(selectedPlaced.id, { metadata: { ...selectedPlaced.metadata, opacity: value } })}
                /> : null}
              </div>
              {!selectedPlaced ? <button className="admin-layout-panel__reset" type="button" onClick={() => resetTransform(activeAssetId)}>
                Reset {selectedAssetLabel}
              </button> : null}
              {activeScene === "town" ? <div className="admin-layout-panel__add">
                <label>Add asset for free<select value={assetToAdd} onChange={(event) => setAssetToAdd(event.target.value as AssetId)}>{assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select></label>
                <button className="admin-layout-panel__primary" type="button" onClick={() => addAdminObject(assetToAdd, [...getRuntimePlayerPosition()])}>Add free</button>
              </div> : null}
              {activeScene === "town" ? <div className="admin-layout-panel__add">
                <label>Custom folder model
                  <select value={selectedCustomAsset?.url ?? ""} onChange={(event) => setCustomAssetUrl(event.target.value)}>
                    {customModels.assets.length === 0 ? <option value="">No custom GLB files found</option> : null}
                    {customModels.assets.map((asset) => <option key={asset.url} value={asset.url}>{asset.name}</option>)}
                  </select>
                </label>
                <button className="admin-layout-panel__primary" type="button" disabled={!selectedCustomAsset} onClick={() => {
                  if (selectedCustomAsset) addAdminCustomObject(selectedCustomAsset, [...getRuntimePlayerPosition()]);
                }}>Add custom free</button>
                {customModels.error ? <p className="admin-layout-panel__message">{customModels.error}</p> : null}
              </div> : null}
              {activeScene === "town" ? <button className="admin-layout-panel__primary" type="button" onClick={() => downloadLayoutExport(createLayoutExportJson(placedObjects, resolvedAdminTransforms))}>Export all positions JSON</button> : null}
            </section>
          )}
        </aside>
      ) : null}
    </>
  );
}

type NumberFieldProps = {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step: number;
  onChange: (value: number) => void;
};

function NumberField({ id, label, value, min, max, step, onChange }: NumberFieldProps) {
  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        min={min}
        max={max}
        step={step}
        type="number"
        value={Number(value.toFixed(3))}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const nextValue = event.target.valueAsNumber;
          if (Number.isFinite(nextValue) && (min === undefined || nextValue >= min) && (max === undefined || nextValue <= max)) {
            onChange(nextValue);
          }
        }}
      />
    </label>
  );
}

function stopGameKeys(event: KeyboardEvent) {
  event.stopPropagation();
}
