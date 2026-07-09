import { useGLTF } from "@react-three/drei";
import { CHARACTER_VISUALS } from "../characterVisuals";
import { LowPolyModel } from "./LowPolyModel";

const CAT_PLAYER_MODEL = "/models/cat-player.glb";

export function CatPlayerModel() {
  return (
    // Adjust cat-player scale/rotation here after replacing /public/models/cat-player.glb.
    <group rotation={[0, CHARACTER_VISUALS.cat.forwardRotationY, 0]} scale={0.92}>
      <LowPolyModel url={CAT_PLAYER_MODEL} fallback={<CatFallback />} pastelTint="#f4e6d3" tintStrength={0.12} />
    </group>
  );
}

function CatFallback() {
  return (
    <group>
      <mesh position={[0, 0.62, 0]}>
        <capsuleGeometry args={[0.32, 0.58, 4, 8]} />
        <meshStandardMaterial color="#c98a45" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <dodecahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color="#c98a45" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[-0.22, 1.57, 0]}>
        <coneGeometry args={[0.16, 0.28, 4]} />
        <meshStandardMaterial color="#c98a45" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.22, 1.57, 0]}>
        <coneGeometry args={[0.16, 0.28, 4]} />
        <meshStandardMaterial color="#c98a45" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

useGLTF.preload(CAT_PLAYER_MODEL);
