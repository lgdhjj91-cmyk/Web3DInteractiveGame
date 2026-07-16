import { useEffect } from "react";
import { getDailyMessage } from "../data/dailyMessages";
import { useDailyMessageStore } from "../game/dailyMessageStore";

export function DailyMailModal() {
  const markRead = useDailyMessageStore((state) => state.markRead);
  useEffect(() => { markRead(); }, [markRead]);
  return <div className="daily-paper"><span>To: Plaza Builder</span><p>{getDailyMessage()}</p><small>Delivered fresh for today</small></div>;
}

