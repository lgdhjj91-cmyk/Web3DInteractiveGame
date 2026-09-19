export type ConcertHouse = 'red' | 'blue' | 'yellow';

export type ConcertProject = {
  stage: 'available' | 'planning' | 'complete';
  visitedRedHouse: boolean;
  visitedBlueHouse: boolean;
  visitedYellowHouse: boolean;
  concertPlayed: boolean;
};

export const CONCERT_HOUSE_POSITIONS: Record<ConcertHouse, readonly [number, number, number]> = {
  red: [19.938, 0, 34.155],
  blue: [19.991, 0, 29.45],
  yellow: [19.692, 0, 38.867],
} as const;

export function normalizeConcert(value: unknown): ConcertProject {
  const empty: ConcertProject = { stage: 'available', visitedRedHouse: false, visitedBlueHouse: false, visitedYellowHouse: false, concertPlayed: false };
  if (!value || typeof value !== 'object') return empty;
  const p = value as Partial<ConcertProject>;
  if (p.stage !== 'planning' && p.stage !== 'complete') return empty;
  const visitedRedHouse = p.visitedRedHouse === true;
  const visitedBlueHouse = p.visitedBlueHouse === true;
  const visitedYellowHouse = p.visitedYellowHouse === true;
  const concertPlayed = p.concertPlayed === true;
  if (p.stage === 'complete' && !(visitedRedHouse && visitedBlueHouse && visitedYellowHouse && concertPlayed)) return empty;
  return { stage: p.stage, visitedRedHouse, visitedBlueHouse, visitedYellowHouse, concertPlayed };
}

export function startConcert(welcomeComplete: boolean, concert: ConcertProject): ConcertProject {
  return welcomeComplete && concert.stage === 'available' ? { ...concert, stage: 'planning' } : concert;
}

export function visitHouseForConcert(concert: ConcertProject, house: ConcertHouse): ConcertProject {
  if (concert.stage === 'available') return concert;
  const key = house === 'red' ? 'visitedRedHouse' : house === 'blue' ? 'visitedBlueHouse' : 'visitedYellowHouse';
  if (concert[key]) return concert;
  return { ...concert, [key]: true };
}

export function recordConcertPlayed(concert: ConcertProject): ConcertProject {
  if (concert.stage === 'available' || concert.concertPlayed) return concert;
  return { ...concert, concertPlayed: true };
}

export function getConcertReadiness(concert: ConcertProject) {
  return {
    redHouse: concert.visitedRedHouse,
    blueHouse: concert.visitedBlueHouse,
    yellowHouse: concert.visitedYellowHouse,
    concertPlayed: concert.concertPlayed,
    ready: concert.stage !== 'available'
      && concert.visitedRedHouse
      && concert.visitedBlueHouse
      && concert.visitedYellowHouse
      && concert.concertPlayed,
  };
}

export function finishConcert(concert: ConcertProject): ConcertProject {
  return concert.stage === 'planning' && getConcertReadiness(concert).ready
    ? { ...concert, stage: 'complete' } : concert;
}
