import { usePhotoModeStore } from "../game/photoModeStore";

export function PhotoModeButton() {
  const enter = usePhotoModeStore((state) => state.enter);
  return <button className="feature-dock__button feature-dock__button--photo" type="button" aria-label="Open photo mode" onClick={enter}>Photo</button>;
}

