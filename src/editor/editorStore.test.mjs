import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_BUILD_OBJECTS } from "../data/defaultBuildLayout.ts";
import { createDefaultEditorObjects, resetEditorObjects } from "./editorLayoutDefaults.ts";

const firstDefaults = createDefaultEditorObjects();
const secondDefaults = createDefaultEditorObjects();
assert.equal(firstDefaults.length, 34);
assert.deepEqual(firstDefaults.map((object) => object.id), DEFAULT_BUILD_OBJECTS.map((object) => object.id));
firstDefaults[0].position[0] = 999;
assert.notEqual(secondDefaults[0].position[0], 999, "default editor objects are fresh clones");

const reset = resetEditorObjects();
assert.equal(reset.objects.length, 34);
assert.equal(reset.selectedObjectId, null);
assert.deepEqual(reset.objects, secondDefaults);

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
assert.match(storeSource, /partialize:.*storedItems/s);
assert.match(storeSource, /merge:/);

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
