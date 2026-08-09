import { useEffect, useState } from "react";
import { initializeDailyQuests, useQuestStore } from "../game/questStore";
import { BackgroundMusic } from "./BackgroundMusic";

function createClockState(now = new Date()) {
  return {
    date: now.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: now.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

export function TopRightHUD() {
  const coins = useQuestStore((state) => state.coins);
  const [clock, setClock] = useState(() => createClockState());

  useEffect(() => {
    initializeDailyQuests();

    const updateClock = () => {
      const now = new Date();
      setClock(createClockState(now));
      initializeDailyQuests(now);
    };

    const intervalId = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <aside className="top-right-hud" aria-label="Daily status">
      <div className="top-right-hud__date">
        <span>{clock.date}</span>
        <strong>{clock.time}</strong>
      </div>
      <div className="top-right-hud__coins" aria-label={`${coins} coins`}>
        <span aria-hidden="true">Coin</span>
        <strong>{coins}</strong>
      </div>
      <BackgroundMusic />
    </aside>
  );
}
