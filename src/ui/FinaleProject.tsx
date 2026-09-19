import { useState } from 'react';
import { getFinaleReadiness } from '../game/finaleProject';
import { useTownProgressStore } from '../game/townProgressStore';
import { useQuestStore } from '../game/questStore';
import { useEditorStore } from '../editor/editorStore';
import { useGameStore } from '../store/gameStore';
import { useEnvironmentStore } from '../store/environmentStore';
import { guideTo } from './QuestDirections';
import { MAIN_QUEST_REWARDS } from '../game/campProject';
import { townHotspotPositions } from '../data/townLayout';

const STAR_POSITION: [number, number, number] = [24.5, 0, 52];
const ROOM_ENTRY_POSITION: [number, number, number] = [
  townHotspotPositions.house[0],
  townHotspotPositions.house[1],
  townHotspotPositions.house[2],
];
const KEEPSAKE_STAND_POSITION: [number, number, number] = [-0.6, 0, 0.5];

export function FinaleProject({ embedded = false }: { embedded?: boolean }) {
  const finale = useTownProgressStore(s => s.finale);
  const rewards = useQuestStore(s => s.mainQuestRewards);
  const building = useEditorStore(s => s.mode === 'build');
  const scene = useGameStore(s => s.activeScene);
  const environmentMode = useEnvironmentStore(s => s.mode);
  const [expanded, setExpanded] = useState(false);
  const readiness = getFinaleReadiness(finale);
  const complete = finale.stage === 'complete';
  const claimed = rewards.includes('finale');

  const setNight = () => {
    useEnvironmentStore.getState().setMode('night');
  };

  const goToStar = () => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'town', position: STAR_POSITION, label: 'the Starlight Keepsake at the train station' });
  };

  const goToRoom = () => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'town', position: ROOM_ENTRY_POSITION, label: 'your home entrance' });
  };

  const goToKeepsakeStand = () => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'room', position: KEEPSAKE_STAND_POSITION, label: 'the keepsake display stand' });
  };

  const accept = () => {
    if (!useTownProgressStore.getState().acceptFinale()) return;
    setNight();
    goToStar();
  };

  const checklist = [
    {
      done: environmentMode === 'night',
      title: 'Set the town to night',
      hint: 'The Starlight Keepsake only glows under the night sky. Switch to night mode.',
      action: setNight,
      actionLabel: 'Turn to Night',
    },
    {
      done: readiness.starCollected,
      title: 'Find the glowing Starlight Keepsake',
      hint: 'Walk to the train station platform and collect the glowing star.',
      action: goToStar,
      actionLabel: 'Show way to train station',
    },
    {
      done: readiness.roomDecorated,
      title: 'Place the keepsake in your room',
      hint: 'Go home and interact with the keepsake display stand inside your room.',
      action: scene === 'room' ? goToKeepsakeStand : goToRoom,
      actionLabel: scene === 'room' ? 'Show display stand' : 'Show way home',
    },
  ];

  const doneCount = [readiness.starCollected, readiness.roomDecorated].filter(Boolean).length;

  const content = <>
    <p className="daily-quest__reward">Chapter 5 · Reward: {MAIN_QUEST_REWARDS.finale} coins{claimed ? ' · Claimed' : ''}</p>

    {finale.stage === 'available' ? <>
      <p>The town feels alive now. Mallow, Fern, the neighbours — everyone came together because of you. They say a fallen star has landed near the train station, glowing only at night, as if waiting for you. Will you find it and bring it home?</p>
      <div className="picnic-project__actions">
        <button type="button" className="picnic-project__primary" onClick={accept}>Begin the final chapter</button>
      </div>
    </> : <>
      <p>{complete
        ? 'The Starlight Keepsake glows softly in your room — a permanent memory of everything you built together.'
        : 'A celestial star has landed near the train station. Find it under the night sky and bring it home to your room.'
      }</p>
      <ul className="picnic-project__checklist" aria-label="Final chapter steps">
        {checklist.map(item => (
          <li className={`daily-quest${item.done ? ' is-complete' : ''}`} key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.done ? 'Done!' : item.hint}</p>
            <span className="daily-quest__progress">{item.done ? '1/1' : '0/1'}</span>
          </li>
        ))}
      </ul>
      <div className="picnic-project__actions">
        {!readiness.starCollected
          ? <button type="button" onClick={goToStar}>Show way to train station</button>
          : null}
        {readiness.starCollected && !readiness.roomDecorated
          ? <button type="button" onClick={scene === 'room' ? goToKeepsakeStand : goToRoom}>
              {scene === 'room' ? 'Show display stand' : 'Show way home'}
            </button>
          : null}
        {environmentMode !== 'night'
          ? <button type="button" onClick={setNight}>Turn to Night 🌙</button>
          : null}
        {complete && !claimed
          ? <button type="button" className="picnic-project__primary" onClick={() => useTownProgressStore.getState().claimMainReward('finale')}>
              Claim {MAIN_QUEST_REWARDS.finale} coins
            </button>
          : null}
      </div>
      {complete
        ? <p>The Starlight Keepsake chapter is complete. Check Memories to revisit this chapter.</p>
        : null}
    </>}
  </>;

  if (embedded) return <>{content}</>;
  return (
    <section className="picnic-project" aria-label="Final chapter main quest">
      <button type="button" className="daily-quest-panel__header picnic-project__heading" aria-expanded={expanded && !building} aria-controls="finale-project-content" onClick={() => setExpanded(!expanded)}>
        <div><span>{complete ? 'Town Memories' : 'Main Quest'}</span><small>The Starlight Keepsake</small></div>
        <span className="daily-quest-panel__summary"><strong>{doneCount}/2</strong><span aria-hidden="true">{expanded && !building ? '▴' : '▾'}</span></span>
      </button>
      {expanded && !building ? <div id="finale-project-content" className="picnic-project__body">{content}</div> : null}
    </section>
  );
}
