import { useEffect, useRef, useState } from "react";

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.28;
    const start = () => { void audio.play().then(() => setIsPlaying(true)).catch(() => undefined); };
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().then(() => setIsPlaying(true));
    else { audio.pause(); setIsPlaying(false); }
  };

  return <>
    <audio ref={audioRef} src="/Sunset_at_the_Edge.mp3" loop preload="auto" />
    <button className="top-right-hud__music" type="button" onClick={toggle} aria-pressed={isPlaying}>{isPlaying ? "♫ On" : "♫ Off"}</button>
  </>;
}
