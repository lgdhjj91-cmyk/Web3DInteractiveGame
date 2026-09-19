import { townAssetRegistry } from "../data/assetRegistry.ts";
import { isPicnicSpot } from './picnicProject.ts';

type Check = (value: unknown) => boolean;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text: Check = v => typeof v === "string";
const number: Check = v => typeof v === "number" && Number.isFinite(v);
const positive: Check = v => number(v) && (v as number) > 0;
const boolean: Check = v => typeof v === "boolean";
const nullableText: Check = v => v === null || text(v);
const array = (check: Check): Check => v => Array.isArray(v) && v.every(check);
const map = (check: Check): Check => v => record(v) && Object.values(v).every(check);
const fields = (shape: Record<string, Check>): Check => v => record(v)
  && Object.keys(v).every(key => Object.hasOwn(shape, key))
  && Object.entries(shape).every(([key, check]) => check(v[key]));
const tuple = (length: number): Check => v => Array.isArray(v) && v.length === length && v.every(number);
const strings = array(text);
const vec3 = tuple(3);
const collider: Check = v => fields({ mode: v => v === "none" })(v) || fields({
  mode: v => v === "block" || v === "platform" || v === "ramp",
  width: positive, depth: positive, height: positive, offset: vec3, rampDirection: v => v === -1 || v === 1,
})(v);
const transform: Check = v => record(v) && vec3(v.position) && number(v.rotationY) && positive(v.scaleMultiplier)
  && (v.gameplayCollider === undefined || collider(v.gameplayCollider));
const placedObject: Check = v => record(v) && text(v.id) && text(v.label)
  && (v.scene === undefined || ["town", "room", "campArea", "tentRoom", "coffeeShop", "flowerShop", "musicShop"].includes(v.scene as string))
  && typeof v.assetId === "string" && Object.hasOwn(townAssetRegistry, v.assetId)
  && vec3(v.position) && vec3(v.rotation) && vec3(v.scale) && (v.scale as number[]).every(n => n > 0)
  && record(v.metadata) && (v.metadata.gameplayCollider === undefined || collider(v.metadata.gameplayCollider));
const persisted = (version: number, state: Check): Check => fields({ version: v => v === version, state });

const SAVE_CHECKS: Record<string, Check> = {
  "pastel-plaza-build-layout": persisted(6, fields({ objects: array(placedObject), storedItems: map(number), storedCustomItems: v => v === undefined || array(placedObject)(v) })),
  "pastel-plaza-daily-quests:v1": fields({
    mainQuestRewards: v => v === undefined || (Array.isArray(v) && v.every(id => id === 'picnic' || id === 'camp' || id === 'welcome' || id === 'concert' || id === 'finale')),
    pianoRewardDates: v => v === undefined || map(text)(v),
    coins: number, dailyQuestDate: text, selectedQuestIds: strings, progressByQuestId: map(number),
    claimedByQuestId: map(boolean), dailyQuestRerollUsed: boolean, dailyCoinDate: text,
    collectedDailyCoinIds: strings, hiddenStarDate: text, collectedHiddenStarIds: strings,
  }),
  "pastel-plaza-town-progress:v1": fields({
    gatherings: v => v === undefined || fields({ picnic: boolean, camp: boolean, welcome: v => v === undefined || boolean(v), concert: v => v === undefined || boolean(v) })(v),
    welcome: v => v === undefined || fields({ stage: v => v === 'available' || v === 'planning' || v === 'complete', photo: boolean })(v),
    concert: v => v === undefined || fields({ stage: v => v === 'available' || v === 'planning' || v === 'complete', visitedRedHouse: boolean, visitedBlueHouse: boolean, visitedYellowHouse: boolean, concertPlayed: boolean })(v),
    finale: v => v === undefined || fields({ stage: v => v === 'available' || v === 'planning' || v === 'complete', starCollected: boolean, roomDecorated: boolean })(v),
    camp: v => v === undefined || fields({ stage: v => v === 'available' || v === 'planning' || v === 'complete', supplies: boolean })(v),
    picnic: v => v === undefined || fields({
      stage: v => v === 'available' || v === 'planning' || v === 'complete',
      spot: v => v === null || isPicnicSpot(v), refreshments: boolean,
    })(v),
    serviceProgressById: map(fields({ completionCount: number, lastCompletedDate: text })), totalStamps: number,
    animalErrandsByNpcId: map(fields({ status: v => v === "active" || v === "ready" || v === "claimed", acceptedAtCompletionCount: number })),
    unlockedAchievementIds: strings, celebrationQueue: strings,
  }),
  "pastel-plaza-sticker-collection:v1": fields({ collectedStickerIds: strings, completedSetIds: strings, unlockedRewardIds: strings }),
  "pastel-plaza-sticker-placements:v1": fields({ placements: array(fields({
    id: text, stickerId: text, sceneId: v => ["town", "room", "tentRoom", "campArea"].includes(v as string),
    position: vec3, quaternion: tuple(4), rotation: number, scale: positive,
  })) }),
  "pastel-plaza-npc-friendship:v1": fields({ byNpcId: map(fields({ points: number, lastTalkDate: text })), unlockedRewardIds: strings }),
  "pastel-plaza-daily-mail:v1": fields({ lastReadDate: text }),
  "pastel-plaza-room-content:v1": fields({
    photoDataUrl: nullableText, wallFramePhotos: fields({ left: nullableText, right: nullableText }),
    bookmarkGroups: array(fields({ id: text, name: text })), bookmarks: array(fields({ id: text, title: text, url: text, groupId: text })),
    whiteboardMemo: text, whiteboardDrawingDataUrl: nullableText, sleepCount: number, lastSleptAt: nullableText,
  }),
  "pastel-plaza-gallery-content:v1": fields({ items: array(fields({ id: text, text, photoDataUrl: nullableText })) }),
  "pastel-plaza-admin-layout:v3": fields({ overrides: map(transform) }),
  "pastel-plaza-sky-courier:v1": persisted(0, fields({ dateKey: text, rewarded: boolean, bestCoins: number, bestScore: number })),
  "pastel-plaza-tic-tac-toe:v1": persisted(0, fields({ dateKey: text, result: v => v === null || v === "win" || v === "loss" || v === "draw", rewarded: boolean })),
  "pastel-plaza-environment:v1": persisted(0, fields({ mode: v => v === "day" || v === "evening" || v === "night" })),
  "pastel-plaza-sound-muted:v1": boolean,
  "pastel-plaza-music-muted:v1": boolean,
};

