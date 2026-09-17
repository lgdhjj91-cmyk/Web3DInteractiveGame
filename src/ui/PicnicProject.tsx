import { CampProject } from './CampProject';
import { guideTo } from './QuestDirections';
import { useQuestStore } from '../game/questStore';
import { useEffect, useState } from 'react';
import { useTownProgressStore } from '../game/townProgressStore';
import { getPicnicReadiness, isPicnicSpot } from '../game/picnicProject';
import { useEditorStore } from '../editor/editorStore';
import { useGameStore } from '../store/gameStore';
import { getRuntimePlayerPosition } from '../game/runtimePlayerPosition';
import { getRuntimeAnimalPosition } from '../game/runtimeAnimalPositions';
import { worldToGameplayLocal, resolveGameplaySurfaces } from '../game/gameplaySurfaces';
import { applyAdminLayoutOverrides, useAdminLayoutStore } from '../store/adminLayoutStore';
import { townLayoutItems } from '../data/townLayout';
import { getInteriorNpcAdminTransform } from '../data/interiorNpcLayout';
import { playSound } from '../audio/soundManager';
import type { Vec3 } from '../types';

function visit(scene: 'town' | 'coffeeShop', position: Vec3) {
  useEditorStore.getState().setMode('walk');
  guideTo({ scene, position, label: scene === 'coffeeShop' ? 'Mina at Sunbeam Coffee' : 'the meadow picnic' });
}

