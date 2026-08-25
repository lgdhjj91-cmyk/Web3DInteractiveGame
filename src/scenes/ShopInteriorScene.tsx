import { LowPolyFbxModel } from "../components/scene/models/LowPolyFbxModel";
import { LowPolyModel } from "../components/scene/models/LowPolyModel";
import { resolveInteriorNpcLayout, type InteriorNpcLayoutId } from "../data/interiorNpcLayout";
import { useAdminLayoutStore } from "../store/adminLayoutStore";

const STICKMAN_URL = "/models/stickman/Professional-Stickman.fbx";

const SHOP_CONFIG = {
  coffee: {
    roomUrl: "/models/shop-interiors/coffee-shop.glb",
    npcId: "coffee-shop-chef" satisfies InteriorNpcLayoutId,
    npcMeshes: ["Chef-Stickman", "Chef-Hat"],
  },
  flower: {
    roomUrl: "/models/shop-interiors/flower-shop.glb",
    npcId: "flower-shop-farmer" satisfies InteriorNpcLayoutId,
    npcMeshes: ["Farmer-Stickman", "Farmer-Hat"],
  },
  music: {
    roomUrl: "/models/shop-interiors/guitar-room.glb",
    npcId: "music-shop-streamer" satisfies InteriorNpcLayoutId,
    npcMeshes: ["Streamer-Stickman", "Streamer-Glasses", "Streamer-Headphone"],
  },
} as const;

export function ShopInteriorScene({ shop }: { shop: keyof typeof SHOP_CONFIG }) {
  const config = SHOP_CONFIG[shop];
  const overrides = useAdminLayoutStore((state) => state.content.overrides);
  const npc = resolveInteriorNpcLayout(config.npcId, overrides);

  return (
    <group>
      <group scale={1.7}>
        <LowPolyModel
          url={config.roomUrl}
          fallback={null}
          pastelTint="#fff6e8"
          tintStrength={0.02}
          centerOnGround
        />
      </group>
      <group position={npc.position} rotation={[0, npc.rotationY, 0]} scale={npc.scale}>
        <LowPolyFbxModel
          url={STICKMAN_URL}
          fallback={null}
          pastelTint="#fff3e7"
          tintStrength={0.02}
          alignBottomToGround
          centerOnOrigin
          includeMeshNames={config.npcMeshes}
        />
      </group>
    </group>
  );
}
