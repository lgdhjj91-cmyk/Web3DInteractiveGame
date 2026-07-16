import { Html } from "@react-three/drei";
import { useDailyMessageStore } from "../game/dailyMessageStore";
import { useGameStore } from "../store/gameStore";
import { InteractiveObjectWrapper } from "./InteractiveObjectWrapper";

export function WorldFeatureObjects() {
  const nearHotspotId = useGameStore((state) => state.nearHotspotId);
  const openModal = useGameStore((state) => state.openModal);
  const lastReadDate = useDailyMessageStore((state) => state.lastReadDate);
  const unread = lastReadDate !== todayKey();

  return (
    <>
      <group position={[-3.9, 0, 6.1]}>
        <InteractiveObjectWrapper active={nearHotspotId === "town-mailbox"} onInteract={() => openModal("town-mailbox")}>
          <Mailbox />
        </InteractiveObjectWrapper>
        {unread ? <Html center position={[0, 2.05, 0]}><span className="world-unread-dot" aria-label="Unread daily mail" /></Html> : null}
      </group>
      <group position={[5.4, 0, 6.1]}>
        <InteractiveObjectWrapper active={nearHotspotId === "town-notice-board"} onInteract={() => openModal("town-notice-board")}>
          <NoticeBoard />
        </InteractiveObjectWrapper>
      </group>
    </>
  );
}

function Mailbox() {
  return <group><mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.1, 0.12, 1.3, 7]} /><meshStandardMaterial color="#b78e6a" roughness={1} flatShading /></mesh><mesh position={[0, 1.38, 0]}><boxGeometry args={[0.75, 0.58, 0.58]} /><meshStandardMaterial color="#e7a9b8" roughness={0.95} flatShading /></mesh><mesh position={[0.39, 1.65, 0]}><boxGeometry args={[0.08, 0.52, 0.3]} /><meshStandardMaterial color="#f4d17d" roughness={0.9} /></mesh></group>;
}

function NoticeBoard() {
  return <group><mesh position={[0, 1.25, 0]}><boxGeometry args={[1.55, 1.05, 0.16]} /><meshStandardMaterial color="#d8b486" roughness={1} flatShading /></mesh><mesh position={[0, 1.25, 0.09]}><planeGeometry args={[1.28, 0.78]} /><meshStandardMaterial color="#fff3d7" roughness={0.9} /></mesh>{[-0.52, 0.52].map((x) => <mesh key={x} position={[x, 0.48, 0]}><cylinderGeometry args={[0.07, 0.08, 0.95, 6]} /><meshStandardMaterial color="#a87959" roughness={1} /></mesh>)}</group>;
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, "0")}-${`${now.getDate()}`.padStart(2, "0")}`;
}

