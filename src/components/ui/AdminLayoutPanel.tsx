import { useQuestStore } from "../../game/questStore";
import { isRoomCollisionId } from "../../data/roomCollisionLayout";
import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import type { SceneId } from "../../store/gameStore";
import {
  type AdminLayoutAssetId,
  ADMIN_LAYOUT_ASSET_IDS,
  type AdminLayoutTransform,
  getAdminLayoutTransform,
  getConfiguredAdminPassword,
  useAdminLayoutStore,
} from "../../store/adminLayoutStore";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets";
import { assets, type AssetId } from "../../data/assets";
import { isDefaultBuildObjectId } from "../../data/defaultBuildLayout";
import { useEditorStore, type SceneObject } from "../../editor/editorStore";
import { createLayoutExportJson, downloadLayoutExport } from "./layoutExport";
import { getRuntimePlayerPosition } from "../../game/runtimePlayerPosition";
import { useCustomModelAssets } from "../../editor/useCustomModelAssets";
import { getAdminNudge, nudgePosition } from "../../editor/adminPositionNudge";
import { townLayoutItems } from "../../data/townLayout";
import {
  getGameplayColliderConfig,
  getSuggestedGameplayCollider,
  type GameplayColliderConfig,
  type GameplayColliderMode,
} from "../../game/gameplaySurfaces";

const QUICK_ASSET_LABELS: Record<string, string> = {
  "camp-collection": "Camp",
  "camp-nature-island": "Nature",
  "camp-barn": "Barn",
};

