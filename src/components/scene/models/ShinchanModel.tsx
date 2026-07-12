import { useGLTF } from "@react-three/drei";
import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
import type { CharacterAnimationState } from "../characterAnimation";
import { LowPolyModel } from "./LowPolyModel";

const SHINCHAN_MODEL = "/models/shinchan.glb";

export function ShinchanModel({ animationState: _animationState }: { animationState: CharacterAnimationState }) {
  return (
    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
      <LowPolyModel
        url={SHINCHAN_MODEL}
        fallback={<ShinchanFallback />}
        pastelTint="#fff6dc"
        tintStrength={0.03}
        alignBottomToGround
      />
    </group>
  );
}

function ShinchanFallback() {
  return (
    <group>
      <mesh position={[0, 0.58, 0]}>
        <capsuleGeometry args={[0.28, 0.5, 4, 8]} />
        <meshStandardMaterial color="#e0443d" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.16, 0]}>
        <sphereGeometry args={[0.34, 12, 8]} />
        <meshStandardMaterial color="#f6c58f" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-0.12, 1.22, 0.3]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.12, 1.22, 0.3]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.48, 0.24, 0.34]} />
        <meshStandardMaterial color="#ffe66f" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

useGLTF.preload(SHINCHAN_MODEL);
