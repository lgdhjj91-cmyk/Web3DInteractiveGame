import { getHotspotsForScene } from "../../data/hotspots";
import { useGameStore } from "../../store/gameStore";

export function InteractionPrompt() {
  const activeScene = useGameStore((state) => state.activeScene);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const hotspot = getHotspotsForScene(activeScene).find((item) => item.id === nearHotspotId);

  if (!hotspot) {
    return null;
  }

  return (
    <div className="interaction-prompt" role="status">
      <span>{hotspot.label}</span>
      <strong>{hotspot.actionLabel ?? "Press E to interact"}</strong>
    </div>
  );
}
