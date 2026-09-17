import { WelcomeProject } from './WelcomeProject';
import { getWelcomeReadiness, WELCOME_CENTER } from '../game/welcomeProject';
import { useStickerPlacementStore } from '../game/stickerPlacementStore';
import { useState } from 'react';
import { useTownProgressStore } from '../game/townProgressStore';
import { useQuestStore } from '../game/questStore';
import { useEditorStore } from '../editor/editorStore';
import { useEnvironmentStore } from '../store/environmentStore';
import { getPicnicReadiness } from '../game/picnicProject';
import { getCampReadiness, MAIN_QUEST_REWARDS, type MainQuestId } from '../game/campProject';
import { PicnicProject } from './PicnicProject';
import { CampProject, giveCampKit } from './CampProject';
import { guideTo } from './QuestDirections';
import { useQuestDirections } from '../game/questDirections';

export function QuestJournal() {
  const state = useTownProgressStore();
  const stickers = useStickerPlacementStore(s => s.placements);
  const destination = useQuestDirections(s => s.destination);
  const rewards = useQuestStore(s => s.mainQuestRewards);
  const objects = useEditorStore(s => s.objects);
  const pendingId = useEditorStore(s => s.pendingPurchase?.id);
  const building = useEditorStore(s => s.mode === 'build');
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<'active' | 'memories'>('active');
  const picnicDone = state.picnic.stage === 'complete', campDone = state.camp.stage === 'complete', welcomeDone = state.welcome.stage === 'complete';
  const memories: MainQuestId[] = picnicDone ? campDone ? welcomeDone ? ['picnic', 'camp', 'welcome'] : ['picnic', 'camp'] : ['picnic'] : [];
  const unclaimed = memories.filter(id => !rewards.includes(id)).length;
  return <section className="picnic-project" aria-label="Quest journal">
    <button className="daily-quest-panel__header picnic-project__heading" type="button" aria-expanded={expanded && !building} aria-controls="quest-journal-content" onClick={() => setExpanded(!expanded)}>
      <div><span>Quests & Memories</span><small>{welcomeDone ? 'Three places you brought to life' : campDone ? 'More Than a Business' : picnicDone ? 'A Night at Camp' : 'Mallow’s first picnic'}</small></div>
      <span className="daily-quest-panel__summary"><strong>{unclaimed ? `+${unclaimed}` : memories.length}</strong><span aria-hidden="true">{expanded && !building ? '▴' : '▾'}</span></span>
    </button>
    {expanded && !building ? <>
      <div className="quest-tabs" role="tablist" aria-label="Quest pages" onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'active' : event.key === 'End' ? 'memories' : tab === 'active' ? 'memories' : 'active';
        setTab(next);
        document.getElementById(next === 'active' ? 'active-quests-tab' : 'memories-tab')?.focus();
      }}>
        <button id="active-quests-tab" role="tab" tabIndex={tab === 'active' ? 0 : -1} aria-selected={tab === 'active'} aria-controls="quest-journal-content" onClick={() => setTab('active')}>Main Quest</button>
        <button id="memories-tab" role="tab" tabIndex={tab === 'memories' ? 0 : -1} aria-selected={tab === 'memories'} aria-controls="quest-journal-content" onClick={() => setTab('memories')}>Memories ({memories.length}){unclaimed ? ' · Reward' : ''}</button>
      </div>
      <div id="quest-journal-content" className="picnic-project__body" role="tabpanel" aria-labelledby={tab === 'active' ? 'active-quests-tab' : 'memories-tab'}>
        {tab === 'active' ? welcomeDone ? <p>All three chapters are complete! Open Memories for rewards and visits.</p> : campDone ? <WelcomeProject /> : picnicDone ? <CampProject embedded /> : <PicnicProject embedded /> : <>
          {!memories.length ? <p>Your completed chapters will appear here.</p> : null}
          {memories.map(id => {
            const camp = id === 'camp', welcome = id === 'welcome';
            const ready = welcome ? getWelcomeReadiness(state.welcome, objects, stickers, pendingId).ready : camp ? getCampReadiness(state.camp, objects, pendingId).ready : getPicnicReadiness(state.picnic, objects, pendingId).ready;
            const guests = welcome ? 'Business Man & Town Officer' : camp ? 'Fern & Mina' : 'Mallow & Puff';
            const showWay = () => guideTo({ scene: camp ? 'campArea' : 'town', position: welcome ? WELCOME_CENTER : camp ? [0, 0, -1] : state.picnic.spot!, label: welcome ? 'the welcome corner' : camp ? 'your camp gathering' : 'your picnic spot' });
            return <article className="daily-quest memory-card" key={id}>
              <span className="memory-chapter">Chapter {welcome ? '3' : camp ? '2' : '1'} · Completed</span>
              <h2>{welcome ? 'More Than a Business' : camp ? 'A Night at Camp' : 'Mallow’s first picnic'}</h2>
              <p>{welcome ? 'An old photograph, your sticker, and a place where neighbours feel welcome.' : camp ? 'A quiet corner where Fern and Mina can relax after work.' : 'A meadow picnic where Mallow and Puff can spend time together.'}</p>
              <span className="daily-quest__reward">{MAIN_QUEST_REWARDS[id]} coins · {rewards.includes(id) ? 'Claimed' : 'Ready to claim'}</span>
              <div className="picnic-project__actions">
                {!rewards.includes(id) ? <button onClick={() => state.claimMainReward(id)}>Claim {MAIN_QUEST_REWARDS[id]} coins</button> : null}
                <button onClick={showWay}>{destination?.scene === (camp ? 'campArea' : 'town') && destination.label === (welcome ? 'the welcome corner' : camp ? 'your camp gathering' : 'your picnic spot') ? 'Stop guide' : 'Show way'}</button>
                {camp ? <button onClick={() => { giveCampKit(); useEditorStore.getState().setBuildPanel('inventory'); }}>Get camp furnishings</button> : null}
                {state.gatherings[id] ? <button onClick={() => state.setGathering(id, false)}>Send {guests} home</button> : <button disabled={!ready} onClick={() => { state.setGathering(id, true); if (camp) useEnvironmentStore.getState().setMode('evening'); showWay(); }}>Invite {guests} again</button>}
              </div>
              <p>{state.gatherings[id] ? `${guests} are invited. End the visit whenever you like.` : `${guests} are back ${welcome ? 'inside Main Town' : camp ? 'at their shops' : 'at the barn'}. Your chapter stays complete.`}</p>
              {!ready ? <p>Restore the {welcome ? 'sticker and purchased decoration' : camp ? 'lounge chair and blue flower planter' : 'seat and greenery'} to welcome guests again.</p> : null}
            </article>;
          })}
        </>}
      </div>
    </> : null}
  </section>;
}
