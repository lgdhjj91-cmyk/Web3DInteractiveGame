import { useState } from "react";
import { assets, type AssetId } from "../data/assets";
import { getRuntimePlayerPosition } from "../game/runtimePlayerPosition";
import { useEditorStore } from "./editorStore";
import { playSound } from "../audio/soundManager";
import { useCustomModelAssets } from "./useCustomModelAssets";

const TERRAIN_ASSET_IDS = new Set<AssetId>([
  "path-stone",
  "road",
  "road-bend",
  "floor-stone",
  "water-floor",
  "grass-floor",
  "sand-floor",
  "path-stone-glb",
  "stone-long",
  "stone-path-corner",
  "stone-path-cross",
  "stone-path-cross-alt",
  "stone-path-end",
  "stone-path-slope",
  "stone-path-stairs",
  "stone-path-straight",
  "stone-path-turn",
]);

export function AssetLibrary() {
  const mode = useEditorStore((state) => state.mode);
  const addObject = useEditorStore((state) => state.addObject);
  const addStoredObject = useEditorStore((state) => state.addStoredObject);
  const addCustomObject = useEditorStore((state) => state.addCustomObject);
  const storedItems = useEditorStore((state) => state.storedItems);
  const customModels = useCustomModelAssets();
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  if (mode !== "build") {
    return null;
  }

  const handleAddAsset = (assetId: AssetId) => {
    const playerPosition = [...getRuntimePlayerPosition()] as [number, number, number];
    if (addObject(assetId, playerPosition)) {
      setMessage("");
      playSound("place");
      return;
    }

    playSound("error");
    setMessage("Not enough coins. Complete daily quests or collect coins.");
  };

  const handleAddStoredAsset = (assetId: AssetId) => {
    const playerPosition = [...getRuntimePlayerPosition()] as [number, number, number];
    if (addStoredObject(assetId, playerPosition)) {
      setMessage("");
      return;
    }
    setMessage("That item is no longer in your bag.");
  };

  const storedAssets = assets.filter((asset) => (storedItems[asset.id] ?? 0) > 0);
  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = (name: string) => !normalizedQuery || name.toLowerCase().includes(normalizedQuery);
  const terrainAssets = assets.filter((asset) => TERRAIN_ASSET_IDS.has(asset.id) && matchesQuery(asset.name));
  const shopAssets = assets.filter((asset) => !TERRAIN_ASSET_IDS.has(asset.id) && matchesQuery(asset.name));
  const filteredCustomModels = customModels.assets.filter((asset) => matchesQuery(asset.name));

  const handleAddCustomModel = (asset: (typeof customModels.assets)[number]) => {
    addCustomObject(asset, [...getRuntimePlayerPosition()]);
    setMessage("");
    playSound("place");
  };

  return (
    <aside className="asset-library" aria-label="Asset Library">
      <div className="asset-library__header">
        <span>Build items</span>
        <strong>{assets.length + customModels.assets.length}</strong>
      </div>
      <label className="asset-library__search">
        <span>Find an item</span>
        <input type="search" value={query} placeholder="Search models, floors, roads" onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="asset-library__list">
        {storedAssets.length > 0 ? <><h3>Bag</h3>{storedAssets.map((asset) => (
          <button key={`bag-${asset.id}`} className="asset-library__item asset-library__item--bag" type="button" onClick={() => handleAddStoredAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span><small>×{storedItems[asset.id]}</small>
          </button>
        ))}</> : null}
        <h3>Free floors &amp; roads</h3>
        {terrainAssets.map((asset) => (
          <button key={asset.id} className="asset-library__item" type="button" onClick={() => handleAddAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span>
            <small>{asset.buildCost === 0 ? "Free" : `${asset.buildCost ?? 1} coin${(asset.buildCost ?? 1) === 1 ? "" : "s"}`}</small>
          </button>
        ))}
        <h3>Shop</h3>
        {shopAssets.map((asset) => (
          <button key={asset.id} className="asset-library__item" type="button" onClick={() => handleAddAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span>
            <small>{asset.buildCost === 0 ? "Free" : `${asset.buildCost ?? 1} coin${(asset.buildCost ?? 1) === 1 ? "" : "s"}`}</small>
          </button>
        ))}
        <h3>My models</h3>
        {filteredCustomModels.map((asset) => (
          <button key={asset.url} className="asset-library__item asset-library__item--custom" type="button" onClick={() => handleAddCustomModel(asset)}>
            <span className="asset-library__glyph asset-library__glyph--custom-model" aria-hidden="true" />
            <span>{asset.name}</span>
            <small>Free</small>
          </button>
        ))}
        {customModels.assets.length === 0 && !customModels.error ? <p className="asset-library__empty">Add GLB files to public/models/custom</p> : null}
      </div>
      {message || customModels.error ? <p className="asset-library__message">{message || customModels.error}</p> : null}
    </aside>
  );
}
