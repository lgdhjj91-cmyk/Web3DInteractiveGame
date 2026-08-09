import { IdleBob } from "../animation/IdleBob";

export function CampAreaScene() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[7.4, 16]} />
        <meshStandardMaterial color="#a9cf91" roughness={1} flatShading />
      </mesh>
      <Campfire />
      <SmallTent />
      <Logs />
      <IdleBob seed={1.7}><mesh position={[3.15, 0.62, -1.7]}><dodecahedronGeometry args={[0.55, 0]} /><meshStandardMaterial color="#f1e6d4" roughness={1} flatShading /></mesh></IdleBob>
      <mesh position={[0, 0.8, 5.45]}><boxGeometry args={[1.8, 1.6, 0.15]} /><meshStandardMaterial color="#c7aa7c" roughness={1} flatShading /></mesh>
    </group>
  );
}

function Campfire() {
  return <group position={[0, 0, -0.2]}><mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.65, 0.75, 0.25, 8]} /><meshStandardMaterial color="#806752" roughness={1} flatShading /></mesh><IdleBob intensity={0.7}><mesh position={[0, 0.75, 0]}><coneGeometry args={[0.42, 1.15, 7]} /><meshStandardMaterial color="#f3a65f" emissive="#ef7f43" emissiveIntensity={0.28} roughness={0.75} flatShading /></mesh></IdleBob><pointLight position={[0, 1.1, 0]} color="#ffc176" intensity={1.2} distance={6} /></group>;
}

function SmallTent() {
  return <group position={[-3.25, 0, -2.45]} rotation={[0, 0.45, 0]}><mesh position={[0, 0.95, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[1.4, 1.4, 2.2]} /><meshStandardMaterial color="#e6b8b1" roughness={1} flatShading /></mesh></group>;
}

function Logs() {
  return <group>{[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.27, 0.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.2, 1.5, 8]} /><meshStandardMaterial color="#a87959" roughness={1} flatShading /></mesh>)}</group>;
}

