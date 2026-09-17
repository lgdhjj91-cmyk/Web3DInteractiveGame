import { useTownProgressStore } from '../game/townProgressStore';
import { useEditorStore } from '../editor/editorStore';
import { useStickerPlacementStore } from '../game/stickerPlacementStore';
import { useGameStore } from '../store/gameStore';
import { getWelcomeReadiness, WELCOME_CENTER, PHOTO_POSITION } from '../game/welcomeProject';
import { getRuntimePlayerPosition } from '../game/runtimePlayerPosition';
import { nearWelcome } from '../game/welcomeProject';
import { guideTo } from './QuestDirections';
import { getInteriorNpcAdminTransform } from '../data/interiorNpcLayout';
import { useAdminLayoutStore } from '../store/adminLayoutStore';

export function WelcomeProject({ dialogue = false }: { dialogue?: boolean }) {
  const state = useTownProgressStore();
  const editor = useEditorStore();
  const stickers = useStickerPlacementStore(s => s.placements);
  const scene = useGameStore(s => s.activeScene);
  const p = state.welcome;
  const ready = getWelcomeReadiness(p, editor.objects, stickers, editor.pendingPurchase?.id);
  const atCorner = scene === 'town' && nearWelcome(getRuntimePlayerPosition());
  const showCorner = () => guideTo({ scene: 'town', position: WELCOME_CENTER, label: 'the welcome corner' });
  if (state.camp.stage !== 'complete') return null;
  if (p.stage === 'complete') return <p>“You gave people a reason to stay.” Your welcome corner is saved in Memories.</p>;
  return <section className="welcome-project" aria-label="More Than a Business">
    <p className="daily-quest__reward">Chapter 3 · More Than a Business · 20 coins</p>
    <p>“Your picnic and camp brought neighbours together. I have spent so long counting customers that I forgot how to welcome them.”</p>
    {p.stage === 'available' ? <>
      <p>Find his first-shop photograph, choose an album sticker, and buy a decoration for a welcome corner outside Main Town.</p>
      {dialogue ? <button onClick={() => state.acceptWelcome()}>Let’s make room for neighbours</button> : <button onClick={() => {
        const { position } = getInteriorNpcAdminTransform('main-town-business-man', useAdminLayoutStore.getState().content.overrides);
        guideTo({ scene: 'tentRoom', position: [position[0] + 1, position[1], position[2]], label: 'the businessman' });
      }}>Show way to the businessman</button>}
    </> : <>
      <ul className="picnic-project__checklist">
        {[
          [p.photo, 'Find the old photograph', 'Search the shelves and storage boxes inside Main Town. Walk close to inspect them.'],
          [ready.sticker, 'Add your welcome sticker', 'Open Album, choose any collected sticker, and place it inside the welcome circle outside. An existing sticker there counts.'],
          [ready.purchased, 'Buy something for neighbours', 'Buy a Furniture, Nature, or Decorations item in Build Shop after accepting this chapter. Decorations start at 5 coins. Confirm the purchase.'],
          [ready.placed, 'Arrange the welcome corner', 'Place your paid item on the ground inside the welcome circle. You choose the arrangement.'],
        ].map(([done, title, hint]) => <li className={`daily-quest${done ? ' is-complete' : ''}`} key={String(title)}><h2>{title}</h2><p>{done ? 'Ready' : hint}</p><span className="daily-quest__progress">{done ? '1/1' : '0/1'}</span></li>)}
      </ul>
      {p.photo ? <p>Behind the books: a photograph of his first shop, with neighbours chatting outside. “It was never the sales I missed. It was the company.”</p> : <button onClick={() => guideTo({ scene: 'tentRoom', position: [PHOTO_POSITION[0] + 0.7, 0.4, PHOTO_POSITION[2]], label: 'the room shelves' })}>Show way to the shelves</button>}
      <div className="picnic-project__actions">
        <button onClick={showCorner}>Show way to welcome corner</button>
        <button onClick={() => useGameStore.getState().openModal('sticker-album')}>Open Album</button>
        <button onClick={() => { useGameStore.getState().closeModal(); editor.setBuildPanel('shop'); }}>Open Build Shop</button>
        {ready.ready ? <button onClick={() => {
          if (!atCorner) { showCorner(); return; }
          if (state.finishWelcome(editor.objects, stickers, editor.pendingPurchase?.id)) useGameStore.getState().closeModal();
        }}>{scene !== 'town' ? 'Walk outside to welcome corner' : atCorner ? 'Complete Chapter 3' : 'Walk to welcome corner'}</button> : null}
      </div>
      {ready.ready ? <p className="welcome-ready-hint">Everything is ready. Walk to the welcome circle outside Main Town and choose <strong>Complete Chapter 3</strong>.</p> : null}
      <p>Short on coins? Claim your picnic and camp rewards in Memories, or complete daily quests. Your chapter progress stays saved.</p>
    </>}
  </section>;
}
