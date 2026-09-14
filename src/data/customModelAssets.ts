export type CustomModelAsset = {
  name: string;
  url: string;
};

export type CustomModelMetadata = {
  buildCost: 0;
  customAssetName: string;
  modelUrl: string;
};

export function humanizeCustomModelName(url: string) {
  const filename = decodeUrlPart(url.split("/").pop() ?? "Custom Model").replace(/\.glb$/i, "");
  return filename
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/floor rest/i, "Floor Cushion")
    .replace(/relaxchair/i, "Lounge Chair")
    .replace(/longchair/i, "Long Chair")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Custom Model";
}

export function normalizeCustomModelManifest(value: unknown): CustomModelAsset[] {
  const entries = value && typeof value === "object" && Array.isArray((value as { assets?: unknown }).assets)
    ? (value as { assets: unknown[] }).assets
    : [];
  const seen = new Set<string>();

  return entries.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const candidate = entry as { name?: unknown; url?: unknown };
    if (typeof candidate.url !== "string" || !isSafeCustomModelUrl(candidate.url) || seen.has(candidate.url)) return [];
    seen.add(candidate.url);
    const suppliedName = typeof candidate.name === "string" ? candidate.name.trim() : "";
    return [{ name: suppliedName || humanizeCustomModelName(candidate.url), url: candidate.url }];
  });
}

export function createCustomModelMetadata(asset: CustomModelAsset): CustomModelMetadata {
  return {
    buildCost: 0,
    customAssetName: asset.name,
    modelUrl: asset.url,
  };
}

export async function loadCustomModelManifest(fetcher: typeof fetch = fetch): Promise<CustomModelAsset[]> {
  const response = await fetcher("/models/custom/manifest.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Custom model manifest returned ${response.status}`);
  }
  return normalizeCustomModelManifest(await response.json());
}

function isSafeCustomModelUrl(url: string) {
  return url.startsWith("/models/custom/") && /\.glb$/i.test(url) && !url.includes("..") && !url.includes("\\");
}

function decodeUrlPart(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
