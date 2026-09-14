
export function CampAreaScene() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[7.4, 16]} />
        <meshStandardMaterial color="#a9cf91" roughness={1} flatShading />
      </mesh>
    </group>
  );
}
