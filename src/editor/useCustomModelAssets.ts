import { useEffect, useState } from "react";
import { loadCustomModelManifest, type CustomModelAsset } from "../data/customModelAssets";

export function useCustomModelAssets() {
  const [assets, setAssets] = useState<CustomModelAsset[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadCustomModelManifest()
      .then((nextAssets) => {
        if (!active) return;
        setAssets(nextAssets);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        setAssets([]);
        setError("Custom models are unavailable. Restart the dev server or rebuild the game to refresh the folder.");
      });
    return () => {
      active = false;
    };
  }, []);

  return { assets, error };
}
