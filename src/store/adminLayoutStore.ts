import { ROOM_COLLISION_IDS, isRoomCollisionId, getRoomCollisionTransform, type RoomCollisionId } from "../data/roomCollisionLayout.ts";
import { create } from "zustand";
import { townEditableAssetIds, townLayoutItems, type TownEditableAssetId, type TownLayoutItem } from "../data/townLayout.ts";
import { ROOM_EDITABLE_ASSET_IDS, roomLayoutItems, type RoomEditableAssetId } from "../data/roomLayout.ts";
import type { Vec3 } from "../types";
import { normalizeGameplayCollider, type GameplayColliderConfig } from "../game/gameplaySurfaces.ts";
import {
  getInteriorNpcAdminTransform,
  INTERIOR_NPC_LAYOUT_IDS,
  isInteriorNpcLayoutId,
  type InteriorNpcLayoutId,
} from "../data/interiorNpcLayout.ts";
import {
  getInteriorExitAdminTransform,
  INTERIOR_EXIT_LAYOUT_IDS,
  isInteriorExitLayoutId,
  type InteriorExitLayoutId,
} from "../data/interiorExitLayout.ts";

export const ADMIN_LAYOUT_STORAGE_KEY = "pastel-plaza-admin-layout:v3";
export const ADMIN_SESSION_STORAGE_KEY = "pastel-plaza-admin-session:v1";
export const ADMIN_LAYOUT_ASSET_IDS = [...townEditableAssetIds, ...ROOM_EDITABLE_ASSET_IDS, ...ROOM_COLLISION_IDS, ...INTERIOR_NPC_LAYOUT_IDS, ...INTERIOR_EXIT_LAYOUT_IDS] as const;

export type AdminLayoutAssetId = TownEditableAssetId | RoomEditableAssetId | RoomCollisionId | InteriorNpcLayoutId | InteriorExitLayoutId;

export type AdminLayoutTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
  gameplayCollider?: GameplayColliderConfig | { mode: "none" };
};

export type AdminLayoutContent = {
  passwordHash: string | null;
  overrides: Partial<Record<AdminLayoutAssetId, AdminLayoutTransform>>;
};

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
};

type AdminLayoutStore = {
  content: AdminLayoutContent;
  isUnlocked: boolean;
  isDragEnabled: boolean;
  isMovementUnlocked: boolean;
  isObjectDragging: boolean;
  selectedAssetId: AdminLayoutAssetId;
  isOpen: boolean;
  unlock: (password: string) => boolean;
  lock: () => void;
  setDragEnabled: (isEnabled: boolean) => void;
  setMovementUnlocked: (isUnlocked: boolean) => void;
  setObjectDragging: (isDragging: boolean) => void;
  selectAsset: (assetId: AdminLayoutAssetId) => void;
  updateTransform: (assetId: AdminLayoutAssetId, transform: AdminLayoutTransform) => void;
  resetTransform: (assetId: AdminLayoutAssetId) => void;
  setOpen: (isOpen: boolean) => void;
};

export const useAdminLayoutStore = create<AdminLayoutStore>((set, get) => ({
  content: loadAdminLayoutContent(),
  isUnlocked: false,
  isDragEnabled: false,
  isMovementUnlocked: false,
  isObjectDragging: false,
  selectedAssetId: "camp-nature-island",
  isOpen: false,
  unlock: (password) => {
    const configuredPassword = getConfiguredAdminPassword();
    const isUnlocked = isAdminPasswordAccepted(password, configuredPassword);
    if (isUnlocked) {
      rememberAdminSession(undefined, configuredPassword);
      set({ isUnlocked: true });
    }
    return isUnlocked;
  },
  lock: () => {
    clearAdminSession();
    set({ isUnlocked: false, isDragEnabled: false, isMovementUnlocked: false, isObjectDragging: false, isOpen: false });
  },
  setDragEnabled: (isDragEnabled) => set({ isDragEnabled, ...(isDragEnabled ? {} : { isObjectDragging: false }) }),
  setMovementUnlocked: (isMovementUnlocked) => set({ isMovementUnlocked }),
  setObjectDragging: (isObjectDragging) => set({ isObjectDragging }),
  selectAsset: (selectedAssetId) => set({ selectedAssetId }),
  updateTransform: (assetId, transform) => {
    const content = saveAdminLayoutTransform(get().content, assetId, transform);
    saveAdminLayoutContent(undefined, content);
    set({ content, selectedAssetId: assetId });
  },
  resetTransform: (assetId) => {
    const content = resetAdminLayoutTransform(get().content, assetId);
    saveAdminLayoutContent(undefined, content);
    set({ content, selectedAssetId: assetId });
  },
  setOpen: (isOpen) => set({ isOpen }),
}));

