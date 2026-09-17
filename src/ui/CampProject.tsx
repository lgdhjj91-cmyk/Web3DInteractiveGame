import { useState } from 'react';
import { getCampReadiness } from '../game/campProject';
import { useTownProgressStore } from '../game/townProgressStore';
import { useQuestStore } from '../game/questStore';
import { createCustomPlacedObject, useEditorStore } from '../editor/editorStore';
import { useGameStore } from '../store/gameStore';
import { useEnvironmentStore } from '../store/environmentStore';
import { getInteriorNpcAdminTransform, type InteriorNpcLayoutId } from '../data/interiorNpcLayout';
import { useAdminLayoutStore } from '../store/adminLayoutStore';
import { guideTo } from './QuestDirections';

const campKit = [
  { name: 'Lounge Chair 1', url: '/models/custom/assets-new/relaxchair1.glb' },
  { name: 'Blue Flower Planter', url: '/models/custom/flower-decor/Blue_Flower_Planter.glb' },
];
export function giveCampKit() {
  useEditorStore.setState(s => ({ storedCustomItems: [...s.storedCustomItems, ...campKit
    .filter(asset => ![...s.objects, ...s.storedCustomItems].some(item => item.metadata.modelUrl === asset.url))
    .map(asset => createCustomPlacedObject(asset))] }));
}

export function CampProject({ dialogue = false, embedded = false }: { dialogue?: boolean; embedded?: boolean }) {
  const camp = useTownProgressStore(s => s.camp);
  const rewards = useQuestStore(s => s.mainQuestRewards);
  const objects = useEditorStore(s => s.objects);
  const pendingId = useEditorStore(s => s.pendingPurchase?.id);
  const building = useEditorStore(s => s.mode === 'build');
  const scene = useGameStore(s => s.activeScene);
  const [expanded, setExpanded] = useState(false);
  const readiness = getCampReadiness(camp, objects, pendingId);
  const complete = camp.stage === 'complete';
  const visitCamp = () => {
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: 'campArea', position: [0, 0, -1], label: 'your camp gathering' });
  };
  const visitShop = (id: InteriorNpcLayoutId, shop: 'flowerShop' | 'coffeeShop') => {
    const { position } = getInteriorNpcAdminTransform(id, useAdminLayoutStore.getState().content.overrides);
    useEditorStore.getState().setMode('walk');
    guideTo({ scene: shop, position: [position[0], 0, position[2] + 1.5], label: shop === 'flowerShop' ? 'Fern at the flower shop' : 'Mina at Sunbeam Coffee' });
  };
  const accept = () => {
    if (!useTownProgressStore.getState().acceptCamp()) return;
    giveCampKit();
    visitCamp();
  };
  const gather = () => {
    if (!complete && !useTownProgressStore.getState().finishCamp(objects, pendingId)) return;
    useTownProgressStore.getState().setGathering('camp', true);
    useEnvironmentStore.getState().setMode('evening');
    visitCamp();
  };
  const content = <>
    <p className="daily-quest__reward">Chapter 2 · Reward: 15 coins{rewards.includes('camp') ? ' · Claimed' : ''}</p>

    {camp.stage === 'available' ? <>
      <p>Fern: “Mallow told me about your picnic. Could you make a cozy evening corner at camp for Mina and me? Just the three of us.”</p>
      <p>A free Lounge Chair 1 and Blue Flower Planter are included. Arrange them your way, then help Mina pack drinks.</p>
      {dialogue ? <button type="button" onClick={accept}>Let’s make an evening camp</button> : <button type="button" onClick={() => visitShop('flower-shop-farmer', 'flowerShop')}>Show way to Fern</button>}
    </> : <>
      <p>{complete ? 'You gave Fern and Mina a place to unwind after work.' : 'Make a cozy camp corner. Place your free Lounge Chair 1 and Blue Flower Planter between the rings, keeping the center clear.'}</p>
      <ul className="picnic-project__checklist" aria-label="Camp preparations">
        {[
          { done: readiness.seating, title: 'Place Lounge Chair 1 at camp', hint: 'Take the free Lounge Chair 1 from Inventory. Place it on the ground between the rings.' },
          { done: readiness.greenery, title: 'Add a Blue Flower Planter', hint: 'Take the free Blue Flower Planter from Inventory and place it between the rings.' },
          { done: camp.supplies, title: 'Pack drinks with Mina', hint: 'Visit the café, talk to Mina, and finish one order—even if you already helped today.' },
        ].map(item => <li className={`daily-quest${item.done ? ' is-complete' : ''}`} key={item.title}>
          <h2>{item.title}</h2><p>{item.done ? 'Ready for your evening together.' : item.hint}</p>
          <span className="daily-quest__progress">{item.done ? '1/1' : '0/1'}</span>
        </li>)}
      </ul>
      <div className="picnic-project__actions">
        <button type="button" onClick={visitCamp}>Show way to camp</button>
        {!complete && !readiness.ready ? <button type="button" onClick={() => { giveCampKit(); useEditorStore.getState().setBuildPanel('inventory'); }}>Get camp furnishings</button> : null}
        {scene === 'campArea' && !readiness.ready ? <button type="button" onClick={() => { useGameStore.getState().closeModal(); useEditorStore.getState().setBuildPanel('inventory'); }}>Open inventory</button> : null}
        {!camp.supplies ? <button type="button" onClick={() => visitShop('coffee-shop-chef', 'coffeeShop')}>Show way to Mina</button> : null}
        {readiness.ready && scene === 'campArea' ? <button className="picnic-project__primary" type="button" onClick={gather}>{complete ? 'Visit an evening gathering' : 'Invite Fern & Mina'}</button> : null}
        {complete && !rewards.includes('camp') ? <button type="button" onClick={() => useTownProgressStore.getState().claimMainReward('camp')}>Claim 15 coins</button> : null}
      </div>
      <p>{complete ? 'They return in Evening or Night while the lounge chair and blue flower planter remain. Tap a guest to hear what this place means to them.' : 'Steps update when items are placed. Buying alone does not count. Sit or Space is not required. Only Fern and Mina will join.'}</p>
    </>}

  </>;
  if (dialogue) return <section className="picnic-project picnic-project--dialogue"><h2>A Night at Camp</h2>{content}</section>;
  if (embedded) return <>{content}</>;
  return <section className="picnic-project" aria-label="Main quest">
    <button type="button" className="daily-quest-panel__header picnic-project__heading" aria-expanded={expanded && !building} aria-controls="camp-project-content" onClick={() => setExpanded(!expanded)}>
      <div><span>{complete ? 'Town Memories' : 'Main Quest'}</span><small>A Night at Camp</small></div>
      <span className="daily-quest-panel__summary"><strong>{[readiness.seating, readiness.greenery, camp.supplies].filter(Boolean).length}/3</strong><span aria-hidden="true">{expanded && !building ? '▴' : '▾'}</span></span>
    </button>
    {expanded && !building ? <div id="camp-project-content" className="picnic-project__body">{content}</div> : null}
  </section>;
}
