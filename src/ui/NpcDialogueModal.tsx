import { useEffect, useRef, useState } from "react";
import { playSound } from "../audio/soundManager";
import { npcAnimalsById } from "../data/npcAnimals";
import { getTodayDateKey } from "../game/questStore";
import { getFriendshipLevel, useNpcFriendshipStore, type NpcTalkResult } from "../game/npcFriendshipStore";
import { useStickerCollectionStore } from "../game/stickerCollectionStore";

export function NpcDialogueModal({ npcId }: { npcId: string }) {
  const npc = npcAnimalsById[npcId];
  const currentEntry = useNpcFriendshipStore((state) => state.byNpcId[npcId]);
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

  return (
    <div className="npc-dialogue">
      <div className="npc-dialogue__heading">
        <span className="npc-dialogue__portrait" aria-hidden="true">{npc.species.slice(0, 1).toUpperCase()}</span>
        <div><strong>{npc.name}</strong><span>{npc.role}</span></div>
      </div>
      <blockquote>{dialogue}</blockquote>
      <div className="friendship-meter" aria-label={`Friendship level ${level}, ${entry.points} points`}>
        <div><span>Friendship level {level}</span><strong>{entry.points}/5</strong></div>
        <progress max={5} value={Math.min(entry.points, 5)} />
      </div>
      {result?.increased ? <p className="feature-feedback feature-feedback--heart">Friendship increased +1</p> : null}
      {result && !result.increased ? <p className="feature-feedback">Already talked today. Come back tomorrow!</p> : null}
      {rewardLabel ? <p className="feature-reward">Unlocked: {rewardLabel}</p> : null}
      {entry.points >= 5 ? <p className="feature-reward">Level 5 special dialogue unlocked.</p> : null}
    </div>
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
