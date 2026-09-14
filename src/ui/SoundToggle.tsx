import { useState } from "react";
import { isSoundMuted, toggleSoundMuted } from "../audio/soundManager";

export function SoundToggle() {
  const [muted, setMuted] = useState(() => isSoundMuted());
  return <button className="feature-dock__button" type="button" aria-label={muted ? "Unmute sound effects" : "Mute sound effects"} onClick={(event) => {
    if (event.detail > 0) event.currentTarget.blur();
    setMuted(toggleSoundMuted());
  }}>{muted ? "Sound off" : "Sound on"}</button>;
}

