import { useEffect } from "react";
import { useTownProgressStore } from "../game/townProgressStore.ts";
import { ACHIEVEMENT_TOAST_DURATION_MS, getAchievementToastView } from "./achievementToastModel.ts";

export function AchievementToast() {
  const celebrationQueue = useTownProgressStore((state) => state.celebrationQueue);
  const dismissAchievement = useTownProgressStore((state) => state.dismissAchievement);
  const view = getAchievementToastView(celebrationQueue);

  useEffect(() => {
    if (!view) return;
    const timeoutId = window.setTimeout(dismissAchievement, ACHIEVEMENT_TOAST_DURATION_MS);
    return () => window.clearTimeout(timeoutId);
  }, [dismissAchievement, view]);

  if (!view) return null;

  return (
    <aside className="achievement-toast" role="status" aria-live="polite" aria-atomic="true" key={view.id}>
      <span className="achievement-toast__star" aria-hidden="true">★</span>
      <div>
        <span>Achievement unlocked</span>
        <strong>{view.title}</strong>
        <p>{view.description}</p>
      </div>
      <button type="button" aria-label="Dismiss achievement" onClick={dismissAchievement}>×</button>
    </aside>
  );
}
