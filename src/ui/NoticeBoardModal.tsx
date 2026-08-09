import { getDailyQuote } from "../data/dailyQuotes";

export function NoticeBoardModal() {
  return <div className="daily-paper daily-paper--notice"><span>Today's little note</span><blockquote>{getDailyQuote()}</blockquote><small>Pin something kind to your day.</small></div>;
}

