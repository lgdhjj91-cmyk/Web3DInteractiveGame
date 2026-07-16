import assert from "node:assert/strict";
import { getRuntimePlayerPosition, setRuntimePlayerPosition } from "./runtimePlayerPosition.ts";

const reference = getRuntimePlayerPosition();
setRuntimePlayerPosition(2.5, 1.25, -4);
assert.strictEqual(getRuntimePlayerPosition(), reference);
assert.deepEqual([...getRuntimePlayerPosition()], [2.5, 1.25, -4]);
