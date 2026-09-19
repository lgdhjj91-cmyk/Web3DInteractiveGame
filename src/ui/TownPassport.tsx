import { townAchievements, townServices } from "../data/townServices.ts";
import { useTownProgressStore } from "../game/townProgressStore.ts";
import { getTownPassportSummary } from "./townServiceFlow.ts";

export function TownPassport() {
  const serviceProgressById = useTownProgressStore((state) => state.serviceProgressById);
  const totalStamps = useTownProgressStore((state) => state.totalStamps);
  const picnic = useTownProgressStore((state) => state.picnic);
  const animalErrandsByNpcId = useTownProgressStore((state) => state.animalErrandsByNpcId);
  const unlockedAchievementIds = useTownProgressStore((state) => state.unlockedAchievementIds);
  const summary = getTownPassportSummary({ welcome: useTownProgressStore.getState().welcome,
    picnic,
    concert: useTownProgressStore.getState().concert,
    finale: useTownProgressStore.getState().finale,
    gatherings: useTownProgressStore.getState().gatherings,
    camp: useTownProgressStore.getState().camp,
    serviceProgressById,
    totalStamps,
    animalErrandsByNpcId,
    unlockedAchievementIds,
    celebrationQueue: [],
  });

  return (
    <div className="town-passport">
      <div className="town-passport__summary">
        <div><strong>{summary.totalStamps}</strong><span>passport stamps</span></div>
        <div><strong>{summary.completedServiceCount}/{summary.totalServiceCount}</strong><span>places helped</span></div>
        <div><strong>{summary.claimedErrandCount}/{summary.totalErrandCount}</strong><span>animal errands</span></div>
      </div>
      <label className="town-passport__progress">
        <span>Town discovery</span>
        <progress max={summary.totalServiceCount} value={summary.completedServiceCount} />
      </label>

      <section className="town-passport__section">
        <h2>Service stamps</h2>
        <div className="town-passport__services">
          {townServices.map((service) => {
            const progress = serviceProgressById[service.id];
            return (
              <div className={progress ? "is-complete" : ""} key={service.id}>
                <span aria-hidden="true">{progress ? "✓" : "·"}</span>
                <p><strong>{service.name}</strong><small>{progress ? `${progress.completionCount} task${progress.completionCount === 1 ? "" : "s"} completed` : "Not stamped yet"}</small></p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="town-passport__section">
        <h2>Achievements</h2>
        <div className="town-passport__achievements">
          {townAchievements.map((achievement) => {
            const unlocked = unlockedAchievementIds.includes(achievement.id);
            return (
              <article className={unlocked ? "is-unlocked" : "is-locked"} key={achievement.id} aria-label={`${achievement.title}: ${unlocked ? "unlocked" : "locked"}`}>
                <span aria-hidden="true">{unlocked ? "★" : "☆"}</span>
                <div><strong>{achievement.title}</strong><p>{achievement.description}</p></div>
              </article>
            );
          })}
        </div>
      </section>

      <p className="town-passport__footer">Mayor Maple says: choose any task that sounds fun. Nothing here expires.</p>
    </div>
  );
}
