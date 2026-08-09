import { useGameStore } from "../../store/gameStore";

const directions = [
  { label: "W", x: 0, z: -1, area: "up" },
  { label: "A", x: -1, z: 0, area: "left" },
  { label: "S", x: 0, z: 1, area: "down" },
  { label: "D", x: 1, z: 0, area: "right" },
] as const;

export function TouchControls() {
  const setTouchInput = useGameStore((state) => state.setTouchInput);
  const requestJump = useGameStore((state) => state.requestJump);
  const requestSit = useGameStore((state) => state.requestSit);

  return (
    <div className="touch-controls" aria-label="Movement controls">
      {directions.map((direction) => (
        <button
          key={direction.label}
          className={`touch-button touch-button--${direction.area}`}
          type="button"
          aria-label={`Move ${direction.area}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setTouchInput({ x: direction.x, z: direction.z });
          }}
          onPointerUp={() => setTouchInput({ x: 0, z: 0 })}
          onPointerCancel={() => setTouchInput({ x: 0, z: 0 })}
          onLostPointerCapture={() => setTouchInput({ x: 0, z: 0 })}
        >
          {direction.label}
        </button>
      ))}
      <button className="touch-button touch-button--jump" type="button" aria-label="Jump" onPointerDown={requestJump}>
        J
      </button>
      <button className="touch-button touch-button--sit" type="button" aria-label="Sit" onPointerDown={requestSit}>
        Sit
      </button>
    </div>
  );
}
