import { WelcomeProject } from './WelcomeProject';
import { useMemo, useState } from "react";
import { CampProject } from './CampProject';
import { ConcertProject } from './ConcertProject';
import { townServicesByHotspotId, townServicesById, type TownServiceId } from "../data/townServices.ts";
import { getTodayDateKey, recordQuestEvent, useQuestStore } from "../game/questStore.ts";
import { useTownProgressStore } from "../game/townProgressStore.ts";
import {
  answerTownServiceChallenge,
  createTownServiceFlowState,
  selectTownServiceReply,
  startTownServiceChallenge,
} from "./townServiceFlow.ts";
import { getTownServiceDailyChallenge } from "../data/townServices.ts";

export function TownServiceModal({ hotspotId, serviceId }: { hotspotId: string; serviceId?: TownServiceId }) {
  const service = serviceId ? townServicesById[serviceId] : townServicesByHotspotId[hotspotId];
  const [flow, setFlow] = useState(createTownServiceFlowState);
  const [dailyRewardEarned, setDailyRewardEarned] = useState<boolean | null>(null);
  const completeService = useTownProgressStore((state) => state.completeService);
  const totalStamps = useTownProgressStore((state) => state.totalStamps);
  const picnic = useTownProgressStore(state => state.picnic);
  const camp = useTownProgressStore(state => state.camp);
  const welcome = useTownProgressStore(state => state.welcome);
  const awardCoins = useQuestStore((state) => state.awardCoins);
  const challenge = useMemo(
    () => service ? getTownServiceDailyChallenge(service.id, getTodayDateKey()) : null,
    [service],
  );

  if (!service || !challenge) return <p>This shop is taking a quiet break.</p>;

  const handleChoice = (choiceId: string) => {
    const nextFlow = answerTownServiceChallenge(flow, challenge, choiceId);
    if (nextFlow.stage === "complete" && flow.stage !== "complete") {
      const result = completeService(service.id);
      setDailyRewardEarned(result.rewarded);
      if (result.rewarded) {
        awardCoins(1);
        recordQuestEvent("COMPLETE_TOWN_SERVICE", 1, { id: service.id });
      }
    }
    setFlow(nextFlow);
  };

  return (
    <div className="town-service">
      {service.id === 'business-advice' ? (
        welcome.stage === 'complete' ? <ConcertProject dialogue /> : <WelcomeProject dialogue />
      ) : null}
      {service.id === 'garden' && picnic.stage === 'complete' ? <CampProject dialogue /> : null}
      {service.id === 'coffee' && camp.stage === 'planning' ? <p className="picnic-project__memory">{camp.supplies ? 'Mina: Our camp drinks are packed. Invite Fern and me when the lounge chair and blue flower planter are ready!' : 'Mina: An evening at camp with Fern? Help with one order and I’ll pack our drinks, even if you already helped today.'}</p> : null}
      {service.id === 'coffee' && picnic.stage === 'planning' ? <p className="picnic-project__memory">{picnic.refreshments
        ? 'Mina: The picnic drinks are packed. Take them back to your meadow spot!'
        : 'Mina: A picnic for Mallow and Puff? Help me with one order and I’ll pack drinks for you. You can do this even if you already helped today.'}</p> : null}
      <div className="town-service__worker">
        <span className="town-service__portrait" aria-hidden="true">{service.characterName.slice(0, 1)}</span>
        <div><strong>{service.characterName}</strong><span>{service.role}</span></div>
        <span className="town-service__stamp-count">{totalStamps} stamps</span>
      </div>

      {flow.stage === "greeting" ? (
        <>
          <blockquote>{service.greeting}</blockquote>
          <div className="town-service__replies" aria-label="Conversation replies">
            {service.replies.map((reply) => (
              <button key={reply.id} type="button" onClick={() => setFlow(selectTownServiceReply(flow, service, reply.id))}>
                {reply.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {flow.stage === "briefing" ? (
        <>
          <p className="town-service__feedback" aria-live="polite">{flow.feedback}</p>
          <button className="modal-action town-service__primary" type="button" onClick={() => setFlow(startTownServiceChallenge(flow))}>
            {service.taskLabel}
          </button>
        </>
      ) : null}

      {flow.stage === "challenge" ? (
        <section className="town-service__challenge" aria-labelledby="town-service-challenge">
          <p className="town-service__eyeline">Today's helper task</p>
          <h2 id="town-service-challenge">{challenge.prompt}</h2>
          <div className="town-service__choices">
            {challenge.choices.map((option) => (
              <button key={option.id} type="button" onClick={() => handleChoice(option.id)}>{option.label}</button>
            ))}
          </div>
        </section>
      ) : null}

      {flow.stage === "retry" ? (
        <div className="town-service__result town-service__result--retry" aria-live="polite">
          <strong>Good try</strong>
          <p>{flow.feedback}</p>
          <button type="button" onClick={() => setFlow(startTownServiceChallenge(flow))}>Try again</button>
        </div>
      ) : null}

      {flow.stage === "complete" ? (
        <div className="town-service__result town-service__result--complete" aria-live="polite">
          <strong>Task complete</strong>
          <p>{flow.feedback}</p>
          {dailyRewardEarned ? <p className="town-service__reward">Passport stamp +1 · Town coin +1</p> : null}
          {dailyRewardEarned === false ? <p className="town-service__reward">Practice complete · Today's reward was already collected</p> : null}
        </div>
      ) : null}
    </div>
  );
}