export const SAVE_KEYS = Object.keys(SAVE_CHECKS);
export const MAX_SAVE_BYTES = 50 * 1024 * 1024;
type SaveStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type SaveGame = { format: "relax-town-save"; version: 1; exportedAt: string; data: Record<string, unknown> };
const ADMIN_KEY = "pastel-plaza-admin-layout:v3";

export function createSaveGameJson(storage: Pick<Storage, "getItem">): string {
  const data = Object.fromEntries(SAVE_KEYS.map(key => {
    const raw = storage.getItem(key);
    let value: unknown = raw === null ? null : JSON.parse(raw);
    if (key === ADMIN_KEY && record(value)) value = { overrides: value.overrides };
    return [key, value];
  }));
  const json = JSON.stringify({ format: "relax-town-save", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
  parseSaveGameJson(json);
  return json;
}

export function parseSaveGameJson(json: string): SaveGame {
  if (json.length > MAX_SAVE_BYTES) throw new Error("Save file is too large (maximum 50 MB).");
  let save: unknown;
  try {
    save = JSON.parse(json, (key, value: unknown) => {
      if (["__proto__", "constructor", "prototype"].includes(key)) throw new Error("Unsafe key");
      return value;
    });
  } catch { throw new Error("Invalid save file. Choose a game progress JSON exported from Settings."); }
  if (!record(save) || save.format !== "relax-town-save") throw new Error("This is not a game save file. Use a progress save exported from Settings.");
  if (save.version !== 1) throw new Error("This save version is not supported by this game.");
  if (typeof save.exportedAt !== "string" || !Number.isFinite(Date.parse(save.exportedAt)) || !record(save.data)) throw new Error("Invalid save file information.");
  const data = save.data;
  if (Object.keys(data).length !== SAVE_KEYS.length || !SAVE_KEYS.every(key => Object.hasOwn(data, key))) throw new Error("Incomplete or invalid save file.");
  for (const key of SAVE_KEYS) {
    if (data[key] !== null && !SAVE_CHECKS[key](data[key])) throw new Error(`Invalid saved data: ${key}. Nothing has been imported.`);
  }
  return save as SaveGame;
}

export function importSaveGame(storage: SaveStorage, input: SaveGame) {
  const save = parseSaveGameJson(JSON.stringify(input));
  const previous = new Map(SAVE_KEYS.map(key => [key, storage.getItem(key)]));
  let passwordHash: unknown = null;
  try { passwordHash = JSON.parse(previous.get(ADMIN_KEY) ?? "null")?.passwordHash ?? null; } catch { /* No valid local credential. */ }
  const next = new Map(SAVE_KEYS.map(key => {
    let value = save.data[key];
    if (key === ADMIN_KEY && (value !== null || typeof passwordHash === "string")) {
      value = { ...(record(value) ? value : { overrides: {} }), passwordHash: typeof passwordHash === "string" ? passwordHash : null };
    }
    return [key, value === null ? null : JSON.stringify(value)] as const;
  }));
  try {
    // Free the old save's quota before writing the replacement.
    for (const key of SAVE_KEYS) storage.removeItem(key);
    for (const [key, value] of next) if (value !== null) storage.setItem(key, value);
  } catch {
    try {
      for (const key of SAVE_KEYS) storage.removeItem(key);
      for (const [key, value] of previous) if (value !== null) storage.setItem(key, value);
    } catch { throw new Error("Browser storage is unavailable. Recovery could not finish; keep this page open and use Download previous save before reloading."); }
    throw new Error("Import failed, possibly because browser storage is full. Your previous save was restored.");
  }
}
