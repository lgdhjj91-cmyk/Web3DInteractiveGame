export type PlanarPoint = {
  x: number;
  z: number;
};

export type AnimalWanderState = {
  position: PlanarPoint;
  target: PlanarPoint;
  waitTimer: number;
  rotationY: number;
};

export type AnimalWanderUpdate = AnimalWanderState & {
  isMoving: boolean;
};

const ARRIVAL_DISTANCE = 0.08;
const MIN_TARGET_DISTANCE = 0.35;

export function chooseAnimalWanderTarget(home: PlanarPoint, radius: number, angleUnit: number, distanceUnit: number): PlanarPoint {
  const angle = angleUnit * Math.PI * 2;
  const distance = radius * (MIN_TARGET_DISTANCE + Math.max(0, Math.min(distanceUnit, 1)) * (1 - MIN_TARGET_DISTANCE));

  return {
    x: home.x + Math.cos(angle) * distance,
    z: home.z + Math.sin(angle) * distance,
  };
}

export function createAnimalWanderState(home: PlanarPoint, target: PlanarPoint = home): AnimalWanderState {
  return {
    position: { ...home },
    target: { ...target },
    waitTimer: 0,
    rotationY: 0,
  };
}

export function updateAnimalWander({
  state,
  home,
  radius,
  speed,
  delta,
  nextRandom,
}: {
  state: AnimalWanderState;
  home: PlanarPoint;
  radius: number;
  speed: number;
  delta: number;
  nextRandom: () => number;
}): AnimalWanderUpdate {
  if (state.waitTimer > 0) {
    const waitTimer = Math.max(0, state.waitTimer - delta);
    if (waitTimer > 0) {
      return { ...state, waitTimer, isMoving: false };
    }

    return {
      ...state,
      target: chooseAnimalWanderTarget(home, radius, nextRandom(), nextRandom()),
      waitTimer: 0,
      isMoving: false,
    };
  }

  const dx = state.target.x - state.position.x;
  const dz = state.target.z - state.position.z;
  const distance = Math.hypot(dx, dz);

  if (distance <= ARRIVAL_DISTANCE) {
    return {
      ...state,
      position: { ...state.target },
      waitTimer: 0.7 + nextRandom() * 1.2,
      isMoving: false,
    };
  }

  const step = Math.min(speed * delta, distance);
  const nextPosition = clampToRadius(
    {
      x: state.position.x + (dx / distance) * step,
      z: state.position.z + (dz / distance) * step,
    },
    home,
    radius
  );

  return {
    ...state,
    position: nextPosition,
    rotationY: Math.atan2(-dz, dx),
    isMoving: true,
  };
}

function clampToRadius(position: PlanarPoint, home: PlanarPoint, radius: number): PlanarPoint {
  const dx = position.x - home.x;
  const dz = position.z - home.z;
  const distance = Math.hypot(dx, dz);

  if (distance <= radius || distance === 0) {
    return position;
  }

  return {
    x: home.x + (dx / distance) * radius,
    z: home.z + (dz / distance) * radius,
  };
}
