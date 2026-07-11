import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import type { SceneId } from "../../store/gameStore";
import {
  type AdminLayoutAssetId,
  type AdminLayoutTransform,
  getAdminLayoutTransform,
  useAdminLayoutStore,
} from "../../store/adminLayoutStore";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets";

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

  const sceneAssets = getAdminAssetsForScene(activeScene);
  const activeAssetId = sceneAssets.some((asset) => asset.id === selectedAssetId) ? selectedAssetId : sceneAssets[0].id;
  const activeTransform = getAdminLayoutTransform(activeAssetId, content.overrides);
  const selectedAsset = sceneAssets.find((asset) => asset.id === activeAssetId);
  const selectedAssetLabel = QUICK_ASSET_LABELS[activeAssetId] ?? selectedAsset?.label ?? activeAssetId;
  const hasPassword = content.passwordHash !== null;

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
    updateTransform(activeAssetId, { ...activeTransform, ...next });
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
                    onClick={() => selectAsset(asset.id)}
                  >
                    {QUICK_ASSET_LABELS[asset.id] ?? asset.label}
                  </button>
                ))}
              </div>
              <label className="admin-layout-panel__asset-picker">
                {getAdminAssetPickerLabel(activeScene)}
                <select value={activeAssetId} onChange={(event) => selectAsset(event.target.value as AdminLayoutAssetId)}>
                  {sceneAssets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.label}
                    </option>
                  ))}
                </select>
              </label>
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
                  min={0.1}
                  value={activeTransform.scaleMultiplier}
                  step={0.05}
                  onChange={(value) => updateActiveTransform({ scaleMultiplier: value })}
                />
              </div>
              <button className="admin-layout-panel__reset" type="button" onClick={() => resetTransform(activeAssetId)}>
                Reset {selectedAssetLabel}
              </button>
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
  step: number;
  onChange: (value: number) => void;
};

function NumberField({ id, label, value, min, step, onChange }: NumberFieldProps) {
  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        min={min}
        step={step}
        type="number"
        value={Number(value.toFixed(3))}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const nextValue = event.target.valueAsNumber;
          if (Number.isFinite(nextValue) && (min === undefined || nextValue >= min)) {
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
