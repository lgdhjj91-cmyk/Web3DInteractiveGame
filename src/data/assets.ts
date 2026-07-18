import { buildAssetIds, townAssetRegistry, type TownAssetDefinition } from "./assetRegistry.ts";

export type AssetId = (typeof buildAssetIds)[number] | "custom-model";

export type AssetDefinition = TownAssetDefinition & {
  id: AssetId;
};

export const assets = buildAssetIds.map((id) => townAssetRegistry[id] as AssetDefinition);

export const assetsById: Record<TownAssetDefinition["id"], TownAssetDefinition> = townAssetRegistry;
