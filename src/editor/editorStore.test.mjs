import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_BUILD_OBJECTS } from "../data/defaultBuildLayout.ts";
import { createDefaultEditorObjects, mergeBakedDefaultObjects, mergeDefaultGameplayMetadata, resetEditorObjects } from "./editorLayoutDefaults.ts";

const firstDefaults = createDefaultEditorObjects();
const secondDefaults = createDefaultEditorObjects();
assert.equal(firstDefaults.length, 131);
assert.deepEqual(firstDefaults.map((object) => object.id), DEFAULT_BUILD_OBJECTS.map((object) => object.id));
firstDefaults[0].position[0] = 999;
assert.notEqual(secondDefaults[0].position[0], 999, "default editor objects are fresh clones");

const reset = resetEditorObjects();
assert.equal(reset.objects.length, 131);
assert.equal(reset.selectedObjectId, null);
assert.deepEqual(reset.objects, secondDefaults);

const retainedUserObject = { ...secondDefaults[0], id: "retained-user-object", position: [99, 0, 99] };
const migratedObjects = mergeBakedDefaultObjects([{ ...secondDefaults[0], position: [88, 0, 88] }, retainedUserObject]);
assert.equal(migratedObjects.length, 132, "layout migration adds every new baked object while retaining user-created objects");
assert.deepEqual(migratedObjects[0], secondDefaults[0], "layout migration refreshes old default transforms from the approved export");
assert.deepEqual(migratedObjects.find((object) => object.id === retainedUserObject.id), retainedUserObject, "layout migration preserves user-created objects");

const savedStairs = secondDefaults.find((object) => object.assetId === "stone-path-stairs");
const savedStairsWithoutCollider = { ...savedStairs, position: [88, 3, 42], metadata: { buildCost: 0 } };
const gameplayMigrated = mergeDefaultGameplayMetadata([savedStairsWithoutCollider]);
assert.deepEqual(gameplayMigrated[0].position, [88, 3, 42], "gameplay migration preserves the admin-authored transform");
assert.equal(gameplayMigrated[0].metadata.gameplayCollider.mode, "ramp", "gameplay migration adds the new stair surface");

const toolbarSource = readFileSync(new URL("./BuildModeToolbar.tsx", import.meta.url), "utf8");
assert.doesNotMatch(toolbarSource, /Reset Layout|resetLayout|Clear Layout|clearLayout/);

const storeSource = readFileSync(new URL("./editorStore.ts", import.meta.url), "utf8");
assert.match(storeSource, /storedItems: StoredItemCounts/);
assert.match(storeSource, /addStoredObject:/);
assert.match(storeSource, /storeSelectedObject:/);
assert.match(storeSource, /adjustSelectedObjectHeight:/);
assert.match(storeSource, /addAdminObject:/);
assert.match(storeSource, /addCustomObject:/);
assert.match(storeSource, /adjustSelectedObjectOpacity:/);
assert.match(storeSource, /resetObject:/);
assert.match(storeSource, /free\?: boolean/);
assert.match(storeSource, /getNextDuplicateLabel/);
assert.match(storeSource, /normalizeLegacyDuplicateLabels/);
assert.match(storeSource, /partialize:.*storedItems/s);
assert.match(storeSource, /merge:/);
assert.match(storeSource, /version: 6/);
assert.match(storeSource, /version < 4.*mergeBakedDefaultObjects/s);
assert.match(storeSource, /version < 5.*mergeDefaultGameplayMetadata/s);
assert.match(storeSource, /version < 6.*mergeBakedDefaultObjects/s);

const controlsSource = readFileSync(new URL("./SelectedObjectControls.tsx", import.meta.url), "utf8");
const librarySource = readFileSync(new URL("./AssetLibrary.tsx", import.meta.url), "utf8");
assert.match(controlsSource, />Store</);
assert.match(controlsSource, />Down</);
assert.match(controlsSource, />Up</);
assert.match(controlsSource, /Confirm delete/);
assert.match(librarySource, />Bag</);
assert.match(librarySource, />Shop</);
assert.match(librarySource, /addStoredObject/);
assert.match(librarySource, /useCustomModelAssets/);
assert.match(librarySource, />My models</);
assert.match(librarySource, /type="search"/);
