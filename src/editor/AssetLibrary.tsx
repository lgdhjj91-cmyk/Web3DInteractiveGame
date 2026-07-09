import { assets, type AssetId } from "../data/assets";
import { useGameStore } from "../store/gameStore";
import { useEditorStore } from "./editorStore";

export function AssetLibrary() {
  const mode = useEditorStore((state) => state.mode);
  const addObject = useEditorStore((state) => state.addObject);
  const playerPosition = useGameStore((state) => state.playerPosition);

  if (mode !== "build") {
    return null;
  }

  const handleAddAsset = (assetId: AssetId) => {
    addObject(assetId, playerPosition);
  };

  return (
    <aside className="asset-library" aria-label="Asset Library">
      <div className="asset-library__header">
        <span>Assets</span>
        <strong>{assets.length}</strong>
      </div>
      <div className="asset-library__list">
        {assets.map((asset) => (
          <button key={asset.id} className="asset-library__item" type="button" onClick={() => handleAddAsset(asset.id)}>
            <span className={`asset-library__glyph asset-library__glyph--${asset.id}`} aria-hidden="true" />
            <span>{asset.name}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
