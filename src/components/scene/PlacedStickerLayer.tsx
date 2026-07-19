import { useTexture } from "@react-three/drei";
import { DoubleSide, SRGBColorSpace } from "three";
import { stickerDefinitionsById } from "../../data/stickerDefinitions";
import { useStickerPlacementStore, type StickerPlacement } from "../../game/stickerPlacementStore";
import { useGameStore } from "../../store/gameStore";

export function PlacedStickerLayer() {
  const activeScene = useGameStore((state) => state.activeScene);
  const placements = useStickerPlacementStore((state) => state.placements);
  return (
    <group name="placed-stickers" userData={{ ignoreStickerPlacement: true }}>
      {placements.filter((placement) => placement.sceneId === activeScene).map((placement) => (
        <PlacedSticker key={placement.id} placement={placement} />
      ))}
    </group>
  );
}

function PlacedSticker({ placement }: { placement: StickerPlacement }) {
  const definition = stickerDefinitionsById[placement.stickerId];
  const texture = useTexture(definition.imageSrc);
  texture.colorSpace = SRGBColorSpace;
  const selectPlacement = useStickerPlacementStore((state) => state.selectPlacement);

  return (
    <group position={placement.position} quaternion={placement.quaternion} scale={placement.scale}>
      <mesh
        rotation={[0, 0, placement.rotation]}
        renderOrder={8}
        onPointerDown={(event) => {
          event.stopPropagation();
          selectPlacement(placement.id);
        }}
      >
        <planeGeometry args={[0.92, 0.92]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.08}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
