import { getHotspotsForScene } from "../../data/hotspots";
import { useGameStore } from "../../store/gameStore";
import { recordQuestEvent } from "../../game/questStore";

export function InteractionPrompt() {
  const activeScene = useGameStore((state) => state.activeScene);
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const openModal = useGameStore((state) => state.openModal);
  const setScene = useGameStore((state) => state.setScene);
  const hotspot = getHotspotsForScene(activeScene).find((item) => item.id === nearHotspotId);

  if (!hotspot) {
    return null;
  }

  const handleInteract = () => {
    if (hotspot.action?.type === "scene") {
      if (hotspot.action.targetScene === "room") {
        recordQuestEvent("ENTER_ROOM", 1, { id: hotspot.id, targetScene: hotspot.action.targetScene });
      }
      setScene(hotspot.action.targetScene, hotspot.action.spawnPosition);
      return;
    }
    openModal(hotspot.id);
  };

  return (
    <div
      className="interaction-prompt"
      role="button"
      tabIndex={0}
      onClick={handleInteract}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          handleInteract();
        }
      }}
      style={{ cursor: "pointer" }}
    >
      <span>{hotspot.label}</span>
      <strong>{hotspot.actionLabel ?? "Press E to interact"}</strong>
    </div>
  );
}
