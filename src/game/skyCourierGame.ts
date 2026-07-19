export type SkyCourierStatus = "ready" | "playing" | "won" | "lost";

export type SkyCourierState = {
  status: SkyCourierStatus;
  balloonY: number;
  velocityY: number;
  distance: number;
  elapsed: number;
  collectedCoinIds: string[];
};

export type SkyCourierGate = { id: string; distance: number; gapY: number; gapSize: number };
export type SkyCourierCoin = { id: string; distance: number; y: number };

export const SKY_COURIER_COURSE = {
  finishDistance: 100,
  gates: [
    { id: "cloud-gate-1", distance: 28, gapY: 0.43, gapSize: 0.38 },
    { id: "cloud-gate-2", distance: 52, gapY: 0.62, gapSize: 0.36 },
    { id: "cloud-gate-3", distance: 76, gapY: 0.34, gapSize: 0.35 },
  ] satisfies SkyCourierGate[],
  coins: [
    { id: "sky-coin-1", distance: 13, y: 0.5 },
    { id: "sky-coin-2", distance: 27, y: 0.43 },
    { id: "sky-coin-3", distance: 40, y: 0.72 },
    { id: "sky-coin-4", distance: 51, y: 0.62 },
    { id: "sky-coin-5", distance: 64, y: 0.22 },
    { id: "sky-coin-6", distance: 75, y: 0.34 },
    { id: "sky-coin-7", distance: 88, y: 0.55 },
  ] satisfies SkyCourierCoin[],
} as const;

const FLIGHT_SPEED = 12;
const HEAT_ACCELERATION = -0.72;
const FALL_ACCELERATION = 1.4;
const MAX_RISE_SPEED = -0.38;
const MAX_FALL_SPEED = 0.48;
const BALLOON_RADIUS = 0.055;
const COIN_RADIUS = 0.13;
const SKY_TOP = 0.055;
const SKY_BOTTOM = 0.92;

export function createSkyCourierState(): SkyCourierState {
  return { status: "ready", balloonY: 0.5, velocityY: 0, distance: 0, elapsed: 0, collectedCoinIds: [] };
}

export function startSkyCourier(_state: SkyCourierState): SkyCourierState {
  return { ...createSkyCourierState(), status: "playing" };
}

export function stepSkyCourier(state: SkyCourierState, delta: number, isHeating: boolean): SkyCourierState {
  if (state.status !== "playing") return state;
  const frameDelta = Math.max(0, Math.min(delta, 0.05));
  const velocityY = clamp(
    state.velocityY + (isHeating ? HEAT_ACCELERATION : FALL_ACCELERATION) * frameDelta,
    MAX_RISE_SPEED,
    MAX_FALL_SPEED,
  );
  const balloonY = state.balloonY + velocityY * frameDelta;
  const distance = state.distance + FLIGHT_SPEED * frameDelta;
  const collectedCoinIds = collectCrossedCoins(state, distance, balloonY);

  const hitBoundary = balloonY - BALLOON_RADIUS <= SKY_TOP || balloonY + BALLOON_RADIUS >= SKY_BOTTOM;
  const hitGate = SKY_COURIER_COURSE.gates.some((gate) => {
    if (!crossedDistance(state.distance, distance, gate.distance)) return false;
    const halfGap = gate.gapSize / 2;
    return balloonY - BALLOON_RADIUS < gate.gapY - halfGap || balloonY + BALLOON_RADIUS > gate.gapY + halfGap;
  });
  const reachedFinish = distance >= SKY_COURIER_COURSE.finishDistance;

  return {
    status: hitBoundary || hitGate ? "lost" : reachedFinish ? "won" : "playing",
    balloonY,
    velocityY,
    distance: Math.min(distance, SKY_COURIER_COURSE.finishDistance),
    elapsed: state.elapsed + frameDelta,
    collectedCoinIds,
  };
}

export function getSkyCourierProgress(state: SkyCourierState) {
  return clamp(state.distance / SKY_COURIER_COURSE.finishDistance, 0, 1);
}

function collectCrossedCoins(state: SkyCourierState, distance: number, balloonY: number) {
  const collected = new Set(state.collectedCoinIds);
  for (const coin of SKY_COURIER_COURSE.coins) {
    if (!collected.has(coin.id) && crossedDistance(state.distance, distance, coin.distance) && Math.abs(balloonY - coin.y) <= COIN_RADIUS) {
      collected.add(coin.id);
    }
  }
  return [...collected];
}

function crossedDistance(previous: number, next: number, target: number) {
  return previous < target && next >= target;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
