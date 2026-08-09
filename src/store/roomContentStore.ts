import { create } from "zustand";

export const ROOM_CONTENT_STORAGE_KEY = "pastel-plaza-room-content:v1";
export const UNCATEGORIZED_BOOKMARK_GROUP_ID = "uncategorized";

export type RoomBookmarkGroup = {
  id: string;
  name: string;
};

export type RoomBookmark = {
  id: string;
  title: string;
  url: string;
  groupId: string;
};

export type RoomContent = {
  photoDataUrl: string | null;
  wallFramePhotos: {
    left: string | null;
    right: string | null;
  };
  bookmarkGroups: RoomBookmarkGroup[];
  bookmarks: RoomBookmark[];
  whiteboardMemo: string;
  whiteboardDrawingDataUrl: string | null;
  sleepCount: number;
  lastSleptAt: string | null;
};

export type WallFrameId = keyof RoomContent["wallFramePhotos"];

type BookmarkInput = {
  title: string;
  url: string;
  groupId?: string;
};

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

type RoomContentStore = {
  content: RoomContent;
  setPhotoDataUrl: (photoDataUrl: string | null) => void;
  setWallFramePhoto: (frameId: WallFrameId, photoDataUrl: string | null) => void;
  createBookmarkGroupEntry: (name: string) => void;
  renameBookmarkGroupEntry: (groupId: string, name: string) => void;
  deleteBookmarkGroupEntry: (groupId: string) => void;
  addBookmarkEntry: (input: BookmarkInput) => void;
  removeBookmarkEntry: (id: string) => void;
  setWhiteboardMemo: (memo: string) => void;
  setWhiteboardDrawing: (drawingDataUrl: string | null) => void;
  sleep: (now?: Date) => void;
};

export const useRoomContentStore = create<RoomContentStore>((set, get) => ({
  content: loadRoomContent(),
  setPhotoDataUrl: (photoDataUrl) => {
    const content = savePhoto(get().content, photoDataUrl);
    saveRoomContent(undefined, content);
    set({ content });
  },
  setWallFramePhoto: (frameId, photoDataUrl) => {
    const content = saveWallFramePhoto(get().content, frameId, photoDataUrl);
    saveRoomContent(undefined, content);
    set({ content });
  },
  createBookmarkGroupEntry: (name) => {
    const content = createBookmarkGroup(get().content, name);
    saveRoomContent(undefined, content);
    set({ content });
  },
  renameBookmarkGroupEntry: (groupId, name) => {
    const content = renameBookmarkGroup(get().content, groupId, name);
    saveRoomContent(undefined, content);
    set({ content });
  },
  deleteBookmarkGroupEntry: (groupId) => {
    const content = deleteBookmarkGroup(get().content, groupId);
    saveRoomContent(undefined, content);
    set({ content });
  },
  addBookmarkEntry: (input) => {
    const content = addBookmark(get().content, input);
    saveRoomContent(undefined, content);
    set({ content });
  },
  removeBookmarkEntry: (id) => {
    const content = removeBookmark(get().content, id);
    saveRoomContent(undefined, content);
    set({ content });
  },
  setWhiteboardMemo: (memo) => {
    const content = saveWhiteboardMemo(get().content, memo);
    saveRoomContent(undefined, content);
    set({ content });
  },
  setWhiteboardDrawing: (drawingDataUrl) => {
    const content = saveWhiteboardDrawing(get().content, drawingDataUrl);
    saveRoomContent(undefined, content);
    set({ content });
  },
  sleep: (now) => {
    const content = sleepInBed(get().content, now);
    saveRoomContent(undefined, content);
    set({ content });
  },
}));

export function createDefaultRoomContent(): RoomContent {
  return {
    photoDataUrl: null,
    wallFramePhotos: { left: null, right: null },
    bookmarkGroups: [],
    bookmarks: [],
    whiteboardMemo: "",
    whiteboardDrawingDataUrl: null,
    sleepCount: 0,
    lastSleptAt: null,
  };
}

export function loadRoomContent(storage: StorageLike | undefined = getBrowserStorage()): RoomContent {
  if (!storage) {
    return createDefaultRoomContent();
  }

  try {
    const raw = storage.getItem(ROOM_CONTENT_STORAGE_KEY);
    if (!raw) {
      return createDefaultRoomContent();
    }

    return normalizeRoomContent(JSON.parse(raw));
  } catch {
    return createDefaultRoomContent();
  }
}

export function saveRoomContent(storage: StorageLike | undefined = getBrowserStorage(), content: RoomContent) {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(ROOM_CONTENT_STORAGE_KEY, JSON.stringify(normalizeRoomContent(content)));
  } catch {
    // localStorage can throw in private browsing, disabled storage, or quota overflow.
  }
}

export function savePhoto(content: RoomContent, photoDataUrl: string | null): RoomContent {
  return {
    ...content,
    photoDataUrl: typeof photoDataUrl === "string" && photoDataUrl.length > 0 ? photoDataUrl : null,
  };
}

export function saveWallFramePhoto(content: RoomContent, frameId: WallFrameId, photoDataUrl: string | null): RoomContent {
  return {
    ...content,
    wallFramePhotos: {
      ...content.wallFramePhotos,
      [frameId]: typeof photoDataUrl === "string" && photoDataUrl.length > 0 ? photoDataUrl : null,
    },
  };
}

