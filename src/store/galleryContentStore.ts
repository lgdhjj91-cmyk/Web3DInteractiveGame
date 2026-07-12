import { create } from "zustand";

export const GALLERY_CONTENT_STORAGE_KEY = "pastel-plaza-gallery-content:v1";

export type GalleryItem = {
  id: string;
  text: string;
  photoDataUrl: string | null;
};

export type GalleryContent = {
  items: GalleryItem[];
};

type GalleryItemInput = {
  text?: string;
  photoDataUrl?: string | null;
};

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

type GalleryContentStore = {
  content: GalleryContent;
  addGalleryItem: (input: GalleryItemInput) => void;
  removeGalleryItem: (id: string) => void;
};

export const useGalleryContentStore = create<GalleryContentStore>((set, get) => ({
  content: loadGalleryContent(),
  addGalleryItem: (input) => {
    const content = addGalleryItem(get().content, input);
    saveGalleryContent(undefined, content);
    set({ content });
  },
  removeGalleryItem: (id) => {
    const content = removeGalleryItem(get().content, id);
    saveGalleryContent(undefined, content);
    set({ content });
  },
}));

export function createDefaultGalleryContent(): GalleryContent {
  return {
    items: [],
  };
}

export function loadGalleryContent(storage: StorageLike | undefined = getBrowserStorage()): GalleryContent {
  if (!storage) {
    return createDefaultGalleryContent();
  }

  try {
    const raw = storage.getItem(GALLERY_CONTENT_STORAGE_KEY);
    if (!raw) {
      return createDefaultGalleryContent();
    }

    return normalizeGalleryContent(JSON.parse(raw));
  } catch {
    return createDefaultGalleryContent();
  }
}

export function saveGalleryContent(storage: StorageLike | undefined = getBrowserStorage(), content: GalleryContent) {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(GALLERY_CONTENT_STORAGE_KEY, JSON.stringify(normalizeGalleryContent(content)));
  } catch {
    // localStorage may be unavailable or full; the modal can still work for the current render.
  }
}

export function addGalleryItem(content: GalleryContent, input: GalleryItemInput): GalleryContent {
  const text = typeof input.text === "string" ? input.text.trim() : "";
  const photoDataUrl = typeof input.photoDataUrl === "string" && input.photoDataUrl.length > 0 ? input.photoDataUrl : null;

  if (!text && !photoDataUrl) {
    return content;
  }

  return {
    ...content,
    items: [
      ...content.items,
      {
        id: `gallery-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        text,
        photoDataUrl,
      },
    ],
  };
}

export function removeGalleryItem(content: GalleryContent, id: string): GalleryContent {
  return {
    ...content,
    items: content.items.filter((item) => item.id !== id),
  };
}

function normalizeGalleryContent(value: unknown): GalleryContent {
  if (!value || typeof value !== "object") {
    return createDefaultGalleryContent();
  }

  const candidate = value as Partial<GalleryContent>;

  return {
    items: Array.isArray(candidate.items) ? candidate.items.flatMap(normalizeGalleryItem) : [],
  };
}

function normalizeGalleryItem(value: unknown): GalleryItem[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const candidate = value as Partial<GalleryItem>;
  if (typeof candidate.id !== "string" || !candidate.id.startsWith("gallery-") || typeof candidate.text !== "string") {
    return [];
  }

  if (candidate.photoDataUrl !== null && typeof candidate.photoDataUrl !== "string") {
    return [];
  }

  return [
    {
      id: candidate.id,
      text: candidate.text,
      photoDataUrl: candidate.photoDataUrl ?? null,
    },
  ];
}

function getBrowserStorage(): StorageLike | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.localStorage;
}
