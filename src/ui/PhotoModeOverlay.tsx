import { useState } from "react";
import { captureScreenshot, photoFrameOptions, type PhotoFrame } from "../utils/captureScreenshot";
import { renderGameFrameForCapture } from "../utils/gameFrameCapture";
import { usePhotoModeStore } from "../game/photoModeStore";

export function PhotoModeOverlay() {
  const isActive = usePhotoModeStore((state) => state.isActive);
  const frame = usePhotoModeStore((state) => state.frame);
  const zoom = usePhotoModeStore((state) => state.zoom);
  const setFrame = usePhotoModeStore((state) => state.setFrame);
  const setZoom = usePhotoModeStore((state) => state.setZoom);
  const resetCamera = usePhotoModeStore((state) => state.resetCamera);
  const exit = usePhotoModeStore((state) => state.exit);
  const [status, setStatus] = useState("");
  if (!isActive) return null;

  const takePhoto = async () => {
    const canvas = document.querySelector<HTMLCanvasElement>(".game-canvas canvas");
    if (!canvas) { setStatus("The world canvas is not ready yet."); return; }
    try {
      if (!renderGameFrameForCapture()) { setStatus("The photo could not be saved in this browser."); return; }
      await captureScreenshot(canvas, frame);
      setStatus("Photo saved.");
    } catch { setStatus("The photo could not be saved in this browser."); }
  };

  return (
    <aside className="photo-mode" aria-label="Photo mode controls">
      <div className="photo-mode__title"><strong>Photo mode</strong><span>Drag the world to change angle</span></div>
      <label>Frame<select value={frame} onChange={(event) => setFrame(event.target.value as PhotoFrame)}>{photoFrameOptions.map((option) => <option key={option} value={option}>{formatOption(option)}</option>)}</select></label>
      <div className="photo-mode__zoom"><button type="button" aria-label="Zoom out" onClick={() => setZoom(zoom - 0.1)}>−</button><span>{Math.round(zoom * 100)}%</span><button type="button" aria-label="Zoom in" onClick={() => setZoom(zoom + 0.1)}>+</button></div>
      <button type="button" aria-label="Reset photo camera" onClick={resetCamera}>Reset camera</button>
      <button className="photo-mode__capture" type="button" aria-label="Take screenshot" onClick={() => void takePhoto()}>Take photo</button>
      <button type="button" aria-label="Exit photo mode" onClick={exit}>Exit</button>
      {status ? <span className="photo-mode__status" role="status">{status}</span> : null}
    </aside>
  );
}

function formatOption(value: string) { return value === "none" ? "No frame" : `${value.charAt(0).toUpperCase()}${value.slice(1)} frame`; }
