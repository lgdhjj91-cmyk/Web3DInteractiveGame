import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import { smokePuffPhase } from "../worldMotion";
import { bulbIntensityForMode, useEnvironmentStore } from "../../../store/environmentStore";

export function AnimatedSmoke() {
  const refs = useRef<Array<Mesh | null>>([]);
  useFrame(({ clock }) => {
    refs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const phase = smokePuffPhase(clock.elapsedTime * 0.16 + index / 5);
      mesh.position.y = phase.y;
      mesh.scale.setScalar(phase.scale);
      const material = mesh.material as { opacity: number };
      material.opacity = phase.opacity;
    });
  });
  return <group>{Array.from({ length: 5 }, (_, index) => <mesh key={index} ref={(mesh) => { refs.current[index] = mesh; }} position={[Math.sin(index * 2) * 0.18, 0, Math.cos(index * 2) * 0.12]}><dodecahedronGeometry args={[0.28, 0]} /><meshStandardMaterial color="#e9ece8" transparent opacity={0.5} depthWrite={false} /></mesh>)}</group>;
}

export function RiverFlow() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.position.x = Math.sin(clock.elapsedTime * 1.2) * 0.08; });
  return <group ref={ref}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><planeGeometry args={[2.8, 1.2, 8, 2]} /><meshStandardMaterial color="#78d7e8" transparent opacity={0.82} roughness={0.45} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.25, 0.045, 0]}><planeGeometry args={[1.1, 0.05]} /><meshBasicMaterial color="#d9fbff" transparent opacity={0.7} /></mesh></group>;
}

export function LightbulbAsset() {
  const mode = useEnvironmentStore((state) => state.mode);
  const intensity = bulbIntensityForMode(mode);
  return <group><mesh position={[0, 1.15, 0]}><sphereGeometry args={[0.34, 16, 12]} /><meshStandardMaterial color="#fff0a8" emissive="#ffd75e" emissiveIntensity={intensity > 0 ? 2 : 0.2} /></mesh><mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.16, 0.2, 0.45, 10]} /><meshStandardMaterial color="#7b7169" /></mesh>{intensity > 0 ? <pointLight position={[0, 1.15, 0]} color="#ffd77a" intensity={intensity} distance={9} decay={2} /> : null}</group>;
}
