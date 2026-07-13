export function PlayerControlHint() {
  return (
    <div className="player-control-hint" role="note" aria-label="Player controls">
      <span><kbd>WASD</kbd> Move</span>
      <span><kbd>Shift</kbd> Run</span>
      <span><kbd>Space</kbd> Jump</span>
      <span><kbd>X</kbd> Sit</span>
    </div>
  );
}