export function addBookmark(content: RoomContent, input: BookmarkInput): RoomContent {
  const url = new URL(input.url);
  const title = input.title.trim() || url.hostname;
  const requestedGroupId = input.groupId;
  const groupId = requestedGroupId && (requestedGroupId === UNCATEGORIZED_BOOKMARK_GROUP_ID || content.bookmarkGroups.some((group) => group.id === requestedGroupId))
    ? requestedGroupId
    : UNCATEGORIZED_BOOKMARK_GROUP_ID;

  return {
    ...content,
    bookmarks: [
      ...content.bookmarks,
      {
        id: `bookmark-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        url: url.toString(),
        groupId,
      },
    ],
  };
}

export function createBookmarkGroup(content: RoomContent, name: string): RoomContent {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return content;
  }

  return {
    ...content,
    bookmarkGroups: [
      ...content.bookmarkGroups,
      {
        id: `bookmark-group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        name: trimmedName,
      },
    ],
  };
}

export function renameBookmarkGroup(content: RoomContent, groupId: string, name: string): RoomContent {
  const trimmedName = name.trim();
  if (groupId === UNCATEGORIZED_BOOKMARK_GROUP_ID || !trimmedName || !content.bookmarkGroups.some((group) => group.id === groupId)) {
    return content;
  }

  return {
    ...content,
    bookmarkGroups: content.bookmarkGroups.map((group) => group.id === groupId ? { ...group, name: trimmedName } : group),
  };
}

export function deleteBookmarkGroup(content: RoomContent, groupId: string): RoomContent {
  if (groupId === UNCATEGORIZED_BOOKMARK_GROUP_ID || !content.bookmarkGroups.some((group) => group.id === groupId)) {
    return content;
  }

  return {
    ...content,
    bookmarkGroups: content.bookmarkGroups.filter((group) => group.id !== groupId),
    bookmarks: content.bookmarks.map((bookmark) => bookmark.groupId === groupId
      ? { ...bookmark, groupId: UNCATEGORIZED_BOOKMARK_GROUP_ID }
      : bookmark),
  };
}

export function removeBookmark(content: RoomContent, id: string): RoomContent {
  return {
    ...content,
    bookmarks: content.bookmarks.filter((bookmark) => bookmark.id !== id),
  };
}

export function saveWhiteboardMemo(content: RoomContent, whiteboardMemo: string): RoomContent {
  return {
    ...content,
    whiteboardMemo,
  };
}

export function saveWhiteboardDrawing(content: RoomContent, whiteboardDrawingDataUrl: string | null): RoomContent {
  return {
    ...content,
    whiteboardDrawingDataUrl:
      typeof whiteboardDrawingDataUrl === "string" && whiteboardDrawingDataUrl.length > 0 ? whiteboardDrawingDataUrl : null,
  };
}

export function sleepInBed(content: RoomContent, now = new Date()): RoomContent {
  return {
    ...content,
    sleepCount: content.sleepCount + 1,
    lastSleptAt: now.toISOString(),
  };
}

function normalizeRoomContent(value: unknown): RoomContent {
  const defaults = createDefaultRoomContent();
  if (!value || typeof value !== "object") {
    return defaults;
  }

  const candidate = value as Partial<RoomContent>;
  const bookmarkGroups = normalizeBookmarkGroups(candidate.bookmarkGroups);
  const knownGroupIds = new Set(bookmarkGroups.map((group) => group.id));

  return {
    photoDataUrl: typeof candidate.photoDataUrl === "string" ? candidate.photoDataUrl : null,
    wallFramePhotos: normalizeWallFramePhotos(candidate.wallFramePhotos),
    bookmarkGroups,
    bookmarks: Array.isArray(candidate.bookmarks) ? candidate.bookmarks.flatMap((bookmark) => normalizeBookmark(bookmark, knownGroupIds)) : [],
    whiteboardMemo: typeof candidate.whiteboardMemo === "string" ? candidate.whiteboardMemo : "",
    whiteboardDrawingDataUrl: typeof candidate.whiteboardDrawingDataUrl === "string" ? candidate.whiteboardDrawingDataUrl : null,
    sleepCount: typeof candidate.sleepCount === "number" && Number.isFinite(candidate.sleepCount) ? candidate.sleepCount : 0,
    lastSleptAt: typeof candidate.lastSleptAt === "string" ? candidate.lastSleptAt : null,
  };
}

function normalizeBookmarkGroups(value: unknown): RoomBookmarkGroup[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenIds = new Set<string>();
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") {
      return [];
    }

    const candidate = entry as Partial<RoomBookmarkGroup>;
    const name = typeof candidate.name === "string" ? candidate.name.trim() : "";
    if (typeof candidate.id !== "string" || !candidate.id || candidate.id === UNCATEGORIZED_BOOKMARK_GROUP_ID || !name || seenIds.has(candidate.id)) {
      return [];
    }

    seenIds.add(candidate.id);
    return [{ id: candidate.id, name }];
  });
}

function normalizeWallFramePhotos(value: unknown): RoomContent["wallFramePhotos"] {
  if (!value || typeof value !== "object") {
    return { left: null, right: null };
  }

  const candidate = value as Partial<RoomContent["wallFramePhotos"]>;
  return {
    left: typeof candidate.left === "string" ? candidate.left : null,
    right: typeof candidate.right === "string" ? candidate.right : null,
  };
}

function normalizeBookmark(value: unknown, knownGroupIds: ReadonlySet<string>): RoomBookmark[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const candidate = value as Partial<RoomBookmark>;
  if (typeof candidate.id !== "string" || typeof candidate.title !== "string" || typeof candidate.url !== "string") {
    return [];
  }

  try {
    return [
      {
        id: candidate.id,
        title: candidate.title,
        url: new URL(candidate.url).toString(),
        groupId: typeof candidate.groupId === "string" && knownGroupIds.has(candidate.groupId)
          ? candidate.groupId
          : UNCATEGORIZED_BOOKMARK_GROUP_ID,
      },
    ];
  } catch {
    return [];
  }
}

function getBrowserStorage(): StorageLike | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.localStorage;
}
