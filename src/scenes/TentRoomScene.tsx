import { LowPolyFbxModel } from "../components/scene/models/LowPolyFbxModel";
import { LowPolyModel } from "../components/scene/models/LowPolyModel";
import { resolveInteriorNpcLayout, type InteriorNpcTransform } from "../data/interiorNpcLayout";
import { useAdminLayoutStore } from "../store/adminLayoutStore";

const STICKMAN_URL = "/models/stickman/Professional-Stickman.fbx";
const ROOM_SCALE = 1.75;

export function TentRoomScene() {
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
      <TownNpc transform={police} meshes={["Police-Stickman", "Police-Hat", "Police-Glasses"]} />
      <TownNpc transform={businessMan} meshes={["Businees_Man-Stickman", "Businees_Man-Glasses"]} />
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
