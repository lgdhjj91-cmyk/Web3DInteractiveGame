export type PlanarPoint = {
  x: number;
  z: number;
};

export type AnimalHabitat = {
  center: PlanarPoint;
  radiusX: number;
  radiusZ: number;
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

export function chooseAnimalWanderTargetInHabitat(habitat: AnimalHabitat, angleUnit: number, distanceUnit: number): PlanarPoint {
  const angle = angleUnit * Math.PI * 2;
  const distance = MIN_TARGET_DISTANCE + clampUnit(distanceUnit) * (1 - MIN_TARGET_DISTANCE);
  return {
    x: habitat.center.x + Math.cos(angle) * habitat.radiusX * distance,
    z: habitat.center.z + Math.sin(angle) * habitat.radiusZ * distance,
  };
}

export function isPointInsideAnimalHabitat(position: PlanarPoint, habitat: AnimalHabitat) {
  const normalizedX = (position.x - habitat.center.x) / habitat.radiusX;
  const normalizedZ = (position.z - habitat.center.z) / habitat.radiusZ;
  return normalizedX * normalizedX + normalizedZ * normalizedZ <= 1 + Number.EPSILON * 8;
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
  habitat,
  speed,
  delta,
  nextRandom,
}: {
  state: AnimalWanderState;
  home?: PlanarPoint;
  radius?: number;
  habitat?: AnimalHabitat;
  speed: number;
  delta: number;
  nextRandom: () => number;
}): AnimalWanderUpdate {
  const resolvedHabitat = habitat ?? circularHabitat(home ?? state.position, radius ?? 0);
  if (state.waitTimer > 0) {
    const waitTimer = Math.max(0, state.waitTimer - delta);
    if (waitTimer > 0) {
      return { ...state, waitTimer, isMoving: false };
    }

    return {
      ...state,
      target: chooseAnimalWanderTargetInHabitat(resolvedHabitat, nextRandom(), nextRandom()),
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
  const nextPosition = clampToHabitat(
    {
      x: state.position.x + (dx / distance) * step,
      z: state.position.z + (dz / distance) * step,
    },
    resolvedHabitat,
  );

  return {
    ...state,
    position: nextPosition,
    rotationY: Math.atan2(-dz, dx),
    isMoving: true,
  };
}

function circularHabitat(home: PlanarPoint, radius: number): AnimalHabitat {
  return { center: home, radiusX: radius, radiusZ: radius };
}

function clampUnit(value: number) {
  return Math.max(0, Math.min(value, 1));
}

function clampToHabitat(position: PlanarPoint, habitat: AnimalHabitat): PlanarPoint {
  if (isPointInsideAnimalHabitat(position, habitat)) return position;

  const normalizedX = (position.x - habitat.center.x) / habitat.radiusX;
  const normalizedZ = (position.z - habitat.center.z) / habitat.radiusZ;
  const normalizedDistance = Math.hypot(normalizedX, normalizedZ);
  return {
    x: habitat.center.x + (normalizedX / normalizedDistance) * habitat.radiusX,
    z: habitat.center.z + (normalizedZ / normalizedDistance) * habitat.radiusZ,
  };
}
