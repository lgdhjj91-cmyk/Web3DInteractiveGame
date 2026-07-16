export function shouldShowWorldLabel(distance: number, radius: number) {
  return Number.isFinite(distance) && Number.isFinite(radius) && radius >= 0 && distance <= radius;
}
