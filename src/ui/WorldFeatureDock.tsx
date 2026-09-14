import { useEditorStore } from "../editor/editorStore";
import { useDailyMessageStore } from "../game/dailyMessageStore";
import { usePhotoModeStore } from "../game/photoModeStore";
import { useGameStore } from "../store/gameStore";
import { PhotoModeButton } from "./PhotoModeButton";
import { SoundToggle } from "./SoundToggle";

export function WorldFeatureDock() {
  const openModal = useGameStore((state) => state.openModal);
  const isBuildMode = useEditorStore((state) => state.mode === "build");
  const isPhotoMode = usePhotoModeStore((state) => state.isActive);
  const lastReadDate = useDailyMessageStore((state) => state.lastReadDate);
  if (isBuildMode || isPhotoMode) return null;
  const unread = lastReadDate !== todayKey();

  return (
    <nav className="feature-dock" aria-label="World features">
      <button className="feature-dock__button" type="button" aria-label="Open sticker album" onClick={() => openModal("sticker-album")}>Album</button>
      <button className="feature-dock__button" type="button" aria-label="Open daily mail" onClick={() => openModal("town-mailbox")}>Mail{unread ? <span className="feature-dock__unread" aria-label="Unread" /> : null}</button>
      <PhotoModeButton />
      <SoundToggle />
      <button className="feature-dock__button" type="button" onClick={() => openModal("settings")}>Settings</button>
    </nav>
  );
}

function todayKey() { const now = new Date(); return `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, "0")}-${`${now.getDate()}`.padStart(2, "0")}`; }