export function createDefaultAdminLayoutContent(): AdminLayoutContent {
  return { passwordHash: null, overrides: {} };
}

export function loadAdminLayoutContent(storage: StorageLike | undefined = getBrowserStorage()): AdminLayoutContent {
  if (!storage) {
    return createDefaultAdminLayoutContent();
  }

  try {
    const raw = storage.getItem(ADMIN_LAYOUT_STORAGE_KEY);
    return raw ? normalizeAdminLayoutContent(JSON.parse(raw)) : createDefaultAdminLayoutContent();
  } catch {
    return createDefaultAdminLayoutContent();
  }
}

export function saveAdminLayoutContent(
  storage: StorageLike | undefined = getBrowserStorage(),
  content: AdminLayoutContent
) {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(ADMIN_LAYOUT_STORAGE_KEY, JSON.stringify(normalizeAdminLayoutContent(content)));
  } catch {
    // A local editor should remain usable if browser storage is unavailable.
  }
}

export function createPasswordHash(password: string) {
  let hash = 2166136261;
  for (const character of password.trim()) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16);
}

export function getConfiguredAdminPassword() {
  return typeof import.meta.env?.VITE_ADMIN_PASSWORD === "string" ? import.meta.env.VITE_ADMIN_PASSWORD : "";
}

export function isAdminPasswordAccepted(password: string, configuredPassword = getConfiguredAdminPassword()) {
  return configuredPassword.length > 0 && password === configuredPassword;
}

export function createAdminSessionMarker(password: string) {
  return createPasswordHash(`admin-session:${password}`);
}

export function rememberAdminSession(
  storage: StorageLike | undefined = getBrowserSessionStorage(),
  configuredPassword = getConfiguredAdminPassword()
) {
  if (!storage || !configuredPassword) return;
  try {
    storage.setItem(ADMIN_SESSION_STORAGE_KEY, createAdminSessionMarker(configuredPassword));
  } catch {
    // Admin login still works for the current page if session storage is unavailable.
  }
}

export function isAdminSessionUnlocked(
  storage: StorageLike | undefined = getBrowserSessionStorage(),
  configuredPassword = getConfiguredAdminPassword()
) {
  if (!storage || !configuredPassword) return false;
  try {
    return storage.getItem(ADMIN_SESSION_STORAGE_KEY) === createAdminSessionMarker(configuredPassword);
  } catch {
    return false;
  }
}

