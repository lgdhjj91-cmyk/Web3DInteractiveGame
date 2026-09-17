import type { Vec3 } from '../types.ts';

export type PicnicProject = {
  stage: 'available' | 'planning' | 'complete';
  spot: Vec3 | null;
  refreshments: boolean;
};
type PicnicItem = { id: string; assetId: string; label: string; position: Vec3; scene?: string; scale: Vec3; metadata: Record<string, unknown> };

export function isPicnicSpot(value: unknown): value is Vec3 {
  return Array.isArray(value) && value.length === 3 && value.every(n => typeof n === 'number' && Number.isFinite(n))
    && value[0] >= -49 && value[0] <= -23 && Math.abs(value[1]) < 0.2 && value[2] >= 14 && value[2] <= 43;
}

export function normalizePicnic(value: unknown): PicnicProject {
  const empty: PicnicProject = { stage: 'available', spot: null, refreshments: false };
  if (!value || typeof value !== 'object') return empty;
  const p = value as Partial<PicnicProject>;
  if (p.stage !== 'planning' && p.stage !== 'complete') return empty;
  if (p.spot !== null && !isPicnicSpot(p.spot)) return empty;
  if (p.stage === 'complete' && (!p.spot || p.refreshments !== true)) return empty;
  return { stage: p.stage, spot: p.spot ? [...p.spot] : null, refreshments: p.refreshments === true };
}

export function startPicnic(project: PicnicProject): PicnicProject {
  return project.stage === 'available' ? { ...project, stage: 'planning' } : project;
}

export function choosePicnicSpot(project: PicnicProject, spot: Vec3): PicnicProject {
  return project.stage === 'planning' && isPicnicSpot(spot) ? { ...project, spot: [spot[0], 0, spot[2]] } : project;
}

export function getPicnicReadiness(project: PicnicProject, objects: readonly PicnicItem[], pendingId?: string | null) {
  const candidates = project.spot ? objects.filter(item => (item.scene ?? 'town') === 'town'
    && Math.hypot(item.position[0] - project.spot![0], item.position[2] - project.spot![2]) <= 12) : [];
  const issue = (item: PicnicItem) => {
    const distance = Math.hypot(item.position[0] - project.spot![0], item.position[2] - project.spot![2]);
    if (item.id === pendingId) return 'Confirm this item with Place first.';
    if (distance < 2.2) return 'Move this item outside the small ring, leaving the blanket clear.';
    if (distance > 6) return 'Move this item inside the large ring.';
    if (Math.abs(item.position[1]) >= 0.75) return 'Lower or raise this item to ground level in Build mode.';
    if (!item.scale.every(n => Number.isFinite(n) && n > 0)) return 'Give this item a visible size in Build mode.';
    if (typeof item.metadata.opacity === 'number' && item.metadata.opacity < 0.5) return 'Increase this item’s opacity in Build mode.';
    return null;
  };
  // ponytail: names cover the current catalog; use explicit tags if ambiguous assets are added.
  const match = (pattern: RegExp, fallback: string) => {
    const items = candidates.filter(item => pattern.test(`${item.assetId} ${item.label} ${item.metadata.customAssetName ?? ''} ${item.metadata.modelUrl ?? ''}`));
    if (items.some(item => issue(item) === null)) return { ready: true, hint: 'Placed correctly — this step is done.' };
    const closest = items.sort((a, b) => Math.hypot(a.position[0] - project.spot![0], a.position[2] - project.spot![2]) - Math.hypot(b.position[0] - project.spot![0], b.position[2] - project.spot![2]))[0];
    return { ready: false, hint: closest ? `${closest.label}: ${issue(closest)}` : fallback };
  };
  const seat = match(/bench|chair|sofa|cushion/i, 'Open Inventory, take your free Bench, and place it between the two rings. Sitting or pressing X is not needed.');
  const plant = match(/tree|flower|plant|hedge|bush/i, 'Open Inventory, take your free Tree, and place it between the two rings.');
  return { seating: seat.ready, greenery: plant.ready, seatingHint: seat.hint, greeneryHint: plant.hint,
    ready: project.stage !== 'available' && !!project.spot && seat.ready && plant.ready && project.refreshments };
}

export function finishPicnic(project: PicnicProject, objects: readonly PicnicItem[], pendingId?: string | null): PicnicProject {
  return project.stage === 'planning' && getPicnicReadiness(project, objects, pendingId).ready
    ? { ...project, stage: 'complete' } : project;
}
