export function TentRoomScene() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[5.3, 16]} />
        <meshStandardMaterial color="#f7dfc8" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 2.35, -3.7]}>
        <boxGeometry args={[8.4, 4.7, 0.18]} />
        <meshStandardMaterial color="#efc7d2" roughness={0.96} flatShading />
      </mesh>
      <mesh position={[-4.05, 2.15, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.18, 4.3, 7.4]} />
        <meshStandardMaterial color="#f4d9bd" roughness={0.96} flatShading />
      </mesh>
      <CraftTable />
      <StickerDisplay />
      <EventBoard />
      <DecorationShelf />
      <mesh position={[0, 1.55, 3.72]}>
        <boxGeometry args={[1.7, 3.1, 0.16]} />
        <meshStandardMaterial color="#a6cfc4" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function CraftTable() {
  return <group position={[0, 0, -1.25]}><mesh position={[0, 0.78, 0]}><boxGeometry args={[2.25, 0.18, 1.15]} /><meshStandardMaterial color="#d6ab7d" roughness={1} flatShading /></mesh>{[-0.85, 0.85].map((x) => <mesh key={x} position={[x, 0.38, 0]}><boxGeometry args={[0.15, 0.76, 0.15]} /><meshStandardMaterial color="#b98e68" roughness={1} /></mesh>)}</group>;
}

function StickerDisplay() {
  return <group position={[2.35, 0, -1.65]}><mesh position={[0, 1.05, 0]}><boxGeometry args={[1.5, 1.6, 0.22]} /><meshStandardMaterial color="#f5e6a6" roughness={0.95} flatShading /></mesh>{[-0.4, 0, 0.4].map((x, index) => <mesh key={x} position={[x, 1.12, 0.13]} rotation={[0, 0, index * 0.2]}><circleGeometry args={[0.18, 6]} /><meshStandardMaterial color={["#e8aeba", "#a9d7c6", "#b9c8ea"][index]} /></mesh>)}</group>;
}

function EventBoard() {
  return <group position={[-2.4, 0, -1.72]}><mesh position={[0, 1.25, 0]}><boxGeometry args={[1.65, 1.25, 0.18]} /><meshStandardMaterial color="#d4b487" roughness={1} flatShading /></mesh><mesh position={[0, 1.25, 0.1]}><planeGeometry args={[1.36, 0.96]} /><meshStandardMaterial color="#fff5db" roughness={0.9} /></mesh></group>;
}

function DecorationShelf() {
  return <group position={[3.35, 0, 0.8]}>{[0.55, 1.15, 1.75].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.15, 0.1, 0.45]} /><meshStandardMaterial color="#b98e68" roughness={1} /></mesh>)}</group>;
}

