import type * as THREE from 'three';
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useTownProgressStore } from '../../game/townProgressStore';
import { useGameStore } from '../../store/gameStore';
import { useEditorStore } from '../../editor/editorStore';
import { getRuntimePlayerPosition } from '../../game/runtimePlayerPosition';

// Position on the train station platform
const STAR_WORLD_POSITION: [number, number, number] = [24.5, 0.6, 52];
const COLLECT_RADIUS = 2.8;

export function FinaleStarItem() {
  const scene = useGameStore(s => s.activeScene);
  const finale = useTownProgressStore(s => s.finale);
  const building = useEditorStore(s => s.mode === 'build');

  // Only show in town, when planning stage and star not yet collected
  if (scene !== 'town' || finale.stage === 'available' || finale.starCollected || building) return null;

  return <FinaleStarMesh />;
}

function FinaleStarMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const [near, setNear] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    // Float up and down
    meshRef.current.position.y = STAR_WORLD_POSITION[1] + 0.3 + Math.sin(Date.now() * 0.0015) * 0.15;
    // Slow rotation
    meshRef.current.rotation.y += delta * 0.8;
    meshRef.current.rotation.x += delta * 0.3;
    // Pulse light
    if (lightRef.current) {
      lightRef.current.intensity = 3.0 + Math.sin(Date.now() * 0.002) * 0.8;
    }
    // Proximity check
    const p = getRuntimePlayerPosition();
    const dist = Math.hypot(p[0] - STAR_WORLD_POSITION[0], p[2] - STAR_WORLD_POSITION[2]);
    setNear(dist < COLLECT_RADIUS);
  });

  const collect = () => {
    useTownProgressStore.getState().collectFinaleStar();
  };

  return (
    <group position={STAR_WORLD_POSITION}>
      {/* The glowing star */}
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color="#ffe066"
          emissive="#ffd700"
          emissiveIntensity={1.8}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>
      {/* Dynamic warm light cast on surrounding area */}
      <pointLight ref={lightRef} color="#ffe066" intensity={3.5} distance={9} decay={2} />
      {/* Small ambient glow disk on ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
        <circleGeometry args={[1.1, 24]} />
        <meshBasicMaterial color="#ffe566" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      {/* Interaction prompt */}
      {near ? (
        <Html center position={[0, 1.2, 0]} zIndexRange={[12, 11]}>
          <div className="picnic-world-label" style={{ cursor: 'pointer', maxWidth: 200, textAlign: 'center' }}>
            ✨ Starlight Keepsake
            <small>Press E or click to collect</small>
            <div className="picnic-project__actions" style={{ marginTop: 8 }}>
              <button
                type="button"
                style={{ position: 'static', width: 'auto', height: 'auto', padding: '6px 12px', fontSize: 12 }}
                onClick={e => { e.stopPropagation(); collect(); }}
              >
                Collect Keepsake
              </button>
            </div>
          </div>
        </Html>
      ) : (
        <Html center position={[0, 1.0, 0]} zIndexRange={[4, 0]}>
          <div className="picnic-world-label" style={{ pointerEvents: 'none', opacity: 0.85 }}>
            ✨ Starlight Keepsake<small>Approach to collect</small>
          </div>
        </Html>
      )}
    </group>
  );
}
