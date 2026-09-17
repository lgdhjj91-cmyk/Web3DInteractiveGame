import { Html } from '@react-three/drei';
import { useEffect, useState } from 'react';
import { LowPolyFbxModel } from '../components/scene/models/LowPolyFbxModel';
import { useTownProgressStore } from '../game/townProgressStore';
import { useEditorStore } from '../editor/editorStore';
import { useEnvironmentStore } from '../store/environmentStore';
import { getCampReadiness } from '../game/campProject';

export function CampAreaScene() {
  const camp = useTownProgressStore(s => s.camp);
  const objects = useEditorStore(s => s.objects);
  const pendingId = useEditorStore(s => s.pendingPurchase?.id);
    const mode = useEnvironmentStore(s => s.mode);
  const [speaker, setSpeaker] = useState('');
  const readiness = getCampReadiness(camp, objects, pendingId);
  const invited = useTownProgressStore(s => s.gatherings.camp);
  const gathering = invited && camp.stage === 'complete' && readiness.ready && mode !== 'day';
  useEffect(() => {
    setSpeaker('');
  }, [gathering]);
  useEffect(() => {
    if (!speaker) return;
    const timer = window.setTimeout(() => setSpeaker(''), 7000);
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') setSpeaker(''); };
    window.addEventListener('keydown', dismiss);
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', dismiss); };
  }, [speaker]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[7.4, 16]} />
        <meshStandardMaterial color="#a9cf91" roughness={1} flatShading />
      </mesh>
      {camp.stage !== 'available' ? <group position={[0, 0, -1]}>
        {camp.stage === 'planning' ? <>
          {[1.5, 4.5].map(radius => <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}><ringGeometry args={[radius - 0.035, radius, 64]} /><meshBasicMaterial color="#fff2bc" transparent opacity={0.65} /></mesh>)}
          <Html position={[0, 1.8, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}><div className="picnic-world-label">Your evening corner<small>Place a lounge chair + blue flower planter between the rings</small></div></Html>
        </> : null}
        {gathering ? <>
          <pointLight position={[0, 1.4, 0]} intensity={2} distance={7} color="#ffd996" />
          {[
            { name: 'Fern', x: -0.8, meshes: ['Farmer-Stickman', 'Farmer-Hat'], words: 'I spend all day caring for plants. You made a place where someone cares for me, too.' },
            { name: 'Mina', x: 0.8, meshes: ['Chef-Stickman', 'Chef-Hat'], words: 'For once I can enjoy a warm drink with a friend after work. Thank you for making room for us.' },
          ].map(guest => <group key={guest.name} position={[guest.x, 0, 0]}>
            <group scale={0.65}><LowPolyFbxModel url="/models/stickman/Professional-Stickman.fbx" fallback={null} alignBottomToGround centerOnOrigin includeMeshNames={guest.meshes} pastelTint="#fff3e7" tintStrength={0.02} /></group>
            <Html position={[0, 0.2, 0]} center zIndexRange={[4, 0]}><button className="picnic-world-label camp-guest-label" type="button" onClick={event => { event.currentTarget.blur(); setSpeaker(speaker === guest.name ? '' : guest.name); }}>Talk to {guest.name}</button></Html>
            {speaker === guest.name ? <Html position={[0, 2.25, 0]} center zIndexRange={[12, 11]}><div className="npc-speech" role="status"><strong>{guest.name}</strong><button aria-label="Close conversation" onClick={() => setSpeaker('')}>×</button><p>{guest.words}</p></div></Html> : null}
          </group>)}
        </> : null}
      </group> : null}
    </group>
  );
}
