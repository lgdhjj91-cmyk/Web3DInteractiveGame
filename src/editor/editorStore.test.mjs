import assert from "node:assert/strict";
import { DEFAULT_BUILD_OBJECTS } from "../data/defaultBuildLayout.ts";
import { createDefaultEditorObjects, resetEditorObjects } from "./editorLayoutDefaults.ts";

const firstDefaults = createDefaultEditorObjects();
const secondDefaults = createDefaultEditorObjects();
assert.equal(firstDefaults.length, 23);
assert.deepEqual(firstDefaults.map((object) => object.id), DEFAULT_BUILD_OBJECTS.map((object) => object.id));
firstDefaults[0].position[0] = 999;
assert.notEqual(secondDefaults[0].position[0], 999, "default editor objects are fresh clones");

const reset = resetEditorObjects();
assert.equal(reset.objects.length, 23);
assert.equal(reset.selectedObjectId, null);
assert.deepEqual(reset.objects, secondDefaults);
