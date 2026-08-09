import { useEffect, useState } from "react";
import { stickerDefinitions, stickerSets } from "../data/stickerDefinitions";
import { getStickerSetProgress, useStickerCollectionStore } from "../game/stickerCollectionStore";
import { useAdminLayoutStore } from "../store/adminLayoutStore";
import { isStickerAvailableForPlacement, useStickerPlacementStore } from "../game/stickerPlacementStore";
import { useGameStore } from "../store/gameStore";

export function StickerAlbum() {
  const collectedStickerIds = useStickerCollectionStore((state) => state.collectedStickerIds);
  const completedSetIds = useStickerCollectionStore((state) => state.completedSetIds);
  const isAdminUnlocked = useAdminLayoutStore((state) => state.isUnlocked);
  const placementState = useStickerPlacementStore();
  const beginPlacement = useStickerPlacementStore((state) => state.beginPlacement);
  const closeModal = useGameStore((state) => state.closeModal);
  const [previewAll, setPreviewAll] = useState(false);
  const state = useStickerCollectionStore.getState();

  useEffect(() => {
    if (!isAdminUnlocked) setPreviewAll(false);
  }, [isAdminUnlocked]);

  return (
    <div className="sticker-album">
      {isAdminUnlocked ? (
        <label className="sticker-album__admin">
          <span><strong>Admin preview</strong><small>Reveal artwork without changing collection progress.</small></span>
          <input type="checkbox" checked={previewAll} onChange={(event) => setPreviewAll(event.target.checked)} />
          Preview all stickers
        </label>
      ) : null}
      {previewAll && isAdminUnlocked ? <p className="sticker-album__preview-note">Preview mode is visual only. Your collected totals stay unchanged.</p> : null}
      {stickerSets.map((set) => {
        const progress = getStickerSetProgress(state, set.id);
        return (
          <section className="sticker-set" key={set.id}>
            <header>
              <div><h2>{set.name} set</h2><span>{completedSetIds.includes(set.id) ? `Complete: ${set.completionReward.label}` : set.completionReward.label}</span></div>
              <strong>{progress.collected}/{progress.total}</strong>
            </header>
            <div className="sticker-grid">
              {stickerDefinitions.filter((sticker) => sticker.setId === set.id).map((sticker) => {
                const unlocked = collectedStickerIds.includes(sticker.id);
                const previewed = !unlocked && isAdminUnlocked && previewAll;
                const revealed = unlocked || previewed;
                const available = isStickerAvailableForPlacement(placementState, sticker.id, collectedStickerIds);
                const placed = unlocked && !available;
                const stateClass = unlocked ? " sticker-card--unlocked" : previewed ? " sticker-card--preview" : " sticker-card--locked";
                return (
                  <article className={`sticker-card${stateClass}`} key={sticker.id} aria-label={`${revealed ? sticker.name : "Mystery sticker"} ${unlocked ? "unlocked" : previewed ? "admin preview" : "locked"}`}>
                    <div className="sticker-card__art">
                      <img src={sticker.imageSrc} alt="" width={112} height={112} loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />
                      <span className="sticker-card__fallback" aria-hidden="true">?</span>
                    </div>
                    <div className="sticker-card__title">
                      <strong>{revealed ? sticker.name : "Mystery sticker"}</strong>
                      {revealed ? <span>{sticker.rarity}</span> : null}
                    </div>
                    {revealed ? <p>{sticker.description}</p> : null}
                    <p className="sticker-card__hint"><span>Tip</span>{sticker.unlockHint}</p>
                    {unlocked ? (
                      <button
                        className="sticker-card__place"
                        type="button"
                        disabled={placed}
                        onClick={() => {
                          if (beginPlacement(sticker.id)) closeModal();
                        }}
                      >
                        {placed ? "Placed" : "Place sticker"}
                      </button>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
