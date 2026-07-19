import type { Vec3 } from "../types";

type NudgeKey = {
  code: string;
  shiftKey?: boolean;
  altKey?: boolean;
};

export function getAdminNudge(input: NudgeKey): Vec3 | null {
  const step = input.altKey ? 0.01 : input.shiftKey ? 1 : 0.1;
  switch (input.code) {
    case "KeyA":
    case "ArrowLeft": return [-step, 0, 0];
    case "KeyD":
    case "ArrowRight": return [step, 0, 0];
    case "KeyW":
    case "ArrowUp": return [0, 0, -step];
    case "KeyS":
    case "ArrowDown": return [0, 0, step];
    case "KeyQ":
    case "PageDown": return [0, -step, 0];
    case "KeyE":
    case "PageUp": return [0, step, 0];
    default: return null;
  }
}

export function nudgePosition(position: Vec3, delta: Vec3): Vec3 {
  return position.map((coordinate, index) => roundCoordinate(coordinate + delta[index])) as Vec3;
}

function roundCoordinate(value: number) {
  return Math.round(value * 1000) / 1000;
}
