import { create } from 'zustand';
import type { SceneId } from './sceneIds';
import type { Vec3 } from '../types';
import type { Hotspot } from '../data/hotspots';

export type QuestDestination = { scene: SceneId; position: Vec3; label: string };
export const useQuestDirections = create<{ destination: QuestDestination | null }>(() => ({ destination: null }));

export function nextQuestWaypoint(destination: QuestDestination, scene: SceneId, hotspots: readonly Hotspot[]) {
  if (destination.scene === scene) return { position: destination.position, label: destination.label, doorway: false };
  const portal = hotspots.find(h => h.action?.targetScene === destination.scene)
    ?? hotspots.find(h => h.action?.targetScene === 'town');
  return portal ? { position: portal.position, label: portal.label, doorway: true } : null;
}

export function toggleQuestDestination(destination: QuestDestination) {
  const current = useQuestDirections.getState().destination;
  useQuestDirections.setState({ destination: current?.scene === destination.scene && current.position.every((n, i) => n === destination.position[i]) ? null : destination });
}
