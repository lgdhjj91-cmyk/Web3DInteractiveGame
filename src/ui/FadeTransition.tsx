import { useGameStore } from "../store/gameStore";

export function FadeTransition() {
  const phase = useGameStore((state) => state.sceneTransitionPhase);
  return <div className={`scene-fade scene-fade--${phase}`} aria-hidden="true" />;
}
