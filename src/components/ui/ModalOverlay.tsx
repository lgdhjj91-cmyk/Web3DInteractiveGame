import { hotspots } from "../../data/hotspots";
import { useGameStore } from "../../store/gameStore";
import { TicTacToeGame } from "./TicTacToeGame";

export function ModalOverlay() {
  const activeModalId = useGameStore((state) => state.activeModalId);
  const closeModal = useGameStore((state) => state.closeModal);
  const hotspot = hotspots.find((item) => item.id === activeModalId);

  if (!hotspot) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" type="button" aria-label="Close modal" onClick={closeModal}>
          x
        </button>
        <p className="modal-kicker">{hotspot.label}</p>
        <h1 id="modal-title">{hotspot.modal.title}</h1>
        <p>{hotspot.modal.body}</p>
        {hotspot.modal.variant === "ticTacToe" ? <TicTacToeGame resetLabel={hotspot.modal.actionLabel ?? "Reset"} /> : null}
        {hotspot.modal.actionLabel && hotspot.modal.variant !== "ticTacToe" ? (
          <button className="modal-action" type="button" onClick={closeModal}>
            {hotspot.modal.actionLabel}
          </button>
        ) : null}
      </section>
    </div>
  );
}
