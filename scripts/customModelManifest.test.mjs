import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
