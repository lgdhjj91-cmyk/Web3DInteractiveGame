import type { Vec3 } from '../types.ts';
import { getShopCategory } from '../editor/shopCatalog.ts';
export type WelcomeProject = { stage: 'available' | 'planning' | 'complete'; photo: boolean };
export const WELCOME_CENTER: Vec3 = [5, 0, -6];
export const PHOTO_POSITION: Vec3 = [-2.25, 1.4, -3.2];
export function normalizeWelcome(value: unknown): WelcomeProject {
  const p = value as Partial<WelcomeProject> | null;
  return p && (p.stage === 'planning' || p.stage === 'complete')
    ? { stage: p.stage === 'complete' && p.photo !== true ? 'planning' : p.stage, photo: p.photo === true }
    : { stage: 'available', photo: false };
}
type Item = { id: string; assetId: string; label: string; scene?: string; position: Vec3; scale: Vec3; metadata: Record<string, unknown> };
type Sticker = { sceneId: string; position: Vec3 };
export function isWelcomePurchase(item: Item) {
  return ['Furniture', 'Nature', 'Decorations'].includes(getShopCategory(String(item.metadata.modelUrl ?? item.assetId), item.label));
}
export function nearWelcome(position: readonly number[]) {
  return Math.hypot(position[0] - WELCOME_CENTER[0], position[2] - WELCOME_CENTER[2]) <= 4;
}
export function getWelcomeReadiness(project: WelcomeProject, objects: readonly Item[], stickers: readonly Sticker[], pendingId?: string | null) {
  const paid = objects.filter(o => o.id !== pendingId && o.metadata.welcomeReceipt === o.id && Number(o.metadata.welcomeCost) > 0 && isWelcomePurchase(o));
  const purchased = paid.length > 0;
  const placed = paid.some(o => o.scene === 'town' && nearWelcome(o.position) && Math.abs(o.position[1]) < 0.75 && o.scale.every(n => Number.isFinite(n) && n > 0) && !(typeof o.metadata.opacity === 'number' && o.metadata.opacity < 0.5));
  const sticker = stickers.some(s => s.sceneId === 'town' && nearWelcome(s.position));
  return { purchased, placed, sticker, ready: project.stage !== 'available' && project.photo && purchased && placed && sticker };
}
