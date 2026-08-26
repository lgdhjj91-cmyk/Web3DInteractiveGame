import { useGameStore } from "../../store/gameStore";

export function TouchControls() {
  const requestJump = useGameStore((state) => state.requestJump);
  const requestSit = useGameStore((state) => state.requestSit);

  return (
    <div className="touch-controls" aria-label="Mobile actions">
      <span className="touch-camera-hint">Drag with 2 fingers · Camera</span>
      <button className="touch-button touch-button--jump" type="button" aria-label="Jump" onPointerDown={requestJump}>
        J
      </button>
      <button className="touch-button touch-button--sit" type="button" aria-label="Sit" onPointerDown={requestSit}>
        Sit
      </button>
    </div>
  );
}
