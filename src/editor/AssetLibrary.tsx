import { useState } from "react";
import { assets, type AssetId } from "../data/assets";
import { getRuntimePlayerPosition } from "../game/runtimePlayerPosition";
import { useEditorStore } from "./editorStore";
import { playSound } from "../audio/soundManager";

export function AssetLibrary() {
  const mode = useEditorStore((state) => state.mode);
  const addObject = useEditorStore((state) => state.addObject);
  const addStoredObject = useEditorStore((state) => state.addStoredObject);
  const storedItems = useEditorStore((state) => state.storedItems);
  const [message, setMessage] = useState("");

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

  return (
    <aside className="asset-library" aria-label="Asset Library">
      <div className="asset-library__header">
        <span>Build items</span>
        <strong>{assets.length}</strong>
      </div>
      <div className="asset-library__list">
        {storedAssets.length > 0 ? <><h3>Bag</h3>{storedAssets.map((asset) => (
          <button key={`bag-${asset.id}`} className="asset-library__item asset-library__item--bag" type="button" onClick={() => handleAddStoredAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span><small>×{storedItems[asset.id]}</small>
          </button>
        ))}</> : null}
        <h3>Shop</h3>
        {assets.map((asset) => (
          <button key={asset.id} className="asset-library__item" type="button" onClick={() => handleAddAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span>
            <small>{asset.buildCost === 0 ? "Free" : `${asset.buildCost ?? 1} coin${(asset.buildCost ?? 1) === 1 ? "" : "s"}`}</small>
          </button>
        ))}
      </div>
      {message ? <p className="asset-library__message">{message}</p> : null}
    </aside>
  );
}
