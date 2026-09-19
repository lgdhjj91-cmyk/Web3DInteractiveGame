import { Html } from '@react-three/drei';
import { useEffect, useState } from 'react';
import { useTownProgressStore } from '../../game/townProgressStore';
import { useGameStore } from '../../store/gameStore';
import { useEditorStore } from '../../editor/editorStore';
import { useStickerPlacementStore } from '../../game/stickerPlacementStore';
import { getWelcomeReadiness, WELCOME_CENTER, PHOTO_POSITION } from '../../game/welcomeProject';
import { getRuntimePlayerPosition } from '../../game/runtimePlayerPosition';
import { LowPolyFbxModel } from './models/LowPolyFbxModel';

export function WelcomeCorner() {
  const scene = useGameStore(s => s.activeScene);
  const p = useTownProgressStore(s => s.welcome);
  const invited = useTownProgressStore(s => s.gatherings.welcome);
  const objects = useEditorStore(s => s.objects);
  const pending = useEditorStore(s => s.pendingPurchase?.id);
  const building = useEditorStore(s => s.mode === 'build');
  const stickers = useStickerPlacementStore(s => s.placements);
  const [near, setNear] = useState(false);
  const [words, setWords] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<string | null>(null);
  const readiness = getWelcomeReadiness(p, objects, stickers, pending);
  const gathering = invited && readiness.ready;

  useEffect(() => {
    setWords('');
    setSelectedGuest(null);
  }, [scene, invited]);

  useEffect(() => {
    if (!words) return;
    const timer = window.setTimeout(() => {
      setWords('');
      setSelectedGuest(null);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [words]);

  useEffect(() => {
    if (scene !== 'tentRoom' || p.stage !== 'planning' || p.photo) return;
    const update = () => {
      const pos = getRuntimePlayerPosition();
      setNear(Math.hypot(pos[0] - PHOTO_POSITION[0], pos[2] - PHOTO_POSITION[2]) < 2.5);
    };
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [scene, p.stage, p.photo]);

  if ((building && scene !== 'town') || p.stage === 'available') return null;

  if (scene === 'tentRoom' && p.stage === 'planning' && !p.photo) return (
    <group position={PHOTO_POSITION}>
      <mesh><boxGeometry args={[0.28, 0.2, 0.05]} /><meshStandardMaterial color="#f2d6a0" /></mesh>
      {near ? (
        <Html center position={[0.6, 0.55, 0]} zIndexRange={[12, 11]}>
          <div className="npc-speech">
            <strong>Books & storage boxes</strong>
            <p>{words || 'An old envelope is tucked behind the books.'}</p>
            <div className="picnic-project__actions">
              <button
                style={{ position: 'static', width: 'auto', height: 'auto' }}
                onClick={() => setWords('The storage box holds old receipts. A handwritten note says: “Keep the first-shop photo with the books.”')}
              >
                Inspect box
              </button>
              <button
                style={{ position: 'static', width: 'auto', height: 'auto' }}
                onClick={() => useTownProgressStore.getState().findWelcomePhoto()}
              >
                Look behind the books
              </button>
            </div>
          </div>
        </Html>
      ) : null}
    </group>
  );

  if (scene !== 'town') return null;

  return (
    <group position={WELCOME_CENTER}>
      {p.stage === 'planning' ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
            <ringGeometry args={[3.95, 4, 64]} />
            <meshBasicMaterial color="#fff2bc" transparent opacity={0.6} />
          </mesh>
          <Html center position={[0, 1, 0]} style={{ pointerEvents: 'none' }}>
            <div className="picnic-world-label">A welcome for neighbours<small>Your sticker + a paid shop decoration</small></div>
          </Html>
          {readiness.ready ? (
            <Html center position={[0, 1.65, 0]} zIndexRange={[10, 5]}>
              <button
                type="button"
                className="picnic-world-label welcome-complete-button"
                onClick={e => {
                  e.currentTarget.blur();
                  useTownProgressStore.getState().finishWelcome(objects, stickers, pending);
                }}
              >
                Complete Chapter 3<small>Welcome the neighbours · 20 coins</small>
              </button>
            </Html>
          ) : null}
        </>
      ) : null}

      {gathering && !building ? (
        <>
          {[
            {
              name: 'Business Man',
              x: -0.7,
              meshes: ['Businees_Man-Stickman', 'Businees_Man-Glasses'],
              text: 'That photograph reminded me what I was missing. You gave people a reason to stay.',
            },
            {
              name: 'Town Officer',
              x: 0.7,
              meshes: ['Police-Stickman', 'Police-Hat', 'Police-Glasses'],
              text: 'I used to walk straight past this doorway. Now there is a little welcome waiting for everyone.',
            },
          ].map(guest => (
            <group key={guest.name} position={[guest.x, 0, 0]}>
              <group scale={0.65}>
                <LowPolyFbxModel
                  url="/models/stickman/Professional-Stickman.fbx"
                  fallback={null}
                  alignBottomToGround
                  centerOnOrigin
                  includeMeshNames={guest.meshes}
                />
              </group>
              <Html center position={[0, 0.2, 0]} zIndexRange={[4, 0]}>
                <button
                  className="picnic-world-label camp-guest-label"
                  onClick={e => {
                    e.currentTarget.blur();
                    setSelectedGuest(guest.name);
                    setWords(guest.text);
                  }}
                >
                  Talk to {guest.name}
                </button>
              </Html>
            </group>
          ))}

          {words && selectedGuest ? (
            <Html center position={[0, 2.2, 0]} zIndexRange={[12, 11]}>
              <div className="npc-speech" style={{ width: 260 }}>
                <strong>{selectedGuest}</strong>
                <button
                  aria-label="Close conversation"
                  onClick={() => {
                    setWords('');
                    setSelectedGuest(null);
                  }}
                >
                  ×
                </button>
                <p>{words}</p>
                <div
                  className="picnic-project__actions"
                  style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}
                >
                  <button
                    type="button"
                    style={{ position: 'static', width: 'auto', height: 'auto', padding: '6px 10px', fontSize: 12, borderRadius: 8 }}
                    onClick={() => {
                      useTownProgressStore.getState().setGathering('welcome', false);
                      setWords('');
                      setSelectedGuest(null);
                    }}
                  >
                    Return to Main Town Room
                  </button>
                  <button
                    type="button"
                    style={{ position: 'static', width: 'auto', height: 'auto', padding: '6px 10px', fontSize: 12, borderRadius: 8 }}
                    onClick={() => {
                      const modalId = selectedGuest === 'Business Man' ? 'main-town-business-man' : 'main-town-police';
                      setWords('');
                      setSelectedGuest(null);
                      useGameStore.getState().openModal(modalId);
                    }}
                  >
                    Talk about town &amp; quests
                  </button>
                </div>
              </div>
            </Html>
          ) : null}
        </>
      ) : null}
    </group>
  );
}
