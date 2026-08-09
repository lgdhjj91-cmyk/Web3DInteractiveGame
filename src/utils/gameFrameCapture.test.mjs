import assert from "node:assert/strict";
import { registerGameFrameRenderer, renderGameFrameForCapture } from "./gameFrameCapture.ts";

assert.equal(renderGameFrameForCapture(), false);
let renders = 0;
const unregister = registerGameFrameRenderer(() => { renders += 1; });
assert.equal(renderGameFrameForCapture(), true);
assert.equal(renders, 1);
unregister();
assert.equal(renderGameFrameForCapture(), false);

let firstRegistrationRenders = 0;
let replacementRenders = 0;
const unregisterFirst = registerGameFrameRenderer(() => { firstRegistrationRenders += 1; });
const unregisterReplacement = registerGameFrameRenderer(() => { replacementRenders += 1; });
unregisterFirst();
assert.equal(renderGameFrameForCapture(), true);
assert.equal(firstRegistrationRenders, 0);
assert.equal(replacementRenders, 1);
unregisterReplacement();
assert.equal(renderGameFrameForCapture(), false);

let sharedCallbackRenders = 0;
const sharedRenderer = () => { sharedCallbackRenders += 1; };
const unregisterSharedFirst = registerGameFrameRenderer(sharedRenderer);
const unregisterSharedReplacement = registerGameFrameRenderer(sharedRenderer);
unregisterSharedFirst();
assert.equal(renderGameFrameForCapture(), true);
assert.equal(sharedCallbackRenders, 1);
unregisterSharedReplacement();
assert.equal(renderGameFrameForCapture(), false);