export function PicnicProject({ dialogue = false, embedded = false }: { dialogue?: boolean; embedded?: boolean }) {
  const rewarded = useQuestStore(state => state.mainQuestRewards.includes('picnic'));
  const project = useTownProgressStore(state => state.picnic);
  const objects = useEditorStore(state => state.objects);
  const pendingId = useEditorStore(state => state.pendingPurchase?.id);
  const building = useEditorStore(state => state.mode === 'build');
  const scene = useGameStore(state => state.activeScene);
  const nearMallow = useGameStore(state => state.nearHotspotId === 'animal-cow');
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState('');
  const readiness = getPicnicReadiness(project, objects, pendingId);
  useEffect(() => setMessage(''), [project.stage, project.spot, project.refreshments, readiness.seating, readiness.greenery]);
  const complete = project.stage === 'complete';
  const available = project.stage === 'available';
  const step = available ? 'Mallow has an idea for the meadow.' : complete
    ? readiness.ready ? 'A little place you brought to life.' : 'Restore the seating and greenery for another visit.'
    : !project.spot ? 'Choose your picnic spot near the barn.'
    : !readiness.seating ? 'Next: place one bench or chair between the rings.'
    : !readiness.greenery ? 'Next: place one tree or plant between the rings.'
    : !project.refreshments ? 'Next: visit Mina and finish one café order for the drinks.' : 'Everything is ready. Invite your friends!';

  const accept = () => {
    if (!useTownProgressStore.getState().acceptPicnic()) return;
    useEditorStore.setState(state => ({ storedItems: {
      ...state.storedItems, bench: (state.storedItems.bench ?? 0) + 1, tree: (state.storedItems.tree ?? 0) + 1,
    } }));
    setMessage('Mallow put a free bench and tree in your inventory. You can use your own furniture too.');
  };

  const chooseHere = () => {
    const position: Vec3 = [...getRuntimePlayerPosition()];
    if (scene !== 'town' || !isPicnicSpot(position)) {
      setMessage('Walk onto the flat meadow near the barn, then choose this spot. Use Show way to meadow to get there.');
      return;
    }
    const townItems = applyAdminLayoutOverrides(townLayoutItems, useAdminLayoutStore.getState().content.overrides);
    const surfaces = resolveGameplaySurfaces([
      ...objects.filter(item => (item.scene ?? 'town') === 'town' && item.id !== pendingId),
      ...townItems.map(item => ({ ...item, metadata: item.metadata ?? {} })),
    ]);
    // Keep a clear patch for the blanket and the two guests.
    const crowded = surfaces.some(surface => {
      if (surface.center[1] + surface.height / 2 <= 0.15) return false;
      const [x, z] = worldToGameplayLocal([position[0], position[2]], [surface.center[0], surface.center[2]], surface.rotationY);
      return Math.abs(x) < surface.width / 2 + 2 && Math.abs(z) < surface.depth / 2 + 2;
    });
    if (crowded) { setMessage('This spot is a little crowded. Walk a few steps into open grass and try again.'); return; }
    useTownProgressStore.getState().choosePicnicSpot(position);
    setMessage('Your blanket is down! Place a bench or chair and a tree or plant inside the outer ring. Keep the blanket clear.');
  };

  const join = () => {
    if (!project.spot) return;
    if (!complete && !useTownProgressStore.getState().finishPicnic(objects, pendingId)) return;
    useTownProgressStore.getState().setGathering('picnic', true);
    playSound('questComplete');
    visit('town', [project.spot[0], 0, project.spot[2] + 5]);
    setMessage('Mallow and Puff have made themselves at home. Talk to them, sit nearby, or take a photo together.');
  };

  const content = <>
    <p className="daily-quest__reward">Chapter 1 · Reward: 10 coins{rewarded ? ' · Claimed' : ''}</p>
    {complete && !rewarded ? <button type="button" onClick={() => useTownProgressStore.getState().claimMainReward('picnic')}>Claim 10 coins</button> : null}
    <p>{available ? '“Puff and I always eat on our own. Could we make a little place to share tea? You choose how it looks.” — Mallow' : step}</p>
    {available ? dialogue
      ? <button type="button" onClick={accept}>Let’s make a picnic spot</button>
      : <button type="button" onClick={() => {
        if (nearMallow && scene === 'town') useGameStore.getState().openModal('animal-cow');
        else { const p = getRuntimeAnimalPosition('animal-cow') ?? [-34, 0, 24]; visit('town', [p[0], 0, p[2] + 2]); }
      }}>{nearMallow && scene === 'town' ? 'Talk to Mallow' : 'Show way to Mallow'}</button>
      : <>
        <ul className="picnic-project__checklist" aria-label="Picnic preparations">
          {[
            { done: !!project.spot, title: 'Choose a meadow spot', hint: project.spot ? 'Your blanket is ready.' : 'Visit the meadow and choose an open spot.' },
            { done: readiness.seating, title: 'Place 1 bench or chair', hint: readiness.seating ? 'Seat ready. No need to sit on it.' : readiness.seatingHint },
            { done: readiness.greenery, title: 'Place 1 tree or plant', hint: readiness.greenery ? 'Greenery ready.' : readiness.greeneryHint },
            { done: project.refreshments, title: 'Help Mina pack drinks', hint: project.refreshments ? 'Drinks packed.' : 'Visit Sunbeam Coffee, talk to Mina, and complete one order.' },
          ].map(item => <li key={item.title} className={`daily-quest${item.done ? ' is-complete' : ''}`}>
            <div className="daily-quest__body"><div><h2>{item.title}</h2><p>{item.hint}</p></div></div>
            <div className="daily-quest__footer"><span className="daily-quest__progress">{item.done ? '1/1' : '0/1'}</span>{item.done ? <span className="daily-quest__claimed">Ready</span> : null}</div>
          </li>)}
        </ul>
        <div className="picnic-project__actions">
          {!complete ? <button type="button" onClick={() => visit('town', [-40, 0, 18])}>Show way to meadow</button> : null}
          {!complete && !building ? <button type="button" onClick={chooseHere}>{project.spot ? 'Move blanket here' : 'Choose this spot'}</button> : null}
          {project.spot && !readiness.ready ? <button type="button" onClick={() => visit('town', [project.spot![0], 0, project.spot![2] + 5])}>Show way to picnic</button> : null}
          {project.spot && (!readiness.seating || !readiness.greenery) ? <button type="button" onClick={() => {
            if (scene !== 'town') { setMessage('Visit your picnic spot first, then open the inventory.'); return; }
            useGameStore.getState().closeModal();
            useEditorStore.getState().setBuildPanel('inventory');
          }}>Open inventory</button> : null}
          {!project.refreshments ? <button type="button" onClick={() => {
            const { position } = getInteriorNpcAdminTransform('coffee-shop-chef', useAdminLayoutStore.getState().content.overrides);
            visit('coffeeShop', [position[0], 0, position[2] + 1.5]);
          }}>Show way to Mina</button> : null}
          {readiness.ready ? <button className="picnic-project__primary" type="button" onClick={join}>{complete ? 'Join Mallow & Puff' : 'Invite Mallow & Puff'}</button> : null}
        </div>
        {!complete && project.spot ? <small>Each step ticks automatically when its item is placed correctly. After all four ticks, use Invite Mallow &amp; Puff. X only changes your sitting pose.</small> : null}
        {complete && readiness.ready ? <p className="picnic-project__memory">“It feels like our own little corner now.” Your first town memory is saved.</p> : null}
      </>}
    {message ? <p role="status">{message}</p> : null}
  </>;

  if (dialogue) return <section className="picnic-project picnic-project--dialogue" aria-label="Mallow’s picnic"><h2>Mallow’s first picnic</h2>{content}</section>;
  if (embedded) return <>{content}</>;
  if (complete) return <CampProject />;
  return <section className="picnic-project" aria-label="Main quest">
    <button type="button" className="daily-quest-panel__header picnic-project__heading" aria-expanded={expanded && !building} aria-controls="picnic-project-content" onClick={() => setExpanded(!expanded)}>
      <div><span>Main Quest</span><small>Mallow’s first picnic</small></div><span className="daily-quest-panel__summary"><strong>{[!!project.spot, readiness.seating, readiness.greenery, project.refreshments].filter(Boolean).length}/4</strong><span aria-hidden="true">{expanded && !building ? '▴' : '▾'}</span></span>
    </button>
    {expanded && !building ? <div id="picnic-project-content" className="picnic-project__body">{content}</div> : null}
  </section>;
}