export function clearAdminSession(storage: StorageLike | undefined = getBrowserSessionStorage()) {
  try {
    storage?.removeItem?.(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // An explicit logout can still lock the in-memory store.
  }
}

export function saveAdminPassword(content: AdminLayoutContent, password: string): AdminLayoutContent {
  return {
    ...content,
    passwordHash: createPasswordHash(password),
  };
}

export function verifyAdminPassword(content: AdminLayoutContent, password: string) {
  return Boolean(content.passwordHash) && content.passwordHash === createPasswordHash(password);
}

export function saveAdminLayoutTransform(
  content: AdminLayoutContent,
  assetId: AdminLayoutAssetId,
  transform: AdminLayoutTransform
): AdminLayoutContent {
  if (!isAdminLayoutAssetId(assetId) || !isAdminLayoutTransform(transform)) {
    return content;
  }

  return {
    ...content,
    overrides: {
      ...content.overrides,
      [assetId]: cloneTransform(transform),
    },
  };
}

export function resetAdminLayoutTransform(content: AdminLayoutContent, assetId: AdminLayoutAssetId): AdminLayoutContent {
  if (!isAdminLayoutAssetId(assetId) || !(assetId in content.overrides)) {
    return content;
  }

  const { [assetId]: _removed, ...overrides } = content.overrides;
  return { ...content, overrides };
}

export function applyAdminLayoutOverrides(
  items: readonly TownLayoutItem[],
  overrides: AdminLayoutContent["overrides"]
): TownLayoutItem[] {
  return items.map((item) => {
    if (!isAdminLayoutAssetId(item.id)) {
      return item;
    }

    const override = overrides[item.id];
    if (!override) {
      return item;
    }

    return {
      ...item,
      position: [...override.position],
      rotation: [0, override.rotationY, 0],
      scale: item.scale.map((value) => value * override.scaleMultiplier) as Vec3,
      ...(override.gameplayCollider ? {
        metadata: { ...item.metadata, gameplayCollider: cloneGameplayCollider(override.gameplayCollider) },
      } : {}),
    };
  });
}

export function getAdminLayoutTransform(
  assetId: AdminLayoutAssetId,
  overrides: AdminLayoutContent["overrides"]
): AdminLayoutTransform {
  const override = overrides[assetId];
  if (override) {
    return cloneTransform(override);
  }

  if (isRoomCollisionId(assetId)) return getRoomCollisionTransform(assetId);

  const item = townLayoutItems.find((candidate) => candidate.id === assetId);
  if (item) {
    const gameplayCollider = item.metadata?.gameplayCollider
      ? cloneGameplayCollider(item.metadata.gameplayCollider as NonNullable<AdminLayoutTransform["gameplayCollider"]>)
      : undefined;
    return {
      position: [...item.position],
      rotationY: item.rotation[1],
      scaleMultiplier: 1,
      ...(gameplayCollider ? { gameplayCollider } : {}),
    };
  }

  const roomItem = roomLayoutItems.find((candidate) => candidate.id === assetId);
  if (roomItem) {
    return {
      position: [...roomItem.position],
      rotationY: roomItem.rotationY,
      scaleMultiplier: 1,
    };
  }

  if (isInteriorNpcLayoutId(assetId)) {
    return getInteriorNpcAdminTransform(assetId, overrides);
  }

  if (isInteriorExitLayoutId(assetId)) {
    return getInteriorExitAdminTransform(assetId, overrides);
  }

  throw new Error(`Missing editable admin asset: ${assetId}`);
}

function normalizeAdminLayoutContent(value: unknown): AdminLayoutContent {
  if (!value || typeof value !== "object") {
    return createDefaultAdminLayoutContent();
  }

  const candidate = value as Partial<AdminLayoutContent>;
  const overrides = candidate.overrides && typeof candidate.overrides === "object" ? candidate.overrides : {};

  return {
    passwordHash: typeof candidate.passwordHash === "string" && candidate.passwordHash.length > 0 ? candidate.passwordHash : null,
    overrides: ADMIN_LAYOUT_ASSET_IDS.reduce<AdminLayoutContent["overrides"]>((result, assetId) => {
      const transform = (overrides as Partial<Record<AdminLayoutAssetId, unknown>>)[assetId];
      if (isAdminLayoutTransform(transform)) {
        result[assetId] = cloneTransform(transform);
      }
      return result;
    }, {}),
  };
}

function isAdminLayoutAssetId(value: string): value is AdminLayoutAssetId {
  return (ADMIN_LAYOUT_ASSET_IDS as readonly string[]).includes(value);
}

function isAdminLayoutTransform(value: unknown): value is AdminLayoutTransform {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<AdminLayoutTransform>;
  return (
    isVec3(candidate.position) &&
    typeof candidate.rotationY === "number" &&
    Number.isFinite(candidate.rotationY) &&
    typeof candidate.scaleMultiplier === "number" &&
    Number.isFinite(candidate.scaleMultiplier) &&
    candidate.scaleMultiplier > 0 &&
    (!Object.prototype.hasOwnProperty.call(candidate, "gameplayCollider") || normalizeAdminGameplayCollider(candidate.gameplayCollider) !== undefined)
  );
}

function isVec3(value: unknown): value is Vec3 {
  return Array.isArray(value) && value.length === 3 && value.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate));
}

function cloneTransform(transform: AdminLayoutTransform): AdminLayoutTransform {
  const gameplayCollider = normalizeAdminGameplayCollider(transform.gameplayCollider);
  return {
    position: [...transform.position],
    rotationY: transform.rotationY,
    scaleMultiplier: transform.scaleMultiplier,
    ...(gameplayCollider ? { gameplayCollider } : {}),
  };
}

function normalizeAdminGameplayCollider(value: unknown): AdminLayoutTransform["gameplayCollider"] {
  if (value && typeof value === "object" && (value as { mode?: unknown }).mode === "none") return { mode: "none" };
  return normalizeGameplayCollider(value) ?? undefined;
}

function cloneGameplayCollider(collider: NonNullable<AdminLayoutTransform["gameplayCollider"]>) {
  return collider.mode === "none" ? { mode: "none" as const } : { ...collider, offset: [...collider.offset] as Vec3 };
}

function getBrowserStorage(): StorageLike | undefined {
  return typeof window === "undefined" ? undefined : window.localStorage;
}

function getBrowserSessionStorage(): StorageLike | undefined {
  return typeof window === "undefined" ? undefined : window.sessionStorage;
}
