import { useTownProgressStore } from '../game/townProgressStore';
import { useEditorStore } from '../editor/editorStore';
import { useStickerPlacementStore } from '../game/stickerPlacementStore';
import { getWelcomeReadiness } from '../game/welcomeProject';
import { LowPolyFbxModel } from "../components/scene/models/LowPolyFbxModel";
import { LowPolyModel } from "../components/scene/models/LowPolyModel";
import { resolveInteriorNpcLayout, type InteriorNpcTransform } from "../data/interiorNpcLayout";
import { useAdminLayoutStore } from "../store/adminLayoutStore";

const STICKMAN_URL = "/models/stickman/Professional-Stickman.fbx";
const ROOM_SCALE = 1.75;

export function TentRoomScene() {
  const welcome = useTownProgressStore(s => s.welcome);
  const invited = useTownProgressStore(s => s.gatherings.welcome);
  const objects = useEditorStore(s => s.objects);
  const pending = useEditorStore(s => s.pendingPurchase?.id);
  const stickers = useStickerPlacementStore(s => s.placements);
  const visiting = invited && getWelcomeReadiness(welcome, objects, stickers, pending).ready;
  const overrides = useAdminLayoutStore((state) => state.content.overrides);
  const police = resolveInteriorNpcLayout("main-town-police", overrides);
  const businessMan = resolveInteriorNpcLayout("main-town-business-man", overrides);

  return (
    <group>
      <group scale={ROOM_SCALE}>
        <LowPolyModel
          url="/models/shop-interiors/main-town-room.glb"
          fallback={null}
          pastelTint="#fff6e8"
          tintStrength={0.02}
          centerOnGround
        />
      </group>
      {!visiting ? <><TownNpc transform={police} meshes={["Police-Stickman", "Police-Hat", "Police-Glasses"]} />
      <TownNpc transform={businessMan} meshes={["Businees_Man-Stickman", "Businees_Man-Glasses"]} /></> : null}
    </group>
  );
}

function TownNpc({ transform, meshes }: { transform: InteriorNpcTransform & { scale: number }; meshes: readonly string[] }) {
  return (
    <group position={transform.position} rotation={[0, transform.rotationY, 0]} scale={transform.scale}>
      <LowPolyFbxModel
        url={STICKMAN_URL}
        fallback={null}
        pastelTint="#fff3e7"
        tintStrength={0.02}
        alignBottomToGround
        centerOnOrigin
        includeMeshNames={meshes}
      />
    </group>
  );
}
