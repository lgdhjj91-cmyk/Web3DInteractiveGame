import { useProgress } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/** Mounted inside the scene's Suspense boundary, so warming starts after commit. */
export function StartupWarmup({ onReady }: { onReady: () => void }) {
  const quietSince = useRef(0);
  const phase = useRef<"waiting" | "compiling" | "render" | "done">("waiting");
  const renderedFrames = useRef(0);
  useFrame(({ gl, scene, camera }) => {
    if (phase.current === "done") return;
    if (useProgress.getState().active) {
      quietSince.current = 0;
      renderedFrames.current = 0;
      return;
    }
    if (!quietSince.current) quietSince.current = performance.now();
    // Allow nested model boundaries to commit before compiling their materials.
    if (performance.now() - quietSince.current < 500) return;
    if (phase.current === "waiting") {
      phase.current = "compiling";
      void gl.compileAsync(scene, camera).catch(() => {
        // Normal rendering still compiles shaders on browsers without async support.
      }).then(() => { phase.current = "render"; });
    } else if (phase.current === "render" && ++renderedFrames.current >= 3) {
      phase.current = "done";
      onReady();
    }
  });
  return null;
}

export function StartupLoading({ ready }: { ready: boolean }) {
  const { active, loaded, total } = useProgress();
  const highest = useRef(0);
  useEffect(() => {
    const overlay = document.getElementById("startup-loading");
    if (!overlay) return;
    highest.current = ready ? 100 : Math.max(highest.current, Math.min(95, total ? Math.floor(loaded / total * 95) : 0));
    (document.getElementById("startup-progress") as HTMLProgressElement).value = highest.current;
    document.getElementById("startup-percent")!.textContent = `${highest.current}%`;
    document.getElementById("startup-status")!.textContent = ready ? "Welcome to Relax Town" : active ? "Gathering the little things…" : "Making everything cozy…";
    if (!ready) return;
    overlay.classList.add("leaving");
    const timer = window.setTimeout(() => overlay.remove(), 650);
    return () => window.clearTimeout(timer);
  }, [active, loaded, total, ready]);

  useEffect(() => {
    if (ready) return;
    const blockKeys = (event: KeyboardEvent) => {
      if (event.key !== "Tab" && !(event.target instanceof HTMLButtonElement)) event.stopImmediatePropagation();
    };
    window.addEventListener("keydown", blockKeys, true);
    const timer = window.setTimeout(() => {
      const retry = document.getElementById("startup-retry");
      if (retry) retry.hidden = false;
    }, 30000);
    return () => {
      window.removeEventListener("keydown", blockKeys, true);
      window.clearTimeout(timer);
    };
  }, [ready]);
  return null;
}
