import type { Vec3 } from '../types.ts';
export const MAIN_QUEST_REWARDS = { picnic: 10, camp: 15, welcome: 20, concert: 25, finale: 30 } as const;
export type MainQuestId = keyof typeof MAIN_QUEST_REWARDS;
export type CampProject = { stage: 'available' | 'planning' | 'complete'; supplies: boolean };
export const CAMP_CENTER: Vec3 = [0, 0, -1];
export function normalizeCamp(value: unknown): CampProject {
  const p = value as Partial<CampProject> | null;
  if (!p || (p.stage !== 'planning' && p.stage !== 'complete')) return { stage: 'available', supplies: false };
  return { stage: p.stage === 'complete' && p.supplies !== true ? 'planning' : p.stage, supplies: p.supplies === true };
}
export function startCamp(picnicComplete: boolean, camp: CampProject): CampProject {
  return picnicComplete && camp.stage === 'available' ? { ...camp, stage: 'planning' } : camp;
}
type CampItem = { id: string; assetId: string; label: string; scene?: string; position: Vec3; scale: Vec3; metadata: Record<string, unknown> };
export function getCampReadiness(camp: CampProject, objects: readonly CampItem[], pendingId?: string | null) {
  const items = objects.filter(item => {
    const distance = Math.hypot(item.position[0], item.position[2] + 1);
    return item.scene === 'campArea' && item.id !== pendingId && distance >= 1.5 && distance <= 4.5
      && Math.abs(item.position[1]) < 0.75 && item.scale.every(n => Number.isFinite(n) && n > 0)
      && !(typeof item.metadata.opacity === 'number' && item.metadata.opacity < 0.5);
  });
  // ponytail: match the existing catalog names; add explicit tags if asset naming becomes ambiguous.
  const has = (pattern: RegExp) => items.some(i => pattern.test(`${i.assetId} ${i.label} ${i.metadata.modelUrl ?? ''} ${i.metadata.customAssetName ?? ''}`));
  const legacy = camp.stage === 'complete';
  const seating = has(/relaxchair1|lounge[ _-]*chair[ _-]*1/i) || (legacy && has(/bench|chair|sofa|cushion/i));
  const greenery = has(/blue[ _-]*flower[ _-]*planter/i) || (legacy && has(/lantern|lamp|lightbulb/i));
  return { seating, greenery, ready: camp.stage !== 'available' && seating && greenery && camp.supplies };
}
export function finishCamp(camp: CampProject, objects: readonly CampItem[], pendingId?: string | null): CampProject {
  return camp.stage === 'planning' && getCampReadiness(camp, objects, pendingId).ready ? { ...camp, stage: 'complete' } : camp;
}
