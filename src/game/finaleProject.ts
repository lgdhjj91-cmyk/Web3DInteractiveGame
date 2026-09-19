export type FinaleProject = {
  stage: 'available' | 'planning' | 'complete';
  starCollected: boolean;
  roomDecorated: boolean;
};

export function normalizeFinale(value: unknown): FinaleProject {
  const empty: FinaleProject = { stage: 'available', starCollected: false, roomDecorated: false };
  if (!value || typeof value !== 'object') return empty;
  const p = value as Partial<FinaleProject>;
  if (p.stage !== 'planning' && p.stage !== 'complete') return empty;
  const starCollected = p.starCollected === true;
  const roomDecorated = p.roomDecorated === true;
  if (p.stage === 'complete' && !(starCollected && roomDecorated)) return empty;
  return { stage: p.stage, starCollected, roomDecorated };
}

export function startFinale(concertComplete: boolean, finale: FinaleProject): FinaleProject {
  return concertComplete && finale.stage === 'available' ? { ...finale, stage: 'planning' } : finale;
}

export function collectFinaleStar(finale: FinaleProject): FinaleProject {
  if (finale.stage === 'available' || finale.starCollected) return finale;
  return { ...finale, starCollected: true };
}

export function decorateFinaleRoom(finale: FinaleProject): FinaleProject {
  if (finale.stage === 'available' || !finale.starCollected || finale.roomDecorated) return finale;
  return { ...finale, roomDecorated: true };
}

export function getFinaleReadiness(finale: FinaleProject) {
  return {
    starCollected: finale.starCollected,
    roomDecorated: finale.roomDecorated,
    ready: finale.stage !== 'available' && finale.starCollected && finale.roomDecorated,
  };
}

export function finishFinale(finale: FinaleProject): FinaleProject {
  return finale.stage === 'planning' && getFinaleReadiness(finale).ready
    ? { ...finale, stage: 'complete' }
    : finale;
}
