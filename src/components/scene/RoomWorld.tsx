import { resolveRoomCollisionSurfaces } from "../../data/roomCollisionLayout";
import { Edges, Html } from "@react-three/drei";
import { applyRoomLayoutOverrides, roomExitPosition, roomLayoutItems } from "../../data/roomLayout";
import { useAdminLayoutStore } from "../../store/adminLayoutStore";
import { useRoomContentStore } from "../../store/roomContentStore";
import type { Vec3 } from "../../types";
import { RoomInteriorModel } from "./models/WorldModels";

export function RoomWorld() {
  const overrides = useAdminLayoutStore((state) => state.content.overrides);
  const items = applyRoomLayoutOverrides(roomLayoutItems, overrides);
  const transform = (id: (typeof items)[number]["id"]) => items.find((item) => item.id === id)!;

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
      <RoomPhotoFrame transform={transform("room-photo-frame")} />
      <WallPictureFrame frameId="left" transform={transform("room-wall-frame-left")} />
      <WallPictureFrame frameId="right" transform={transform("room-wall-frame-right")} />
      <DrawableWhiteboard transform={transform("room-whiteboard")} />
      <RoomCollisionPreview />
      <DoorGlow />
    </group>
  );
}

type RoomRenderTransform = { position: Vec3; rotationY: number; scale: number };

function WallPictureFrame({ frameId, transform }: { frameId: "left" | "right"; transform: RoomRenderTransform }) {
  const photoDataUrl = useRoomContentStore((state) => state.content.wallFramePhotos[frameId]);

  return (
    <group position={transform.position} rotation={[0, transform.rotationY, 0]} scale={transform.scale}>
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[0.54, 0.78, 0.05]} />
        <meshStandardMaterial color="#25221f" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[0.44, 0.66]} />
        <meshStandardMaterial color={photoDataUrl ? "#fffaf0" : frameId === "left" ? "#ffd6b2" : "#bfe8ee"} roughness={0.82} flatShading />
      </mesh>
      {photoDataUrl ? (
        <Html center transform distanceFactor={2.8} zIndexRange={[1, 0]} style={{ pointerEvents: "none" }}>
          <img className="room-frame-photo room-frame-photo--wall" src={photoDataUrl} alt="" />
        </Html>
      ) : null}
    </group>
  );
}

function DrawableWhiteboard({ transform }: { transform: RoomRenderTransform }) {
  const drawingDataUrl = useRoomContentStore((state) => state.content.whiteboardDrawingDataUrl);

  return (
    <group position={transform.position} rotation={[0, transform.rotationY, 0]} scale={transform.scale}>
      {drawingDataUrl ? (
        <Html center transform distanceFactor={2.8} zIndexRange={[1, 0]} style={{ pointerEvents: "none" }}>
          <img className="room-whiteboard-drawing" src={drawingDataUrl} alt="" />
        </Html>
      ) : null}
    </group>
  );
}

function RoomPhotoFrame({ transform }: { transform: RoomRenderTransform }) {
  const photoDataUrl = useRoomContentStore((state) => state.content.photoDataUrl);

  return (
    <group position={transform.position} rotation={[0, transform.rotationY, 0]} scale={transform.scale}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[0.62, 0.82, 0.04]} />
        <meshStandardMaterial color="#3d3732" roughness={0.9} flatShading />
      </mesh>
      {photoDataUrl ? <RoomPhotoTexture key={photoDataUrl} photoDataUrl={photoDataUrl} /> : <RoomPhotoPlaceholder />}
    </group>
  );
}

function RoomPhotoTexture({ photoDataUrl }: { photoDataUrl: string }) {
  return (
    <>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.5, 0.68]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.82} flatShading />
      </mesh>
      <Html center transform distanceFactor={2.8} zIndexRange={[1, 0]} style={{ pointerEvents: "none" }}>
        <img className="room-frame-photo" src={photoDataUrl} alt="" />
      </Html>
    </>
  );
}

function RoomPhotoPlaceholder() {
  return (
    <mesh position={[0, 0, 0.02]}>
      <planeGeometry args={[0.5, 0.68]} />
      <meshStandardMaterial color="#f7ead8" roughness={0.92} flatShading />
    </mesh>
  );
}

function DoorGlow() {
  return (
    <group position={roomExitPosition}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 24]} />
        <meshBasicMaterial color="#fff4c8" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

function RoomCollisionPreview() {
  const { content, selectedAssetId, isUnlocked, isOpen } = useAdminLayoutStore();
  if (!isUnlocked || !isOpen) return null;
  const surface = resolveRoomCollisionSurfaces(content.overrides).find(({ id }) => id === selectedAssetId);
  if (!surface) return null;
  return (
    <mesh name="room-collision-preview" position={surface.center} rotation={[0, surface.rotationY, 0]} raycast={() => {}}>
      <boxGeometry args={[surface.width, surface.height, surface.depth]} />
      <meshBasicMaterial color="#00e5ff" transparent opacity={0.12} depthWrite={false} />
      <Edges color="#00b8d4" raycast={() => {}} />
    </mesh>
  );
}
