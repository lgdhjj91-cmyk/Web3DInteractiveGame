import assert from "node:assert/strict";
import { positionOnGroundDrag } from "./sceneItemPosition.ts";

assert.deepEqual(positionOnGroundDrag([3.1254, 0, -2.3334], [0.5, 0, -0.25], 1.75), [3.625, 1.75, -2.583]);
