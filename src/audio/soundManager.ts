export const SOUND_STORAGE_KEY = "pastel-plaza-sound-muted:v1";
export const soundEffectNames = ["collect", "questComplete", "coin", "modalOpen", "modalClose", "enter", "exit", "place", "error", "friendship"] as const;
export type SoundEffectName = (typeof soundEffectNames)[number];

let muted = getStoredMuted();
let audioContext: AudioContext | null = null;
const failedFiles = new Set<string>();
// Add a name here when its matching optimized file is present in public/audio.
const localSoundFiles = new Set<SoundEffectName>();

const frequencies: Record<SoundEffectName, [number, number]> = {
  collect: [660, 880], questComplete: [523, 784], coin: [720, 960], modalOpen: [440, 580], modalClose: [520, 390],
  enter: [330, 494], exit: [494, 330], place: [260, 360], error: [220, 180], friendship: [587, 880],
};

export function getStoredMuted(storage: Pick<Storage, "getItem"> | undefined = getStorage()) {
  try { return storage?.getItem(SOUND_STORAGE_KEY) === "true"; } catch { return false; }
}

export function saveStoredMuted(value: boolean, storage: Pick<Storage, "setItem"> | undefined = getStorage()) {
  try { storage?.setItem(SOUND_STORAGE_KEY, String(value)); } catch { /* Preference remains in memory. */ }
}

export function isSoundMuted() { return muted; }
export function setSoundMuted(value: boolean) { muted = value; saveStoredMuted(value); }
export function toggleSoundMuted() { setSoundMuted(!muted); return muted; }

export function playSound(name: SoundEffectName) {
  if (muted || typeof window === "undefined") return;
  const path = `/audio/${name}.mp3`;
  if (localSoundFiles.has(name) && !failedFiles.has(path)) {
    const audio = new Audio(path);
    audio.volume = 0.22;
    void audio.play().catch(() => { failedFiles.add(path); playTone(name); });
    return;
  }
  playTone(name);
}

function playTone(name: SoundEffectName) {
  try {
    audioContext ??= new AudioContext();
    const context = audioContext;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const [start, end] = frequencies[name];
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(start, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(end, context.currentTime + 0.11);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, context.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.14);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.15);
  } catch { /* Audio is optional. */ }
}

function getStorage() { return typeof window === "undefined" ? undefined : window.localStorage; }
