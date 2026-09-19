import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useGameStore } from "../store/gameStore";
import { createSaveGameJson, importSaveGame, MAX_SAVE_BYTES, parseSaveGameJson, type SaveGame } from "../game/saveGame";

export function GameSettings() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeModal = useGameStore(state => state.closeModal);
  const [pending, setPending] = useState<SaveGame | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const exportProgress = () => {
    try {
      downloadSave(createSaveGameJson(window.localStorage));
      setStatus("Save file downloaded. Import it from Settings in your other browser.");
    } catch (error) { setStatus(errorMessage(error)); }
  };

  const chooseSave = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPending(null);
    setStatus("");
    setBusy(true);
    try {
      if (file.size > MAX_SAVE_BYTES) throw new Error("Save file is too large (maximum 50 MB).");
      setPending(parseSaveGameJson(await file.text()));
    } catch (error) { setStatus(errorMessage(error)); }
    finally { setBusy(false); }
  };

  const restoreProgress = () => {
    if (!pending) return;
    setBusy(true);
    try {
      // Keep a downloadable recovery copy even if browser storage becomes unavailable.
      const backup = createSaveGameJson(window.localStorage);
      setRecovery(backup);
      importSaveGame(window.localStorage, pending);
      window.location.reload();
    } catch (error) {
      setStatus(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="modal-card game-settings" aria-labelledby="settings-title"
      onCancel={closeModal} onKeyDown={event => event.stopPropagation()}>
      <button className="modal-close" type="button" aria-label="Close settings" onClick={closeModal}>&times;</button>
      <p className="modal-kicker">Your game</p>
      <h1 id="settings-title">Settings</h1>
      <h2>Save &amp; restore</h2>
      <p>Move your saved game between browsers, including builds, inventory, coins, quests, stickers, achievements, friendships, room content, collision layouts, and preferences.</p>
      <div className="game-settings__actions">
        <button className="modal-action" type="button" disabled={busy} onClick={exportProgress}>Export progress</button>
        <label className="modal-action modal-action--secondary game-settings__file-btn" data-disabled={busy}>
          <span>Choose file to import</span>
          <input type="file" accept=".json,application/json" disabled={busy} onChange={chooseSave} />
        </label>
      </div>
      {pending ? <div className="game-settings__confirm">
        <p>Save created {new Date(pending.exportedAt).toLocaleString()}.</p>
        <p>Import replaces this browser's saved progress and reloads the game. Export your current progress first if you want to keep it.</p>
        <div className="game-settings__actions">
          <button className="modal-action" type="button" disabled={busy} onClick={restoreProgress}>Replace progress &amp; reload</button>
          <button className="modal-action modal-action--secondary" type="button" disabled={busy} onClick={() => setPending(null)}>Cancel import</button>
        </div>
      </div> : null}
      {recovery && !busy ? <button className="modal-action" type="button" onClick={() => downloadSave(recovery)}>Download previous save</button> : null}
      <p role="status" aria-live="polite">{busy ? "Reading or restoring save..." : status}</p>
      <p>Daily quests still follow the current date. Admin login is not transferred.</p>
    </dialog>
  );
}

function downloadSave(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `relax-town-save-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Could not access the save. Please try again.";
}
