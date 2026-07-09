import { RoomInteriorModel } from "./models/WorldModels";

export function RoomWorld() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0.62]}>
        <boxGeometry args={[8.4, 7.1, 0.08]} />
        <meshStandardMaterial color="#f4e0c8" roughness={0.96} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, 0.85]}>
        <circleGeometry args={[3.95, 24]} />
        <meshStandardMaterial color="#f9ead5" roughness={1} flatShading />
      </mesh>
      <RoomInteriorModel />
      <DoorGlow />
    </group>
  );
}

function DoorGlow() {
  return (
    <group position={[0, 0, 4.05]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.5, 24]} />
        <meshBasicMaterial color="#fff4c8" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}
