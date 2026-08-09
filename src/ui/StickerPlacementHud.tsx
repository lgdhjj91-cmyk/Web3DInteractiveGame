import { stickerDefinitionsById } from "../data/stickerDefinitions";
import { useStickerPlacementStore } from "../game/stickerPlacementStore";

export function StickerPlacementHud() {
  const activeStickerId = useStickerPlacementStore((state) => state.activeStickerId);
  const movingPlacementId = useStickerPlacementStore((state) => state.movingPlacementId);
  const selectedPlacementId = useStickerPlacementStore((state) => state.selectedPlacementId);
  const placements = useStickerPlacementStore((state) => state.placements);
  const cancelPlacement = useStickerPlacementStore((state) => state.cancelPlacement);
  const selectPlacement = useStickerPlacementStore((state) => state.selectPlacement);
  const removePlacement = useStickerPlacementStore((state) => state.removePlacement);
  const rotatePlacement = useStickerPlacementStore((state) => state.rotatePlacement);
  const scalePlacement = useStickerPlacementStore((state) => state.scalePlacement);
  const movePlacement = useStickerPlacementStore((state) => state.movePlacement);

  const movingPlacement = placements.find((placement) => placement.id === movingPlacementId);
  const selectedPlacement = placements.find((placement) => placement.id === selectedPlacementId);
  const placementStickerId = activeStickerId ?? movingPlacement?.stickerId;
  const placementDefinition = placementStickerId ? stickerDefinitionsById[placementStickerId] : undefined;

  if (activeStickerId || movingPlacementId) {
    return (
      <aside className="sticker-placement-hud sticker-placement-hud--placing" aria-live="polite">
        <div>
          <strong>{movingPlacementId ? `Move ${placementDefinition?.name ?? "sticker"}` : `Place ${placementDefinition?.name ?? "sticker"}`}</strong>
          <span>Click a ground, building, or scenery surface.</span>
        </div>
        <button type="button" onClick={cancelPlacement}>Cancel</button>
      </aside>
    );
  }

  if (!selectedPlacement) return null;
  const selectedDefinition = stickerDefinitionsById[selectedPlacement.stickerId];
  return (
    <aside className="sticker-placement-hud sticker-placement-hud--editing" aria-label={`Edit ${selectedDefinition?.name ?? "placed sticker"}`}>
      <strong>{selectedDefinition?.name ?? "Placed sticker"}</strong>
      <div className="sticker-placement-hud__actions">
        <button type="button" onClick={() => rotatePlacement(selectedPlacement.id, Math.PI / 8)}>Rotate</button>
        <button type="button" onClick={() => scalePlacement(selectedPlacement.id, 0.85)}>Smaller</button>
        <button type="button" onClick={() => scalePlacement(selectedPlacement.id, 1.15)}>Larger</button>
        <button type="button" onClick={() => movePlacement(selectedPlacement.id)}>Move</button>
        <button className="sticker-placement-hud__peel" type="button" onClick={() => removePlacement(selectedPlacement.id)}>Return to bag</button>
        <button type="button" onClick={() => selectPlacement(null)}>Close</button>
      </div>
    </aside>
  );
}
