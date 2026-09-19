import { useState } from 'react';
import { getConcertReadiness, CONCERT_HOUSE_POSITIONS } from '../game/concertProject';
import { useTownProgressStore } from '../game/townProgressStore';
import { useQuestStore } from '../game/questStore';
import { useEditorStore } from '../editor/editorStore';
import { useGameStore } from '../store/gameStore';
import { guideTo } from './QuestDirections';
import { MAIN_QUEST_REWARDS } from '../game/campProject';

export function ConcertProject({ dialogue = false, embedded = false }: { dialogue?: boolean; embedded?: boolean }) {
  const concert = useTownProgressStore(s => s.concert);
  const rewards = useQuestStore(s => s.mainQuestRewards);
  const building = useEditorStore(s => s.mode === 'build');
  const scene = useGameStore(s => s.activeScene);
  const [expanded, setExpanded] = useState(false);
  const readiness = getConcertReadiness(concert);
  const complete = concert.stage === 'complete';

  const visiting = useTownProgressStore(s => s.gatherings.welcome);

  const visitPiano = () => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'town', position: [26.1, 0, 14.5], label: 'the street piano' });
  };
  const visitHouse = (color: 'red' | 'blue' | 'yellow') => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'town', position: [...CONCERT_HOUSE_POSITIONS[color]], label: `the ${color} house` });
  };
  const visitBusinessMan = () => {
    useEditorStore.getState().setMode('walk');
    if (visiting) {
      guideTo({ scene: 'town', position: [4.3, 0, -6], label: 'the businessman at the welcome corner' });
    } else {
      guideTo({ scene: 'tentRoom', position: [-1, 0.4, 5], label: 'the businessman' });
    }
  };

  const accept = () => {
    if (!useTownProgressStore.getState().acceptConcert()) return;
    visitPiano();
  };

  const doComplete = () => {
    if (!complete && !useTownProgressStore.getState().completeConcert()) return;
    visitPiano();
  };

  const checklist = [
    { done: readiness.redHouse, title: 'Knock on the Red House door', hint: 'Walk to House 1Room Pink (red-roof house) and press E to knock.', onShow: () => visitHouse('red') },
    { done: readiness.blueHouse, title: 'Knock on the Blue House door', hint: 'Walk to House 1Room Blue (blue-roof house) and press E to knock.', onShow: () => visitHouse('blue') },
    { done: readiness.yellowHouse, title: 'Knock on the Yellow House door', hint: 'Walk to House 1Room Yellow (yellow-roof house) and press E to knock.', onShow: () => visitHouse('yellow') },
    { done: readiness.concertPlayed, title: 'Play a concert at the street piano', hint: 'Walk to the piano on the shopping street, press E, then complete a "Play along" song challenge.', onShow: visitPiano },
  ];

  const doneCount = [readiness.redHouse, readiness.blueHouse, readiness.yellowHouse, readiness.concertPlayed].filter(Boolean).length;

  const content = <>
    <p className="daily-quest__reward">Chapter 4 · Reward: {MAIN_QUEST_REWARDS.concert} coins{rewards.includes('concert') ? ' · Claimed' : ''}</p>

    {concert.stage === 'available' ? <>
      <p>The Business Man: "When I first opened here, someone played piano on the street every Saturday. The families from the red, blue, and yellow houses would all come out to listen. Could you bring that back?"</p>
      <p>Knock on all three coloured house doors to invite the families, then play a full song on the street piano.</p>
      {dialogue ? (
        <button type="button" onClick={accept}>Let's organise the street concert</button>
      ) : (
        <div className="picnic-project__actions">
          <button type="button" onClick={visitBusinessMan}>
            {visiting ? 'Show way to businessman outside' : 'Show way to the businessman'}
          </button>
          {visiting ? (
            <button
              type="button"
              onClick={() => useTownProgressStore.getState().setGathering('welcome', false)}
            >
              Return Business Man to Main Town Room
            </button>
          ) : null}
        </div>
      )}
    </> : <>
      <p>{complete
        ? 'Music filled the street. All three families came out to listen — something the town had not felt in years.'
        : 'Invite the three house families, then play a full song on the street piano to complete the concert.'}</p>
      <ul className="picnic-project__checklist" aria-label="Concert preparations">
        {checklist.map(item => (
          <li className={`daily-quest${item.done ? ' is-complete' : ''}`} key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.done ? 'Invited! They will be there.' : item.hint}</p>
            <span className="daily-quest__progress">{item.done ? '1/1' : '0/1'}</span>
          </li>
        ))}
      </ul>
      <div className="picnic-project__actions">
        {!readiness.redHouse ? <button type="button" onClick={() => visitHouse('red')}>Show way to Red House</button> : null}
        {!readiness.blueHouse ? <button type="button" onClick={() => visitHouse('blue')}>Show way to Blue House</button> : null}
        {!readiness.yellowHouse ? <button type="button" onClick={() => visitHouse('yellow')}>Show way to Yellow House</button> : null}
        <button type="button" onClick={visitPiano}>Show way to piano</button>
        {scene === 'town' && readiness.ready && !complete
          ? <button className="picnic-project__primary" type="button" onClick={doComplete}>Complete Chapter 4</button>
          : null}
        {complete && !rewards.includes('concert')
          ? <button type="button" onClick={() => useTownProgressStore.getState().claimMainReward('concert')}>Claim {MAIN_QUEST_REWARDS.concert} coins</button>
          : null}
      </div>
      <p>{complete
        ? 'The street concert is a success. Check Memories to revisit this chapter.'
        : 'Visit all three houses first, then play a full "Play along" song at the street piano.'}</p>
    </>}
  </>;

  if (dialogue) return <section className="picnic-project picnic-project--dialogue"><h2>A Song for the Neighbourhood</h2>{content}</section>;
  if (embedded) return <>{content}</>;
  return (
    <section className="picnic-project" aria-label="Main quest">
      <button type="button" className="daily-quest-panel__header picnic-project__heading" aria-expanded={expanded && !building} aria-controls="concert-project-content" onClick={() => setExpanded(!expanded)}>
        <div><span>{complete ? 'Town Memories' : 'Main Quest'}</span><small>A Song for the Neighbourhood</small></div>
        <span className="daily-quest-panel__summary"><strong>{doneCount}/4</strong><span aria-hidden="true">{expanded && !building ? '▴' : '▾'}</span></span>
      </button>
      {expanded && !building ? <div id="concert-project-content" className="picnic-project__body">{content}</div> : null}
    </section>
  );
}
