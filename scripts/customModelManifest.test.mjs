import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { scanCustomModels, writeCustomModelManifest } from "./customModelManifest.ts";

const directory = mkdtempSync(join(tmpdir(), "pastel-plaza-custom-models-"));

try {
  mkdirSync(join(directory, "festival"));
  writeFileSync(join(directory, "small_tree.glb"), "test");
  writeFileSync(join(directory, "festival", "Coffee Cart.glb"), "test");
  writeFileSync(join(directory, "notes.txt"), "ignored");

  assert.deepEqual(scanCustomModels(directory), [
    { name: "Coffee Cart", url: "/models/custom/festival/Coffee%20Cart.glb" },
    { name: "Small Tree", url: "/models/custom/small_tree.glb" },
  ]);

  const manifestPath = writeCustomModelManifest(directory);
  assert.deepEqual(JSON.parse(readFileSync(manifestPath, "utf8")), {
    assets: [
      { name: "Coffee Cart", url: "/models/custom/festival/Coffee%20Cart.glb" },
      { name: "Small Tree", url: "/models/custom/small_tree.glb" },
    ],
  });
} finally {
  rmSync(directory, { recursive: true, force: true });
}

const suppliedModelUrls = [
  "/models/custom/new/Balloon_Stand.glb",
  "/models/custom/new/Cloud.glb",
  "/models/custom/new/Cloud_2.glb",
  "/models/custom/new/Crops_Beets.glb",
  "/models/custom/new/Crops_Corn.glb",
  "/models/custom/new/Crops_GreenPlants.glb",
  "/models/custom/new/Crops_Wheat.glb",
  "/models/custom/new/Decoration_FlowerBox.glb",
  "/models/custom/new/Fence_Field.glb",
  "/models/custom/new/Field.glb",
  "/models/custom/new/House_1Room_Blue.glb",
  "/models/custom/new/House_1Room_Pink.glb",
  "/models/custom/new/House_1Room_Yellow.glb",
  "/models/custom/new/Latern_Path.glb",
  "/models/custom/new/Lighthouse.glb",
  "/models/custom/new/PoliceStation_1Light.glb",
  "/models/custom/new/StoneX1.glb",
  "/models/custom/new/Tree_Green_Big_x3Crowns_Dark.glb",
  "/models/custom/new/Windmill_Blue.glb",
];
const discoveredModelUrls = new Set(
  scanCustomModels(fileURLToPath(new URL("../public/models/custom", import.meta.url)))
    .map((asset) => asset.url)
    .filter((url) => url.startsWith("/models/custom/new/")),
);

assert.equal(discoveredModelUrls.size, suppliedModelUrls.length, "Build mode discovers exactly the supplied New-folder GLBs");
for (const url of suppliedModelUrls) {
  assert.ok(discoveredModelUrls.has(url), `Build mode discovers ${url}`);
}
