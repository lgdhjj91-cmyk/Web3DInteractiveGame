import { useEffect, useRef, useState } from "react";
import { playSound } from "../audio/soundManager";
import { npcAnimalsById } from "../data/npcAnimals";
import { getTodayDateKey, recordQuestEvent, useQuestStore } from "../game/questStore";
import { getFriendshipLevel, useNpcFriendshipStore, type NpcTalkResult } from "../game/npcFriendshipStore";
import { useStickerCollectionStore } from "../game/stickerCollectionStore";
import { useTownProgressStore } from "../game/townProgressStore";
import { getAnimalErrandClaimReward, getAnimalErrandView } from "./animalErrandUi";
import { PicnicProject } from './PicnicProject';
import { ConcertProject } from './ConcertProject';

export function NpcDialogueModal({ npcId }: { npcId: string }) {
  const npc = npcAnimalsById[npcId];
  const currentEntry = useNpcFriendshipStore((state) => state.byNpcId[npcId]);
  const picnic = useTownProgressStore(state => state.picnic);
  const welcome = useTownProgressStore(state => state.welcome);
  const concert = useTownProgressStore(state => state.concert);
  const [result, setResult] = useState<NpcTalkResult | null>(null);
  const didTalkRef = useRef(false);

  useEffect(() => {
    if (!npc || didTalkRef.current) return;
    didTalkRef.current = true;
    const talkResult = useNpcFriendshipStore.getState().talkToNpc(npcId);
    setResult(talkResult);
    if (talkResult.increased) playSound("friendship");
    for (const rewardId of talkResult.unlockedRewardIds) {
      if (rewardId.startsWith("sticker-")) useStickerCollectionStore.getState().collectSticker(rewardId);
    }
  }, [npc, npcId]);

  if (!npc) return <p>This animal is taking a quiet nap.</p>;
  const entry = result?.state.byNpcId[npcId] ?? currentEntry ?? { points: 0, lastTalkDate: "" };
  const level = getFriendshipLevel(entry.points);
  const dialogue = chooseDialogue(npcId, entry.points);
  const rewardLabel = result?.unlockedRewardIds.map((id) => npc.unlockRewards.find((reward) => reward.id === id)?.label).filter(Boolean).join(", ");
  const isBusinessMan = npcId === 'main-town-business-man';

  return (
    <div className="npc-dialogue">
      <div className="npc-dialogue__heading">
        <span className="npc-dialogue__portrait" aria-hidden="true">{npc.species.slice(0, 1).toUpperCase()}</span>
        <div><strong>{npc.name}</strong><span>{npc.role}</span></div>
      </div>
      <blockquote>{picnic.stage === 'complete' && npcId === 'animal-cow' ? 'Remember when this was just a patch of grass? Now Puff and I have a place to share our afternoons. You made that happen.'
        : picnic.stage === 'complete' && npcId === 'animal-sheep' ? 'I used to eat by myself. Mallow saved me a place at the picnic you made. Stay a little while?'
        : isBusinessMan && welcome.stage === 'complete' && concert.stage !== 'complete' ? 'When I first opened here, someone played piano on the street every Saturday. The red, blue, and yellow house families would all come out to listen. Could you bring that back?'
        : isBusinessMan && concert.stage === 'complete' ? "I haven't heard music like that in years. All three families came out. Thank you — you gave this street something it was missing."
        : dialogue}</blockquote>
      <div className="friendship-meter" aria-label={`Friendship level ${level}, ${entry.points} points`}>
        <div><span>Friendship level {level}</span><strong>{entry.points}/5</strong></div>
        <progress max={5} value={Math.min(entry.points, 5)} />
      </div>
      {result?.increased ? <p className="feature-feedback feature-feedback--heart">Friendship increased +1</p> : null}
      {result && !result.increased ? <p className="feature-feedback">Already talked today. Come back tomorrow!</p> : null}
      {rewardLabel ? <p className="feature-reward">Unlocked: {rewardLabel}</p> : null}
      {entry.points >= 5 ? <p className="feature-reward">Level 5 special dialogue unlocked.</p> : null}
      {npcId === 'animal-cow' ? <PicnicProject dialogue /> : null}
      {isBusinessMan && welcome.stage === 'complete' ? <ConcertProject dialogue /> : null}
      {npcId !== 'animal-cow' || picnic.stage === 'complete' ? <AnimalErrandPanel npcId={npcId} /> : null}
    </div>
  );
}

function AnimalErrandPanel({ npcId }: { npcId: string }) {
  const animalErrandsByNpcId = useTownProgressStore((state) => state.animalErrandsByNpcId);
  const acceptAnimalErrand = useTownProgressStore((state) => state.acceptAnimalErrand);
  const claimAnimalErrand = useTownProgressStore((state) => state.claimAnimalErrand);
  const awardCoins = useQuestStore((state) => state.awardCoins);
  const view = getAnimalErrandView({ animalErrandsByNpcId }, npcId);

  if (!view) return null;

  const handleClaim = () => {
    const result = claimAnimalErrand(npcId);
    const reward = getAnimalErrandClaimReward(result.rewarded === true, npcId);
    if (reward.coins > 0) awardCoins(reward.coins);
    if (reward.questEvent) {
      recordQuestEvent(reward.questEvent.type, reward.questEvent.amount, reward.questEvent.metadata);
    }
  };

  return (
    <section className={`animal-errand animal-errand--${view.status}`} aria-live="polite">
      <div className="animal-errand__heading">
        <span aria-hidden="true">{view.status === "claimed" ? "★" : "↗"}</span>
        <div><strong>{view.title}</strong><small>{view.status === "claimed" ? "Errand complete" : `Destination: ${view.destination}`}</small></div>
      </div>
      <p>{view.message}</p>
      {view.status === "available" ? (
        <button type="button" onClick={() => acceptAnimalErrand(npcId)}>Accept errand</button>
      ) : null}
      {view.status === "ready" ? (
        <button type="button" onClick={handleClaim}>Claim delivery reward</button>
      ) : null}
      {view.status === "claimed" ? <p className="animal-errand__reward">Reward collected · 2 town coins</p> : null}
    </section>
  );
}

function chooseDialogue(npcId: string, points: number) {
  const npc = npcAnimalsById[npcId];
  const level = getFriendshipLevel(points);
  const special = level === 1 ? undefined : npc.friendshipLevelDialogues[level];
  const pool = special?.length ? special : points > 0 ? npc.dailyDialoguePool : npc.defaultDialogues;
  const hash = Array.from(`${getTodayDateKey()}-${npcId}`).reduce((sum, value) => sum + value.charCodeAt(0), 0);
  return pool[hash % pool.length];
}
