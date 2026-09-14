import { useGameStore } from "../store/gameStore";
import { useEffect, useRef, useState } from "react";

const MUSIC_MUTED_KEY = "pastel-plaza-music-muted:v1";

export function BackgroundMusic() {
  const pianoOpen = useGameStore(state => state.activeModalId?.startsWith("piano:") ?? false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.28;

    let isMuted = false;
    try {
      isMuted = localStorage.getItem(MUSIC_MUTED_KEY) === "true";
    } catch {
      // ignore
    }

    if (isMuted) return;

    const start = () => {
      void audio.play().then(() => setIsPlaying(true)).catch(() => undefined);
    };
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = pianoOpen ? 0 : 0.28;
  }, [pianoOpen]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().then(() => setIsPlaying(true));
      try {
        localStorage.setItem(MUSIC_MUTED_KEY, "false");
      } catch {
        // ignore
      }
    } else {
      audio.pause();
      setIsPlaying(false);
      try {
        localStorage.setItem(MUSIC_MUTED_KEY, "true");
      } catch {
        // ignore
      }
    }
  };

  return <>
    <audio ref={audioRef} src="/Sunset_at_the_Edge.mp3" loop preload="auto" />
    <button className="top-right-hud__music" type="button" onClick={(event) => {
      if (event.detail > 0) event.currentTarget.blur();
      toggle();
    }} aria-pressed={isPlaying}>{isPlaying ? "♫ On" : "♫ Off"}</button>
  </>;
}
