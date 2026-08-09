export type SkyCourierStatus = "ready" | "playing" | "won" | "lost";

export type SkyCourierState = {
  status: SkyCourierStatus;
  balloonY: number;
  velocityY: number;
  distance: number;
  elapsed: number;
  collectedCoinIds: string[];
  score: number;
  streak: number;
  lastGateIndex: number;
  nearMissFlash: number;
  /** id of most recently collected coin (for pop animation) */
  lastCollectedCoinId: string | null;
  /** timestamp of last coin collection for animation reset */
  lastCoinCollectTime: number;
};

export type SkyCourierGate = { id: string; distance: number; gapY: number; gapSize: number };
export type SkyCourierCoin = { id: string; distance: number; y: number };
export type SkyCourierWind = { id: string; startDistance: number; endDistance: number; force: number };

export const SKY_COURIER_COURSE = {
  finishDistance: 120,
  gates: [
    { id: "cloud-gate-1", distance: 20, gapY: 0.45, gapSize: 0.38 },
    { id: "cloud-gate-2", distance: 38, gapY: 0.62, gapSize: 0.36 },
    { id: "cloud-gate-3", distance: 54, gapY: 0.30, gapSize: 0.34 },
    { id: "cloud-gate-4", distance: 70, gapY: 0.55, gapSize: 0.32 },
    { id: "cloud-gate-5", distance: 88, gapY: 0.38, gapSize: 0.30 },
    { id: "cloud-gate-6", distance: 106, gapY: 0.50, gapSize: 0.28 },
  ] satisfies SkyCourierGate[],
  coins: [
    { id: "sky-coin-1",  distance: 10, y: 0.50 },
    { id: "sky-coin-2",  distance: 19, y: 0.45 },
    { id: "sky-coin-3",  distance: 28, y: 0.75 },
    { id: "sky-coin-4",  distance: 37, y: 0.62 },
    { id: "sky-coin-5",  distance: 44, y: 0.22 },
    { id: "sky-coin-6",  distance: 53, y: 0.30 },
    { id: "sky-coin-7",  distance: 62, y: 0.70 },
    { id: "sky-coin-8",  distance: 69, y: 0.55 },
    { id: "sky-coin-9",  distance: 78, y: 0.25 },
    { id: "sky-coin-10", distance: 87, y: 0.38 },
    { id: "sky-coin-11", distance: 96, y: 0.65 },
    { id: "sky-coin-12", distance: 112, y: 0.50 },
  ] satisfies SkyCourierCoin[],
  /** Wind zones that apply a vertical force to the balloon while inside them */
  winds: [
    { id: "wind-1", startDistance: 24, endDistance: 32, force: -0.6 },
    { id: "wind-2", startDistance: 46, endDistance: 52, force:  0.7 },
    { id: "wind-3", startDistance: 72, endDistance: 80, force: -0.8 },
    { id: "wind-4", startDistance: 98, endDistance: 108, force: 0.65 },
  ] satisfies SkyCourierWind[],
} as const;

const BASE_FLIGHT_SPEED = 12;
const MAX_FLIGHT_SPEED = 17;
const HEAT_ACCELERATION = -0.72;
const FALL_ACCELERATION = 1.4;
const MAX_RISE_SPEED = -0.42;
const MAX_FALL_SPEED = 0.52;
const BALLOON_RADIUS = 0.032;
const COIN_RADIUS = 0.13;
const SKY_TOP = 0.055;
const SKY_BOTTOM = 0.92;

const GATE_POINTS = 100;
const NEAR_MISS_BONUS = 50;
const COIN_POINTS = 25;
const TIME_BONUS_BASE = 500;
/** Near-miss threshold: within this % of the gap edge counts as near-miss */
const NEAR_MISS_THRESHOLD = 0.15;
/** How long the near-miss flash lasts (seconds) */
const NEAR_MISS_DURATION = 0.4;

export function createSkyCourierState(): SkyCourierState {
  return {
    status: "ready",
    balloonY: 0.5,
    velocityY: 0,
    distance: 0,
    elapsed: 0,
    collectedCoinIds: [],
    score: 0,
    streak: 0,
    lastGateIndex: -1,
    nearMissFlash: 0,
    lastCollectedCoinId: null,
    lastCoinCollectTime: 0,
  };
}

export function startSkyCourier(_state: SkyCourierState): SkyCourierState {
  return { ...createSkyCourierState(), status: "playing" };
}

/** Get the current flight speed based on progress (ramps up over the course) */
function getFlightSpeed(distance: number): number {
  const progress = clamp(distance / SKY_COURIER_COURSE.finishDistance, 0, 1);
  return BASE_FLIGHT_SPEED + (MAX_FLIGHT_SPEED - BASE_FLIGHT_SPEED) * progress;
}

/** Get the total wind force at a given distance */
function getWindForce(distance: number): number {
  let force = 0;
  for (const wind of SKY_COURIER_COURSE.winds) {
    if (distance >= wind.startDistance && distance <= wind.endDistance) {
      force += wind.force;
    }
  }
  return force;
}