export function AdminLayoutPanel({ activeScene }: { activeScene: SceneId }) {
  const coins = useQuestStore(state => state.coins);
  const content = useAdminLayoutStore((state) => state.content);
  const isUnlocked = useAdminLayoutStore((state) => state.isUnlocked);
  const isDragEnabled = useAdminLayoutStore((state) => state.isDragEnabled);
  const isMovementUnlocked = useAdminLayoutStore((state) => state.isMovementUnlocked);
  const selectedAssetId = useAdminLayoutStore((state) => state.selectedAssetId);
  const unlock = useAdminLayoutStore((state) => state.unlock);
  const setDragEnabled = useAdminLayoutStore((state) => state.setDragEnabled);
  const setMovementUnlocked = useAdminLayoutStore((state) => state.setMovementUnlocked);
  const selectAsset = useAdminLayoutStore((state) => state.selectAsset);
  const updateTransform = useAdminLayoutStore((state) => state.updateTransform);
  const resetTransform = useAdminLayoutStore((state) => state.resetTransform);
  const isOpen = useAdminLayoutStore((state) => state.isOpen);
  const setIsOpen = useAdminLayoutStore((state) => state.setOpen);
  const lock = useAdminLayoutStore((state) => state.lock);
  const [password, setPasswordInput] = useState("");
  const [message, setMessage] = useState("");
  const [assetToAdd, setAssetToAdd] = useState<AssetId>(assets[0].id);
  const [customAssetUrl, setCustomAssetUrl] = useState("");
  const [placedBaseline, setPlacedBaseline] = useState<SceneObject>();
  const [deleteArmedId, setDeleteArmedId] = useState<string | null>(null);
  const customModels = useCustomModelAssets();
  const placedObjects = useEditorStore((state) => state.objects);
  const selectedPlacedId = useEditorStore((state) => state.selectedObjectId);
  const selectPlaced = useEditorStore((state) => state.selectObject);
  const updatePlaced = useEditorStore((state) => state.updateObjectTransform);
  const resetObject = useEditorStore((state) => state.resetObject);
  const deleteObject = useEditorStore((state) => state.deleteObject);
  const duplicateSelectedObject = useEditorStore((state) => state.duplicateSelectedObject);
  const addAdminObject = useEditorStore((state) => state.addAdminObject);
  const addAdminCustomObject = useEditorStore((state) => state.addAdminCustomObject);
  const resetAllObjects = useEditorStore((state) => state.resetAllObjects);
  const selectedCustomAsset = customModels.assets.find((asset) => asset.url === customAssetUrl) ?? customModels.assets[0];

  const sceneAssets = getAdminAssetsForScene(activeScene);
  const assetPickerLabel = getAdminAssetPickerLabel(activeScene);
  const editorLabel = activeScene === "town" ? "Town base editor" : "Room editor";
  const activeAssetId = sceneAssets.some((asset) => asset.id === selectedAssetId) ? selectedAssetId : sceneAssets[0].id;
  const selectedPlaced = activeScene === "town" ? placedObjects.find((object) => object.id === selectedPlacedId) : undefined;
  const defaultTownObjects = placedObjects.filter((object) => isDefaultBuildObjectId(object.id));
  const userPlacedObjects = placedObjects.filter((object) => !isDefaultBuildObjectId(object.id));
  const isSelectedDefault = Boolean(selectedPlaced && isDefaultBuildObjectId(selectedPlaced.id));
  const activeTransform: AdminLayoutTransform = selectedPlaced ? {
    position: selectedPlaced.position,
    rotationY: selectedPlaced.rotation[1],
    scaleMultiplier: selectedPlaced.scale[0],
  } : getAdminLayoutTransform(activeAssetId, content.overrides);
  const selectedAsset = sceneAssets.find((asset) => asset.id === activeAssetId);
  const selectedAssetLabel = QUICK_ASSET_LABELS[activeAssetId] ?? selectedAsset?.label ?? activeAssetId;
  const isPasswordConfigured = getConfiguredAdminPassword().length > 0;
  const resolvedAdminTransforms = Object.fromEntries(ADMIN_LAYOUT_ASSET_IDS.map((id) => [id, getAdminLayoutTransform(id, content.overrides)]));
  const selectedTownItem = activeScene === "town" && !selectedPlaced
    ? townLayoutItems.find((item) => item.id === activeAssetId)
    : undefined;
  const isRoomCollision = activeScene === "room" && isRoomCollisionId(activeAssetId);
  const colliderAssetId = selectedPlaced?.assetId ?? selectedTownItem?.assetId ?? (isRoomCollision ? "custom-model" : undefined);
  const colliderOwnerId = selectedPlaced?.id ?? selectedTownItem?.id ?? (isRoomCollision ? activeAssetId : undefined);
  const colliderMetadata = selectedPlaced?.metadata ?? (activeTransform.gameplayCollider
    ? { ...selectedTownItem?.metadata, gameplayCollider: activeTransform.gameplayCollider }
    : selectedTownItem?.metadata ?? {});
  const activeCollider = colliderAssetId ? getGameplayColliderConfig(colliderAssetId, colliderMetadata) : null;
  const activeColliderMode = colliderAssetId ? getStoredColliderMode(colliderMetadata, activeCollider) : "none";

  useEffect(() => {
    setIsOpen(true);
  }, [setIsOpen]);

  useEffect(() => {
    if (selectedAssetId !== activeAssetId) selectAsset(activeAssetId);
  }, [activeAssetId, selectAsset, selectedAssetId]);

  useEffect(() => {
    const object = placedObjects.find((candidate) => candidate.id === selectedPlacedId);
    setDeleteArmedId(null);
    setPlacedBaseline((current) => {
      if (!object || isDefaultBuildObjectId(object.id)) return undefined;
      return current?.id === object.id ? current : cloneSceneObject(object);
    });
  }, [placedObjects, selectedPlacedId]);

  const openPanel = () => {
    setMessage("");
    setPasswordInput("");
    setIsOpen(true);
  };

  const closePanel = () => {
    setDragEnabled(false);
    setIsOpen(false);
  };

  const submitPassword = () => {
    if (!isPasswordConfigured) {
      setMessage("Admin password is not configured. Set VITE_ADMIN_PASSWORD in .env.local.");
      return;
    }
    if (!unlock(password)) {
      setMessage("Incorrect password.");
      return;
    }
    setMessage("");
    setPasswordInput("");
  };

  const updateActiveTransform = (next: Partial<AdminLayoutTransform>) => {
    if (selectedPlaced) {
      updatePlaced(selectedPlaced.id, {
        ...(next.position ? { position: [...next.position] as SceneObject["position"] } : {}),
        ...(next.rotationY !== undefined ? { rotation: [selectedPlaced.rotation[0], next.rotationY, selectedPlaced.rotation[2]] as SceneObject["rotation"] } : {}),
        ...(next.scaleMultiplier !== undefined ? { scale: [next.scaleMultiplier, next.scaleMultiplier, next.scaleMultiplier] as SceneObject["scale"] } : {}),
      });
      return;
    }
    updateTransform(activeAssetId, { ...activeTransform, ...next });
  };

  const chooseAuthoredAsset = (assetId: AdminLayoutAssetId) => {
    selectPlaced(null);
    selectAsset(assetId);
  };

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isOpen || !isUnlocked || !isDragEnabled || !isMovementUnlocked || isEditableKeyboardTarget(event.target)) return;
      const delta = getAdminNudge(event);
      if (!delta) return;

      event.preventDefault();
      if (activeScene === "town" && selectedPlacedId) {
        const object = useEditorStore.getState().objects.find((candidate) => candidate.id === selectedPlacedId);
        if (object) useEditorStore.getState().updateObjectTransform(object.id, { position: nudgePosition(object.position, delta) });
        return;
      }

      const state = useAdminLayoutStore.getState();
      const transform = getAdminLayoutTransform(activeAssetId, state.content.overrides);
      state.updateTransform(activeAssetId, { ...transform, position: nudgePosition(transform.position, delta) });
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [activeAssetId, activeScene, isDragEnabled, isMovementUnlocked, isOpen, isUnlocked, selectedPlacedId]);

  const handlePlacedReset = () => {
    if (selectedPlaced) resetObject(selectedPlaced.id, placedBaseline);
  };

  const handlePlacedDelete = () => {
    if (!selectedPlaced) return;
    if (deleteArmedId !== selectedPlaced.id) {
      setDeleteArmedId(selectedPlaced.id);
      return;
    }
    deleteObject(selectedPlaced.id);
    setDeleteArmedId(null);
  };

  const saveActiveCollider = (gameplayCollider: GameplayColliderConfig | { mode: "none" }) => {
    if (selectedPlaced) {
      updatePlaced(selectedPlaced.id, { metadata: { ...selectedPlaced.metadata, gameplayCollider } });
    } else if (activeScene === "town" || isRoomCollision) {
      updateTransform(activeAssetId, { ...activeTransform, gameplayCollider });
    }
  };

  const exitAdmin = () => {
    lock();
    useEditorStore.getState().setMode("walk");
    window.location.assign("/");
  };

  const updateActiveCollider = (next: Partial<GameplayColliderConfig>) => {
    if (!colliderAssetId) return;
    const base = activeCollider ?? getSuggestedGameplayCollider(colliderAssetId) ?? createFallbackCollider();
    saveActiveCollider({ ...base, ...next });
  };

  const setActiveColliderMode = (mode: GameplayColliderMode) => {
    if (mode === "none") {
      saveActiveCollider({ mode: "none" });
      return;
    }
    updateActiveCollider({ mode });
  };

  const applySuggestedCollider = () => {
    if (!colliderAssetId) return;
    const suggested = getSuggestedGameplayCollider(colliderAssetId);
    if (suggested) saveActiveCollider(suggested);
  };

  return (
    <>
      {isUnlocked ? <button className="admin-layout-trigger" type="button" onClick={openPanel} onKeyDown={stopGameKeys}>Admin</button> : null}
      {isOpen || !isUnlocked ? (
        <aside className="admin-layout-panel" aria-label={editorLabel} onKeyDown={stopGameKeys}>
          {!isUnlocked ? (
            <form className="admin-layout-panel__unlock" onSubmit={(event) => { event.preventDefault(); submitPassword(); }}>
              <div className="admin-layout-panel__heading">
                <h2>Admin access</h2>
                <button type="button" onClick={exitAdmin}>Back to game</button>
              </div>
              <label>
                Password
                <input autoComplete="current-password" autoFocus name="admin-password" type="password" value={password} onChange={(event) => setPasswordInput(event.target.value)} />
              </label>
              {!isPasswordConfigured ? <p className="admin-layout-panel__message">Set VITE_ADMIN_PASSWORD in .env.local before using Admin.</p> : null}
              {message ? <p className="admin-layout-panel__message" role="alert">{message}</p> : null}
              <button className="admin-layout-panel__primary" disabled={!isPasswordConfigured} type="submit">Unlock</button>
            </form>
          ) : (
            <section className="admin-layout-panel__editor">
              <div className="admin-layout-panel__heading">
                <h2>{editorLabel}</h2>
                <button className={isDragEnabled ? "is-active" : ""} type="button" aria-pressed={isDragEnabled} onClick={() => setDragEnabled(!isDragEnabled)}>Drag</button>
                <button type="button" onClick={closePanel}>Close</button>
                <button type="button" onClick={exitAdmin}>Log out</button>
              </div>
              <div className="admin-layout-panel__heading"><span>Coins: {coins}</span><button type="button" onClick={() => { if (useAdminLayoutStore.getState().isUnlocked) useQuestStore.getState().awardCoins(500); }}>+500 coins</button></div>
              <div className="admin-layout-panel__tabs" role="tablist" aria-label="Editable town assets">
                {(activeScene === "town" ? sceneAssets.filter((asset) => asset.id in QUICK_ASSET_LABELS) : sceneAssets).map((asset) => (
                  <button key={asset.id} className={!selectedPlaced && asset.id === activeAssetId ? "is-active" : ""} role="tab" type="button" aria-selected={!selectedPlaced && asset.id === activeAssetId} onClick={() => chooseAuthoredAsset(asset.id)}>
                    {QUICK_ASSET_LABELS[asset.id] ?? asset.label}
                  </button>
                ))}
              </div>
              <label className="admin-layout-panel__asset-picker">
                {assetPickerLabel}
                {activeScene === "town" ? (
                  <select value={isSelectedDefault ? `default:${selectedPlaced?.id}` : `authored:${activeAssetId}`} onChange={(event) => {
                    const [kind, id] = event.target.value.split(":", 2);
                    if (kind === "default") selectPlaced(id);
                    else chooseAuthoredAsset(id as AdminLayoutAssetId);
                  }}>
                    <optgroup label="Authored town assets">
                      {sceneAssets.map((asset) => <option key={asset.id} value={`authored:${asset.id}`}>{asset.label}</option>)}
                    </optgroup>
                    <optgroup label="Default town objects">
                      {defaultTownObjects.map((object, index) => <option key={object.id} value={`default:${object.id}`}>{index + 1}. {object.label}</option>)}
                    </optgroup>
                  </select>
                ) : (
                  <select value={activeAssetId} onChange={(event) => chooseAuthoredAsset(event.target.value as AdminLayoutAssetId)}>
                    {sceneAssets.map((asset) => <option key={asset.id} value={asset.id}>{asset.label}</option>)}
                  </select>
                )}
              </label>
              {activeScene === "town" ? <label className="admin-layout-panel__asset-picker">
                User-placed asset
                <select value={selectedPlaced && !isSelectedDefault ? selectedPlaced.id : ""} onChange={(event) => selectPlaced(event.target.value || null)}>
                  <option value="">Select a user asset</option>
                  {userPlacedObjects.map((object, index) => <option key={object.id} value={object.id}>{index + 1}. {object.label}</option>)}
                </select>
              </label> : null}
              {isRoomCollision ? <p>Move this collision box with X/Y/Z and Turn. Choose Solid, then adjust its dimensions to fit the furniture. The furniture itself stays in place.</p> : null}
              <div className="admin-layout-panel__fields">
                <NumberField id={`${selectedPlaced?.id ?? activeAssetId}-x`} label="X" value={activeTransform.position[0]} step={0.1} onChange={(value) => updateActiveTransform({ position: [value, activeTransform.position[1], activeTransform.position[2]] })} />
                <NumberField id={`${selectedPlaced?.id ?? activeAssetId}-y`} label="Y" value={activeTransform.position[1]} step={0.1} onChange={(value) => updateActiveTransform({ position: [activeTransform.position[0], value, activeTransform.position[2]] })} />
                <NumberField id={`${selectedPlaced?.id ?? activeAssetId}-z`} label="Z" value={activeTransform.position[2]} step={0.1} onChange={(value) => updateActiveTransform({ position: [activeTransform.position[0], activeTransform.position[1], value] })} />
                <NumberField id={`${selectedPlaced?.id ?? activeAssetId}-rotation`} label="Turn" value={(activeTransform.rotationY * 180) / Math.PI} step={5} onChange={(value) => updateActiveTransform({ rotationY: (value * Math.PI) / 180 })} />
                {!isRoomCollision && <NumberField id={`${selectedPlaced?.id ?? activeAssetId}-size`} label="Size" min={selectedPlaced ? 0.0000001 : 0.1} value={activeTransform.scaleMultiplier} step={0.01} onChange={(value) => updateActiveTransform({ scaleMultiplier: value })} />}
                {selectedPlaced?.assetId === "animated-smoke" ? <NumberField id={`${selectedPlaced.id}-opacity`} label="Opacity" min={0.1} max={1} value={typeof selectedPlaced.metadata.opacity === "number" ? selectedPlaced.metadata.opacity : 0.7} step={0.1} onChange={(value) => updatePlaced(selectedPlaced.id, { metadata: { ...selectedPlaced.metadata, opacity: value } })} /> : null}
              </div>
              {colliderAssetId && colliderOwnerId ? (
                <fieldset className="admin-layout-panel__collider">
                  <legend>Walk collision</legend>
                  <p>Use one simple invisible shape so the character cannot pass through this model.</p>
                  <label>
                    Behavior
                    <select value={activeColliderMode} onChange={(event) => setActiveColliderMode(event.target.value as GameplayColliderMode)}>
                      <option value="none">None (walk through)</option>
                      <option value="block">{isRoomCollision ? "Solid (jump on top)" : "Block (house / wall)"}</option>
                      <option value="platform">Standable (jump on top)</option>
                      <option value="ramp">Ramp (walk up stairs)</option>
                    </select>
                  </label>
                  {activeCollider ? (
                    <>
                      <div className="admin-layout-panel__fields admin-layout-panel__collider-fields">
                        <NumberField id={`${colliderOwnerId}-collider-width`} label="Width" min={0.05} value={activeCollider.width} step={0.1} onChange={(width) => updateActiveCollider({ width })} />
                        <NumberField id={`${colliderOwnerId}-collider-height`} label="Height" min={0.05} value={activeCollider.height} step={0.1} onChange={(height) => updateActiveCollider({ height })} />
                        <NumberField id={`${colliderOwnerId}-collider-depth`} label="Depth" min={0.05} value={activeCollider.depth} step={0.1} onChange={(depth) => updateActiveCollider({ depth })} />
                        <NumberField id={`${colliderOwnerId}-collider-offset-x`} label="Offset X" value={activeCollider.offset[0]} step={0.1} onChange={(value) => updateActiveCollider({ offset: [value, activeCollider.offset[1], activeCollider.offset[2]] })} />
                        <NumberField id={`${colliderOwnerId}-collider-offset-y`} label="Offset Y" value={activeCollider.offset[1]} step={0.1} onChange={(value) => updateActiveCollider({ offset: [activeCollider.offset[0], value, activeCollider.offset[2]] })} />
                        <NumberField id={`${colliderOwnerId}-collider-offset-z`} label="Offset Z" value={activeCollider.offset[2]} step={0.1} onChange={(value) => updateActiveCollider({ offset: [activeCollider.offset[0], activeCollider.offset[1], value] })} />
                      </div>
                      {activeCollider.mode === "ramp" ? (
                        <label>
                          High edge
                          <select value={activeCollider.rampDirection} onChange={(event) => updateActiveCollider({ rampDirection: Number(event.target.value) === 1 ? 1 : -1 })}>
                            <option value={-1}>Local front (-Z)</option>
                            <option value={1}>Local back (+Z)</option>
                          </select>
                        </label>
                      ) : null}
                    </>
                  ) : null}
                  <div className="admin-layout-panel__collider-actions">
                    <button type="button" disabled={!getSuggestedGameplayCollider(colliderAssetId)} onClick={applySuggestedCollider}>Use suggested</button>
                    <button type="button" onClick={() => setActiveColliderMode("none")}>Remove</button>
                  </div>
                </fieldset>
              ) : null}
              <div className="admin-layout-panel__movement-lock">
                <button
                  className={isMovementUnlocked ? "is-unlocked" : ""}
                  type="button"
                  disabled={!isDragEnabled && !isMovementUnlocked}
                  aria-pressed={isMovementUnlocked}
                  onClick={() => setMovementUnlocked(!isMovementUnlocked)}
                >
                  {isMovementUnlocked ? "Lock movement" : "Unlock movement"}
                </button>
                <span>{isMovementUnlocked ? "Selected asset can move." : "Selected asset is protected."}</span>
              </div>
              <p className="admin-layout-panel__position-keys">Position keys: A/D or Left/Right = X · W/S or Up/Down = Z · Q/E or PageDown/PageUp = Y · Shift = 1 · Alt = 0.01</p>
              {selectedPlaced ? (
                <div className="admin-layout-panel__object-actions">
                  <button className="admin-layout-panel__reset" type="button" onClick={handlePlacedReset}>Reset {selectedPlaced.label}</button>
                  <button type="button" onClick={() => duplicateSelectedObject({ free: true })}>Copy</button>
                  <button className="admin-layout-panel__delete" type="button" onClick={handlePlacedDelete}>{deleteArmedId === selectedPlaced.id ? "Confirm delete" : "Delete"}</button>
                </div>
              ) : <button className="admin-layout-panel__reset" type="button" onClick={() => resetTransform(activeAssetId)}>Reset {selectedAssetLabel}</button>}
              {activeScene === "town" ? <div className="admin-layout-panel__add">
                <label>Add asset for free<select value={assetToAdd} onChange={(event) => setAssetToAdd(event.target.value as AssetId)}>{assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select></label>
                <button className="admin-layout-panel__primary" type="button" onClick={() => addAdminObject(assetToAdd, [...getRuntimePlayerPosition()])}>Add free</button>
              </div> : null}
              {activeScene === "town" ? <div className="admin-layout-panel__add">
                <label>Custom folder model<select value={selectedCustomAsset?.url ?? ""} onChange={(event) => setCustomAssetUrl(event.target.value)}>{customModels.assets.length === 0 ? <option value="">No custom GLB files found</option> : null}{customModels.assets.map((asset) => <option key={asset.url} value={asset.url}>{asset.name}</option>)}</select></label>
                <button className="admin-layout-panel__primary" type="button" disabled={!selectedCustomAsset} onClick={() => { if (selectedCustomAsset) addAdminCustomObject(selectedCustomAsset, [...getRuntimePlayerPosition()]); }}>Add custom free</button>
                {customModels.error ? <p className="admin-layout-panel__message">{customModels.error}</p> : null}
              </div> : null}
              <button className="admin-layout-panel__primary" type="button" onClick={() => downloadLayoutExport(createLayoutExportJson(placedObjects, resolvedAdminTransforms))}>Export positions and collisions JSON</button>
              {activeScene === "town" ? (
                <div style={{ marginTop: "12px", display: "grid", gap: "8px" }}>
                  <button className="admin-layout-panel__danger" type="button" style={{ background: "#e89776", color: "white", border: "0", borderRadius: "999px", padding: "8px 12px", fontWeight: "bold", cursor: "pointer", fontSize: "0.85rem" }} onClick={() => { if (confirm("Are you sure you want to reset the entire town layout back to defaults? This will delete all your custom placed objects and reset everything.")) resetAllObjects(); }}>Reset Entire Town Layout</button>
                </div>
              ) : null}
            </section>
          )}
        </aside>
      ) : null}
    </>
  );
}

