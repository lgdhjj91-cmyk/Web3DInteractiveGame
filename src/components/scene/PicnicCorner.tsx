import { Html } from '@react-three/drei';
import { useTownProgressStore } from '../../game/townProgressStore';
import { useEditorStore } from '../../editor/editorStore';
import { getPicnicReadiness } from '../../game/picnicProject';

export function PicnicCorner() {
  const picnic = useTownProgressStore(state => state.picnic);
  const objects = useEditorStore(state => state.objects);
  const pending = useEditorStore(state => state.pendingPurchase?.id);
  const building = useEditorStore(state => state.mode === 'build');
  const invitedGuests = useTownProgressStore(state => state.gatherings.picnic);
  if (!picnic.spot) return null;
  const gathering = invitedGuests && picnic.stage === 'complete' && getPicnicReadiness(picnic, objects, pending).ready;
  return <group position={picnic.spot} userData={{ ignoreStickerPlacement: true }}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
      <planeGeometry args={[3.6, 2.8]} />
      <meshStandardMaterial color="#fff1d5" roughness={1} />
    </mesh>
    {Array.from({ length: 24 }, (_, i) => {
      const x = i % 6;
      const z = Math.floor(i / 6);
      return (x + z) % 2 === 0 ? <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-1.5 + x * 0.6, 0.04, -1.05 + z * 0.7]}>
        <planeGeometry args={[0.6, 0.7]} /><meshStandardMaterial color="#efa99a" roughness={1} />
      </mesh> : null;
    })}
    {!gathering || building ? <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[5.9, 6, 64]} /><meshBasicMaterial color="#fff5bc" transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
        <ringGeometry args={[2.15, 2.2, 48]} /><meshBasicMaterial color="#fff5bc" transparent opacity={0.7} depthWrite={false} />
      </mesh>
    </> : null}
    {picnic.refreshments ? <group position={[0, 0.06, 0.45]}>
      <mesh position={[0, 0.17, 0]}><boxGeometry args={[0.65, 0.34, 0.45]} /><meshStandardMaterial color="#b88451" /></mesh>
      <mesh position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.22, 0.035, 5, 12, Math.PI]} /><meshStandardMaterial color="#8d603f" /></mesh>
      {[-0.65, 0.65].map((x, i) => <group key={x} position={[x, 0, 0.05]}>
        <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.12, 0.09, 0.24, 10]} /><meshStandardMaterial color={i === 0 ? '#91c7b1' : '#e2ae73'} /></mesh>
        <mesh position={[0, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.09, 10]} /><meshStandardMaterial color="#8b5b36" /></mesh>
      </group>)}
    </group> : null}
    <Html center position={[0, 2.5, -0.7]} distanceFactor={13} zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
      <div className="picnic-world-label">{gathering ? 'Mallow & Puff’s picnic' : 'Your picnic spot'}<small>{gathering ? 'Made possible by you' : 'Seating + greenery between the rings'}</small></div>
    </Html>
  </group>;
}