export function stepSkyCourier(state: SkyCourierState, delta: number, isHeating: boolean): SkyCourierState {
  if (state.status !== "playing") return state;
  const frameDelta = Math.max(0, Math.min(delta, 0.05));

  const windForce = getWindForce(state.distance);
  const velocityY = clamp(
    state.velocityY + (isHeating ? HEAT_ACCELERATION : FALL_ACCELERATION) * frameDelta + windForce * frameDelta,
    MAX_RISE_SPEED,
    MAX_FALL_SPEED,
  );

  const flightSpeed = getFlightSpeed(state.distance);
  const balloonY = state.balloonY + velocityY * frameDelta;
  const distance = state.distance + flightSpeed * frameDelta;

  const { coinIds: collectedCoinIds, newCoins } = collectCrossedCoins(state, distance, balloonY);

  const hitBoundary = balloonY - BALLOON_RADIUS <= SKY_TOP || balloonY + BALLOON_RADIUS >= SKY_BOTTOM;

  let streak = state.streak;
  let score = state.score;
  let nearMissFlash = Math.max(0, state.nearMissFlash - frameDelta);
  let lastGateIndex = state.lastGateIndex;

  // Gate collision & scoring
  let hitGate = false;
  for (let i = 0; i < SKY_COURIER_COURSE.gates.length; i++) {
    const gate = SKY_COURIER_COURSE.gates[i];
    if (!crossedDistance(state.distance, distance, gate.distance)) continue;
    const halfGap = gate.gapSize / 2;
    const topEdge = gate.gapY - halfGap;
    const bottomEdge = gate.gapY + halfGap;
    const missed = balloonY - BALLOON_RADIUS < topEdge || balloonY + BALLOON_RADIUS > bottomEdge;
    if (missed) {
      hitGate = true;
    } else {
      // Passed the gate cleanly!
      streak += 1;
      lastGateIndex = i;
      const gateScore = GATE_POINTS * streak;
      score += gateScore;

      // Near-miss detection
      const distanceToTop = Math.abs((balloonY - BALLOON_RADIUS) - topEdge);
      const distanceToBottom = Math.abs(bottomEdge - (balloonY + BALLOON_RADIUS));
      const closestEdge = Math.min(distanceToTop, distanceToBottom);
      if (closestEdge < gate.gapSize * NEAR_MISS_THRESHOLD) {
        score += NEAR_MISS_BONUS * streak;
        nearMissFlash = NEAR_MISS_DURATION;
      }
    }
  }

  // Coin scoring
  score += newCoins * COIN_POINTS * Math.max(1, streak);

  const reachedFinish = distance >= SKY_COURIER_COURSE.finishDistance;

  // Time bonus on win
  let finalScore = score;
  if (reachedFinish && !hitBoundary && !hitGate) {
    const elapsed = state.elapsed + frameDelta;
    const timeBonus = Math.max(0, Math.round(TIME_BONUS_BASE - elapsed * 20));
    finalScore += timeBonus;
  }

  return {
    status: hitBoundary || hitGate ? "lost" : reachedFinish ? "won" : "playing",
    balloonY,
    velocityY,
    distance: Math.min(distance, SKY_COURIER_COURSE.finishDistance),
    elapsed: state.elapsed + frameDelta,
    collectedCoinIds,
    score: hitBoundary || hitGate ? score : reachedFinish ? finalScore : score,
    streak,
    lastGateIndex,
    nearMissFlash,
    lastCollectedCoinId: newCoins > 0 ? collectedCoinIds[collectedCoinIds.length - 1] : state.lastCollectedCoinId,
    lastCoinCollectTime: newCoins > 0 ? state.elapsed + frameDelta : state.lastCoinCollectTime,
  };
}

export function getSkyCourierProgress(state: SkyCourierState) {
  return clamp(state.distance / SKY_COURIER_COURSE.finishDistance, 0, 1);
}

export function getSkyCourierTimeBonus(elapsed: number) {
  return Math.max(0, Math.round(TIME_BONUS_BASE - elapsed * 20));
}

export function getSkyCourierRating(state: SkyCourierState): string {
  if (state.status !== "won") return "";
  const coinRatio = state.collectedCoinIds.length / SKY_COURIER_COURSE.coins.length;
  const maxStreak = state.streak;
  if (coinRatio >= 1 && maxStreak >= SKY_COURIER_COURSE.gates.length) return "Perfect Run!";
  if (coinRatio >= 0.8 && maxStreak >= 4) return "Amazing!";
  if (coinRatio >= 0.5 && maxStreak >= 2) return "Great!";
  return "Nice Try!";
}

function collectCrossedCoins(state: SkyCourierState, distance: number, balloonY: number) {
  const collected = new Set(state.collectedCoinIds);
  let newCoins = 0;
  for (const coin of SKY_COURIER_COURSE.coins) {
    if (!collected.has(coin.id) && crossedDistance(state.distance, distance, coin.distance) && Math.abs(balloonY - coin.y) <= COIN_RADIUS) {
      collected.add(coin.id);
      newCoins++;
    }
  }
  return { coinIds: [...collected], newCoins };
}

function crossedDistance(previous: number, next: number, target: number) {
  return previous < target && next >= target;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
