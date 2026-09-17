import { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Shape, type Group } from 'three';

const arrowShape = new Shape();
arrowShape.moveTo(0, -0.65);
arrowShape.lineTo(0.32, -0.1);
arrowShape.lineTo(0.11, -0.1);
arrowShape.lineTo(0.11, 0.65);
arrowShape.lineTo(-0.11, 0.65);
arrowShape.lineTo(-0.11, -0.1);
arrowShape.lineTo(-0.32, -0.1);
arrowShape.closePath();
import { nextQuestWaypoint, toggleQuestDestination, useQuestDirections, type QuestDestination } from '../game/questDirections';
import { getHotspotsForScene } from '../data/hotspots';
import { useGameStore } from '../store/gameStore';
import { useEditorStore } from '../editor/editorStore';
import { useAdminLayoutStore } from '../store/adminLayoutStore';
import { getRuntimePlayerPosition } from '../game/runtimePlayerPosition';

export function guideTo(destination: QuestDestination) {
  useEditorStore.getState().setMode('walk');
  useGameStore.getState().closeModal();
  toggleQuestDestination(destination);
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function waypoint() {
  const destination = useQuestDirections.getState().destination;
  const scene = useGameStore.getState().activeScene;
  return destination ? nextQuestWaypoint(destination, scene, getHotspotsForScene(scene, useAdminLayoutStore.getState().content.overrides, useEditorStore.getState().objects)) : null;
}
export function QuestDirections() {
  const destination = useQuestDirections(s => s.destination);
  const [hint, setHint] = useState('');
  useEffect(() => {
    if (!destination) return;
    const update = () => {
      const next = waypoint();
      if (!next) { setHint('Follow the exit back to town.'); return; }
      const p = getRuntimePlayerPosition();
      const distance = Math.hypot(p[0] - next.position[0], p[2] - next.position[2]);
      setHint(`${next.label} · ${Math.ceil(distance)} steps${distance < 3 ? next.doorway ? ' · Approach the door and press E / tap Enter' : ' · You’re here' : ' · Follow the gold arrow'}`);
    };
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [destination]);
  if (!destination) return null;
  return <div className="quest-directions"><div><strong>Walking to {destination.label}</strong><p>{hint}</p><small>Walk with WASD or tap the ground. Go around buildings.</small></div><button aria-label="Stop quest directions" onClick={() => useQuestDirections.setState({ destination: null })}>Stop guide</button></div>;
}
export function QuestDirectionArrow() {
  const group = useRef<Group>(null);
  const cached = useRef<ReturnType<typeof waypoint>>(null);
  const elapsed = useRef(1);
  useFrame((_, delta) => {
    if (!group.current) return;
    elapsed.current += delta;
    if (elapsed.current >= 0.25) { cached.current = waypoint(); elapsed.current = 0; }
    const next = useQuestDirections.getState().destination ? cached.current : null;
    group.current.visible = !!next && useEditorStore.getState().mode === 'walk' && !useGameStore.getState().activeModalId;
    if (!next) return;
    const p = getRuntimePlayerPosition();
    const dx = next.position[0] - p[0], dz = next.position[2] - p[2];
    const distance = Math.hypot(dx, dz);
    group.current.visible &&= distance > 2.6;
    const offset = 2.4;
    group.current.position.set(p[0] + dx / (distance || 1) * offset, 0.08, p[2] + dz / (distance || 1) * offset);
    group.current.rotation.y = Math.atan2(dx, dz);
  });
  return <group ref={group} visible={false}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><shapeGeometry args={[arrowShape]} /><meshBasicMaterial color="#ffd15c" depthWrite={false} /></mesh>
  </group>;
}
