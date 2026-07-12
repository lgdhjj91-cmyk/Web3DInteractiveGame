import { buildAssetIds, townAssetRegistry, type TownAssetDefinition } from "./assetRegistry.ts";

export type AssetId = (typeof buildAssetIds)[number];

export type AssetDefinition = TownAssetDefinition & {
  id: AssetId;
};

export const assets = buildAssetIds.map((id) => townAssetRegistry[id] as AssetDefinition);

export const assetsById = Object.fromEntries(assets.map((asset) => [asset.id, asset])) as Record<AssetId, AssetDefinition>;
