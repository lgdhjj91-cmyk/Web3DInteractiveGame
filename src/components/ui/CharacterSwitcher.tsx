import { CHARACTER_IDS, getNextCharacterId } from "../scene/characterSelection";
import { useGameStore } from "../../store/gameStore";

const characterLabels: Record<(typeof CHARACTER_IDS)[number], string> = {
  cubone: "Cubone",
  cat: "Cat",
  shinchan: "Shinchan",
};

export function CharacterSwitcher() {
  const activeCharacterId = useGameStore((state) => state.activeCharacterId);
  const setActiveCharacterId = useGameStore((state) => state.setActiveCharacterId);

  return (
    <button
      className="character-switcher"
      type="button"
      aria-label={`Switch character from ${characterLabels[activeCharacterId]}`}
      onClick={(event) => {
        setActiveCharacterId(getNextCharacterId(activeCharacterId));
        event.currentTarget.blur();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
    >
      {characterLabels[activeCharacterId]}
    </button>
  );
}
