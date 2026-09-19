import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useTownProgressStore } from '../../game/townProgressStore';
import { useGameStore } from '../../store/gameStore';
import { useEditorStore } from '../../editor/editorStore';
import { getRuntimePlayerPosition } from '../../game/runtimePlayerPosition';
import type * as THREE from 'three';

// Position of the keepsake stand in the room, easily reachable in open floor space
const STAND_POSITION: [number, number, number] = [-0.6, 0, 0.5];
const INTERACT_RADIUS = 1.8;

export function RoomKeepsakeStand() {
  const scene = useGameStore(s => s.activeScene);
  const finale = useTownProgressStore(s => s.finale);
  const building = useEditorStore(s => s.mode === 'build');

  // Only show in room, when star is collected
  if (scene !== 'room' || finale.stage === 'available' || !finale.starCollected || building) return null;

  return <KeepsakeStandMesh decorated={finale.roomDecorated} />;
}

function KeepsakeStandMesh({ decorated }: { decorated: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const [near, setNear] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (decorated) {
      // Gentle float when placed
      meshRef.current.position.y = 0.55 + Math.sin(Date.now() * 0.001) * 0.05;
      meshRef.current.rotation.y += delta * 0.4;
      if (lightRef.current) {
        lightRef.current.intensity = 1.2 + Math.sin(Date.now() * 0.0015) * 0.3;
      }
    } else {
      // Faster idle spin when waiting to be placed
      meshRef.current.rotation.y += delta * 1.2;
      if (lightRef.current) {
        lightRef.current.intensity = 2.0 + Math.sin(Date.now() * 0.002) * 0.6;
      }
    }
    // Proximity check
    const p = getRuntimePlayerPosition();
    const dist = Math.hypot(p[0] - STAND_POSITION[0], p[2] - STAND_POSITION[2]);
    setNear(dist < INTERACT_RADIUS);
  });

  const place = () => {
    useTownProgressStore.getState().decorateFinaleRoom();
  };

  return (
    <group position={STAND_POSITION}>
      {/* Wooden display stand base */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.16, 12]} />
        <meshStandardMaterial color="#8b6f47" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.28, 8]} />
        <meshStandardMaterial color="#6b5030" roughness={0.85} />
      </mesh>
      {/* The star keepsake (glowing) */}
      <mesh ref={meshRef} position={[0, decorated ? 0.55 : 0.48, 0]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial
          color="#ffe066"
          emissive="#ffd700"
          emissiveIntensity={decorated ? 1.2 : 1.8}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>
      {/* Warm glow */}
      <pointLight
        ref={lightRef}
        color="#ffe066"
        intensity={decorated ? 1.5 : 2.2}
        distance={decorated ? 4.5 : 3.5}
        decay={2}
        position={[0, 0.6, 0]}
      />
      {/* Soft glow ring on floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.55, 20]} />
        <meshBasicMaterial color="#ffe566" transparent opacity={decorated ? 0.12 : 0.22} depthWrite={false} />
      </mesh>

      {/* Interaction prompt / placed label */}
      {decorated ? (
        near ? (
          <Html center position={[0, 1.1, 0]} zIndexRange={[12, 11]}>
            <div className="picnic-world-label" style={{ maxWidth: 200, textAlign: 'center' }}>
              ✨ Starlight Keepsake<small>A memory of the town</small>
            </div>
          </Html>
        ) : null
      ) : near ? (
        <Html center position={[0, 1.1, 0]} zIndexRange={[12, 11]}>
          <div className="picnic-world-label" style={{ cursor: 'pointer', maxWidth: 200, textAlign: 'center' }}>
            🌟 Display Stand
            <small>Place the keepsake here</small>
            <div className="picnic-project__actions" style={{ marginTop: 8 }}>
              <button
                type="button"
                style={{ position: 'static', width: 'auto', height: 'auto', padding: '6px 12px', fontSize: 12 }}
                onClick={e => { e.stopPropagation(); place(); }}
              >
                Place Keepsake
              </button>
            </div>
          </div>
        </Html>
      ) : (
        <Html center position={[0, 1.0, 0]} zIndexRange={[4, 0]}>
          <div className="picnic-world-label" style={{ pointerEvents: 'none', opacity: 0.85 }}>
            🌟 Display Stand<small>Approach to place keepsake</small>
          </div>
        </Html>
      )}
    </group>
  );
}
