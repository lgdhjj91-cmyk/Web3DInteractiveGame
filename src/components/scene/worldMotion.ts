import type { Vec3 } from "../../types";

export function getBarnAnimalHomes(barn: Vec3): Record<"cow" | "sheep" | "pig" | "llama" | "chicken", Vec3> {
  return {
    cow: [barn[0] + 3, barn[1], barn[2] - 2],
    sheep: [barn[0] - 2.4, barn[1], barn[2] - 2.6],
    pig: [barn[0] + 2.2, barn[1], barn[2] + 2.7],
    llama: [barn[0] - 3.2, barn[1], barn[2] + 2.5],
    chicken: [barn[0] + 1.4, barn[1], barn[2] + 3.6],
  };
}

export type CloudDriftConfig = {
  minX: number;
  maxX: number;
  baseY: number;
  speed: number;
  phase: number;
  bobAmplitude: number;
};

export function cloudDriftPosition(time: number, config: CloudDriftConfig): readonly [number, number] {
  const span = Math.max(0.001, config.maxX - config.minX);
  const distance = positiveModulo(time * config.speed + config.phase, span);
  return [
    config.minX + distance,
    config.baseY + Math.sin(time * 0.22 + config.phase) * config.bobAmplitude,
  ];
}

export function loopedMotion(time: number, duration: number, range: number) {
  return ((time % duration) / duration) * range * 2 - range;
}

export function smokePuffPhase(phase: number) {
  const value = ((phase % 1) + 1) % 1;
  return { y: 0.2 + value * 2.4, scale: 0.6 + value * 0.8, opacity: 0.7 * (1 - value) };
}

export function riverFlowOffset(time: number, index: number, length: number) {
  return ((time * 0.9 + index * 0.72) % length) - length / 2;
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
