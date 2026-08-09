import { useEnvironmentStore, type EnvironmentMode } from "../store/environmentStore";

export function EnvironmentModeControl() {
  const mode = useEnvironmentStore((state) => state.mode);
  const setMode = useEnvironmentStore((state) => state.setMode);
  return <div className="environment-mode" aria-label="Environment mode">{(["day", "evening", "night"] as const).map((value) => <button key={value} type="button" className={mode === value ? "is-active" : ""} aria-pressed={mode === value} onClick={() => setMode(value)}>{label(value)}</button>)}</div>;
}

function label(mode: EnvironmentMode) { return mode.charAt(0).toUpperCase() + mode.slice(1); }
