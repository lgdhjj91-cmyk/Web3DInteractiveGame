import { useEffect, useRef, useState } from "react";
import { useQuestStore, getTodayDateKey } from "../../game/questStore";
import { PIANO_DAILY_REWARD, PIANO_KEYS, PIANO_SONGS, advancePiano, pianoStars } from "../../game/pianoGame";
import { isSoundMuted } from "../../audio/soundManager";
import { useGameStore } from "../../store/gameStore";
import { useTownProgressStore } from "../../game/townProgressStore";

export function PianoGame() {
  const rewardDates = useQuestStore(state => state.pianoRewardDates);
  const [reward, setReward] = useState<number | null>(null);
  const rewardedRun = useRef(false);
  const [songIndex, setSongIndex] = useState(0);
  const [mode, setMode] = useState<"free" | "listen" | "challenge">("free");
  const [progress, setProgress] = useState({step:0, mistakes:0});
  const [lit, setLit] = useState<number[]>([]);
  const [status, setStatus] = useState("Your stage, your melody. Tap the keys or use your keyboard.");
  const [tempo, setTempo] = useState(450);
  const context = useRef<AudioContext | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const generation = useRef(0);
  const panel = useRef<HTMLElement>(null);
  const song = PIANO_SONGS[songIndex];
  const complete = mode === "challenge" && progress.step === song.notes.length;

  useEffect(() => {
    if (!complete || rewardedRun.current) return;
    rewardedRun.current = true;
    const amount = useQuestStore.getState().claimPianoReward(song.id, progress.step);
    setReward(amount);
    setStatus(amount ? `Encore! ${amount} coins added to your wallet.` : "Lovely encore! This song's daily reward is already collected.");
    // Mark concert played for Chapter 4 quest
    useTownProgressStore.getState().markConcertPlayed();
  }, [complete, song.id, progress.step]);

  function stop() {
    setReward(null);
    generation.current++;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setLit([]);
    if (context.current) { void context.current.close(); context.current = null; }
  }
  function later(action: () => void, delay: number) {
    timers.current.push(setTimeout(action, delay));
  }
  async function playNote(note: number) {
    setLit(keys => [...new Set([...keys, note])]);
    later(() => setLit(keys => keys.filter(key => key !== note)), 280);
    if (isSoundMuted()) { setStatus("Sound is muted. Turn sound on to hear your piano."); return; }
    const currentGeneration = generation.current;
    try {
      context.current ??= new AudioContext();
      const audio = context.current;
      await audio.resume();
      if (currentGeneration !== generation.current || audio.state === "closed") return;
      const now = audio.currentTime;
      // A short harmonic envelope gives the built-in synth a soft piano-like tone.
      [1,2,3].forEach((harmonic, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.frequency.value = 261.6256 * 2 ** (note / 12) * harmonic;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.14 / (harmonic * harmonic), now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35 - index * 0.2);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(now); oscillator.stop(now + 1.45);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      });
    } catch { setStatus("Audio could not start. Tap a key to try again."); }
  }
  function press(note: number) {
    if (mode === "listen") return;
    void playNote(note);
    if (mode === "challenge" && !complete) {
      setProgress(value => advancePiano(song.notes, value.step, value.mistakes, note));
      setStatus(note === song.notes[progress.step] ? "Lovely! Keep going." : "Try the glowing key — you can do it!");
    }
  }
  function start(next: "free" | "listen" | "challenge") {
    stop(); rewardedRun.current = false; setMode(next); setProgress({step:0, mistakes:0});
    setStatus(next === "free" ? "Play anything you like. Try two keys together!" : next === "listen" ? "Listen and watch the keys light up." : "Follow the golden keys. No timer, just music!");
    if (next === "listen") {
      void playNote(song.notes[0]);
      song.notes.slice(1).forEach((note,index) => later(() => { setProgress({step:index+1,mistakes:0}); void playNote(note); }, (index+1)*tempo));
      later(() => {setMode("free"); setStatus("Your turn! Choose Play along to learn that melody.");}, song.notes.length*tempo+500);
    }
  }
  useEffect(() => {
    panel.current?.focus();
    const pause = () => { stop(); setMode("free"); setStatus("Paused. Tap a key when you’re ready."); };
    const visibility = () => { if (document.hidden) pause(); };
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => { stop(); window.removeEventListener("blur",pause); document.removeEventListener("visibilitychange",visibility); };
  }, []);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); useGameStore.getState().closeModal(); return; }
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || (event.target instanceof HTMLElement && event.target.matches("input, select, textarea"))) return;
      const note = PIANO_KEYS.findIndex(key => key.key === event.key.toLowerCase());
      if (note >= 0) { event.preventDefault(); press(note); }
    };
    window.addEventListener("keydown",keydown);
    return () => window.removeEventListener("keydown",keydown);
  });
  return <article className="piano-game" aria-label="Piano Playground" tabIndex={-1} ref={panel}>
    <p className="piano-game__hint">Daily concert · {PIANO_DAILY_REWARD} coins per song in Play along · {PIANO_SONGS.filter(song => rewardDates[song.id] === getTodayDateKey()).length} / {PIANO_SONGS.length} collected · Resets at local midnight</p>
    <div className="piano-game__controls">
      <label>Choose a melody<select value={songIndex} onChange={event => {stop(); setMode("free"); setSongIndex(Number(event.target.value)); setProgress({step:0,mistakes:0}); setStatus("Ready for a new melody.");}}>{PIANO_SONGS.map((item,index)=><option value={index} key={item.name}>{item.name} · {item.notes.length} notes{rewardDates[item.id] === getTodayDateKey() ? " · Claimed" : ` · +${PIANO_DAILY_REWARD} coins`}</option>)}</select></label>
      <label>Listening speed<select value={tempo} onChange={event=>{stop();setMode("free");setTempo(Number(event.target.value));}}><option value={650}>Gentle</option><option value={450}>Normal</option><option value={280}>Lively</option></select></label>
      <button type="button" onClick={()=>start("free")} aria-pressed={mode==="free"}>Free play</button>
      <button type="button" onClick={()=>start(mode === "listen" ? "free" : "listen")}>{mode === "listen" ? "Stop music" : "♫ Listen"}</button>
      <button type="button" onClick={()=>start("challenge")}>Play along</button>
    </div>
    <div className="piano-game__stage">
      <p className="piano-game__eyebrow">{mode === "free" ? "MAKE YOUR OWN MUSIC" : song.name.toUpperCase()}</p>
      <h2>{complete ? `${"★".repeat(pianoStars(progress.mistakes))} Beautiful performance!` : mode === "challenge" ? `Next note: ${PIANO_KEYS[song.notes[progress.step]].name}` : mode === "listen" ? "A little concert, just for you" : "Every melody starts with one note"}</h2>
      {complete && reward !== null && <p>{reward > 0 ? `+${reward} coins earned!` : "Reward collected today — play another song for more coins."}</p>}
      {mode !== "free" && <div className="piano-game__notes" aria-label="Melody notes">{song.notes.slice(Math.max(0, progress.step - 3), Math.max(0, progress.step - 3) + 14).map((note,offset)=>{ const index = Math.max(0, progress.step - 3) + offset; return <span key={index} className={index < progress.step ? "is-done" : index === progress.step ? "is-next" : ""}>{PIANO_KEYS[note].name}</span>; })}</div>}
      {mode === "challenge" && <p>{progress.step} / {song.notes.length} notes · {progress.mistakes} retries {complete ? `· Score: ${Math.round(song.notes.length/(song.notes.length+progress.mistakes)*100)}%` : ""}</p>}
      <p role="status">{status}</p>
    </div>
    <div className="piano-game__keyboard" aria-label="Playable piano keyboard">
      {PIANO_KEYS.map((key,note)=> {
        const black = key.name.includes("♯");
        const whitesBefore = PIANO_KEYS.slice(0,note).filter(key=>!key.name.includes("♯")).length;
        return <button key={note} type="button" aria-label={`${key.name}, keyboard ${key.key.toUpperCase()}`} className={`piano-key ${black ? "piano-key--black" : "piano-key--white"}${lit.includes(note) ? " is-playing" : ""}${mode === "challenge" && !complete && song.notes[progress.step] === note ? " is-target" : ""}`} style={black ? {left:`${whitesBefore/8*100}%`} : undefined} onPointerDown={event=>{event.preventDefault();press(note);}} onClick={event=>{if(event.detail===0)press(note);}}><strong>{key.name}</strong><small>{key.key.toUpperCase()}</small></button>;
      })}
    </div>
    <p className="piano-game__hint">White keys: A S D F G H J K · Black keys: W E T Y U · Esc to leave</p>
  </article>;
}
