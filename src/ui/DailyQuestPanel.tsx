import { useState } from "react";
import { dailyQuestDefinitionsById } from "../data/questDefinitions.ts";
import { useQuestStore } from "../game/questStore";
import { playSound } from "../audio/soundManager";

export function DailyQuestPanel() {
  const [isExpanded, setIsExpanded] = useState(() =>
    typeof window === "undefined" || !window.matchMedia("(hover: none), (max-width: 760px)").matches
  );
  const dailyQuestDate = useQuestStore((state) => state.dailyQuestDate);
  const selectedQuestIds = useQuestStore((state) => state.selectedQuestIds);
  const progressByQuestId = useQuestStore((state) => state.progressByQuestId);
  const claimedByQuestId = useQuestStore((state) => state.claimedByQuestId);
  const dailyQuestRerollUsed = useQuestStore((state) => state.dailyQuestRerollUsed);
  const claimQuestReward = useQuestStore((state) => state.claimQuestReward);
  const resetDailyQuests = useQuestStore((state) => state.resetDailyQuests);

  return (
    <section className={`daily-quest-panel${isExpanded ? " is-expanded" : ""}`} aria-label="Daily quests">
      <button
        className="daily-quest-panel__header"
        type="button"
        aria-expanded={isExpanded}
        aria-controls="daily-quest-panel-content"
        onClick={() => setIsExpanded((expanded) => !expanded)}
      >
        <div>
          <span>Daily Quests</span>
          <small>{dailyQuestDate || "Today"}</small>
        </div>
        <span className="daily-quest-panel__summary"><strong>3</strong><span aria-hidden="true">{isExpanded ? "▴" : "▾"}</span></span>
      </button>
      <div className="daily-quest-panel__content" id="daily-quest-panel-content">
        <button className="daily-quest-panel__reset" type="button" disabled={dailyQuestRerollUsed} onClick={() => resetDailyQuests()}>
          {dailyQuestRerollUsed ? "Reset used" : "Reset quests"}
        </button>
        <div className="daily-quest-list">
          {selectedQuestIds.map((questId) => {
            const quest = dailyQuestDefinitionsById[questId];
            if (!quest) {
              return null;
            }

            const progress = Math.min(progressByQuestId[questId] ?? 0, quest.target);
            const isComplete = progress >= quest.target;
            const isClaimed = claimedByQuestId[questId] === true;

            return (
              <article className={`daily-quest${isComplete ? " is-complete" : ""}`} key={quest.id}>
                <div className="daily-quest__body">
                  <div>
                    <h2>{quest.title}</h2>
                    <p>{quest.description}</p>
                  </div>
                  <span className="daily-quest__reward">+{quest.rewardCoins}</span>
                </div>
                <div className="daily-quest__footer">
                  <span className="daily-quest__progress">
                    {progress}/{quest.target}
                  </span>
                  {isClaimed ? <strong className="daily-quest__claimed">Claimed</strong> : null}
                  {isComplete && !isClaimed ? (
                    <button type="button" onClick={() => { claimQuestReward(quest.id); playSound("questComplete"); }}>
                      Claim
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
