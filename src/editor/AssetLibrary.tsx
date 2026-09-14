import { useGameStore } from "../store/gameStore";
import { canPlaceInScene } from "./buildScenes";
import { useCallback, useState } from "react";
import { assets, assetsById, type AssetId } from "../data/assets";
import { createCustomModelMetadata } from "../data/customModelAssets";
import { getRuntimePlayerPosition } from "../game/runtimePlayerPosition";
import { useEditorStore } from "./editorStore";
import { useCustomModelAssets } from "./useCustomModelAssets";
import { SHOP_CATEGORIES, getShopCategory, getShopPrice, type ShopCategory } from "./shopCatalog";
import { ShopThumbnails, shopThumbnails } from "./ShopThumbnails";

export function AssetLibrary() {
  const mode = useEditorStore(state => state.mode);
  const panel = useEditorStore(state => state.buildPanel);
  return mode === "build" ? <BuildShop key={panel} /> : null;
}
function BuildShop() {
  const inventory = useEditorStore(state => state.buildPanel === "inventory");
  const scene = useGameStore(state => state.activeScene);
  const { addObject, addStoredObject, addCustomObject, addStoredCustomObject, storedItems, storedCustomItems } = useEditorStore();
  const customModels = useCustomModelAssets();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ShopCategory>("All");
  const [page, setPage] = useState(0);
  const [, refresh] = useState(0);
  const onThumbnail = useCallback((id: string, image: string) => { shopThumbnails.set(id, image); refresh(value => value + 1); }, []);
  const position = () => [...getRuntimePlayerPosition()] as [number, number, number];
  const listedAssets = inventory ? Object.values(assetsById) as typeof assets : assets;
  const catalog = [
    ...listedAssets.map(asset => ({ id: asset.id as string, assetId: asset.id, name: asset.name, metadata: asset.metadata ?? {}, category: getShopCategory(asset.id, asset.name), price: getShopPrice(asset.id, asset.name), count: storedItems[asset.id] ?? 0, preview: () => addObject(asset.id, position()), take: () => addStoredObject(asset.id, position()) })),
    ...customModels.assets.map(asset => ({ id: asset.url, assetId: "custom-model" as AssetId, name: asset.name.replace(/([a-z])([A-Z])/g, "$1 $2"), metadata: createCustomModelMetadata(asset), category: getShopCategory(asset.url, asset.name), price: getShopPrice(asset.url, asset.name), count: 0, preview: () => addCustomObject(asset, position()), take: () => false })),
  ];
  const bag = [
    ...catalog.filter(item => item.count > 0),
    ...storedCustomItems.map(item => ({ id: item.id, assetId: item.assetId, name: item.label, metadata: item.metadata, category: getShopCategory(String(item.metadata.modelUrl), item.label), price: 0, count: 1, preview: () => false, take: () => addStoredCustomObject(item.id, position()) })),
  ];
  const filtered = (inventory ? bag : catalog).filter(item => canPlaceInScene(scene, item.assetId === "custom-model" ? String(item.metadata.modelUrl) : item.assetId, item.name) && (category === "All" || item.category === category) && item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const currentPage = Math.min(page, pages - 1);
  const visible = filtered.slice(currentPage * 8, currentPage * 8 + 8);
  const pendingThumbnail = visible.find(item => !shopThumbnails.has(item.id));
  return <aside className="asset-library build-shop" aria-label={inventory ? "Inventory" : "Build shop"}>
    <div className="asset-library__header"><span>{inventory ? "Inventory" : "Build shop"}</span><strong>{filtered.length}</strong></div>
    <label className="asset-library__search"><span>{inventory ? "Your stored items" : "Find your next addition"}</span><input type="search" value={query} placeholder={inventory ? "Search your inventory" : "Search the shop"} onChange={event => { setQuery(event.target.value); setPage(0); }} /></label>
    <label className="asset-library__search"><span>Category</span><select aria-label="Category" value={category} onChange={event => { setCategory(event.target.value as ShopCategory); setPage(0); }}>{SHOP_CATEGORIES.filter(value => scene === "town" || (value !== "Buildings" && value !== "Nature")).map(value => <option key={value}>{value}</option>)}</select></label>
    <div className="shop-grid">{visible.map(item => <button key={item.id} className="shop-card" type="button" aria-label={`${inventory ? "Take" : "Preview"} ${item.name}`} onClick={inventory ? item.take : item.preview}>
      <span className="shop-card__picture">{shopThumbnails.get(item.id) ? <img src={shopThumbnails.get(item.id)} alt={item.name} /> : <span>{shopThumbnails.has(item.id) ? "Preview in room" : "Loading preview..."}</span>}</span>
      <span className="shop-card__name">{item.name}</span><small>{inventory ? `Owned: ${item.count}` : item.price === 0 ? "Free" : `${item.price} coins`}</small>
    </button>)}</div>
    {visible.length === 0 ? <p className="asset-library__message">{inventory && bag.length === 0 ? "Your inventory is empty. Store a placed item to keep it here." : "No matching items."}</p> : null}
    <div className="shop-pagination"><button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</button><span>{currentPage + 1} / {pages}</span><button type="button" disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)}>Next</button></div>
    <p className="asset-library__message">{inventory ? (scene === "town" ? "These items are yours. Place them at no extra cost." : "Place owned items for free. Only items usable in this room are shown.") : "Try it first. Coins are charged only when you place or store it."}</p>
    {customModels.error ? <p role="status" className="asset-library__message">Extra shop items could not load.</p> : null}
    <ShopThumbnails item={pendingThumbnail} onReady={onThumbnail} />
  </aside>;
}
