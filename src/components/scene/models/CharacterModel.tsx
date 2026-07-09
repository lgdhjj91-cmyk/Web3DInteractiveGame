import { useGLTF } from "@react-three/drei";
import { CHARACTER_VISUALS } from "../characterVisuals";
import { LowPolyModel } from "./LowPolyModel";

const CUBONE_MODEL = "/models/cubone.glb";

export function CharacterModel() {
  return (
    // Cubone's source forward faces -Z, so the visual model is flipped to match movement yaw.
    <group position={[0, 0.78, 0]} rotation={[0, CHARACTER_VISUALS.cubone.forwardRotationY, 0]} scale={1.8}>
      <LowPolyModel url={CUBONE_MODEL} fallback={<CharacterFallback />} pastelTint="#fff0dc" tintStrength={0.04} />
    </group>
  );
}

function CharacterFallback() {
  return (
    <group>
      <mesh position={[0, 0.62, 0]}>
        <capsuleGeometry args={[0.32, 0.58, 4, 8]} />
        <meshStandardMaterial color="#c98a45" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <dodecahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color="#f6e2c2" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[-0.2, 0.14, 0.06]}>
        <boxGeometry args={[0.2, 0.16, 0.3]} />
        <meshStandardMaterial color="#4f4640" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.2, 0.14, 0.06]}>
        <boxGeometry args={[0.2, 0.16, 0.3]} />
        <meshStandardMaterial color="#4f4640" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

useGLTF.preload(CUBONE_MODEL);