type NumberFieldProps = { id: string; label: string; value: number; min?: number; max?: number; step: number; onChange: (value: number) => void };

function NumberField({ id, label, value, min, max, step, onChange }: NumberFieldProps) {
  const [draft, setDraft] = useState(formatNumber(value));
  useEffect(() => setDraft(formatNumber(value)), [value]);

  const commit = () => {
    const nextValue = Number(draft);
    if (draft.trim() && Number.isFinite(nextValue) && (min === undefined || nextValue >= min) && (max === undefined || nextValue <= max)) {
      onChange(nextValue);
      setDraft(formatNumber(nextValue));
    } else {
      setDraft(formatNumber(value));
    }
  };

  return <label htmlFor={id}>{label}<input id={id} inputMode="decimal" min={min} max={max} step={step} type="number" value={draft} onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} /></label>;
}

function formatNumber(value: number) {
  return String(Number(value.toFixed(9)));
}

function cloneSceneObject(object: SceneObject): SceneObject {
  return { ...object, position: [...object.position], rotation: [...object.rotation], scale: [...object.scale], metadata: { ...object.metadata } };
}

function isEditableKeyboardTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.closest("dialog") !== null || target.matches("input, select, textarea, [contenteditable='true']");
}

function stopGameKeys(event: KeyboardEvent) {
  event.stopPropagation();
}

function getStoredColliderMode(metadata: Record<string, unknown>, resolved: GameplayColliderConfig | null): GameplayColliderMode {
  const stored = metadata.gameplayCollider;
  if (stored && typeof stored === "object" && (stored as { mode?: unknown }).mode === "none") return "none";
  return resolved?.mode ?? "none";
}

function createFallbackCollider(): GameplayColliderConfig {
  return { mode: "block", width: 2, depth: 2, height: 2, offset: [0, 0, 0], rampDirection: -1 };
}
