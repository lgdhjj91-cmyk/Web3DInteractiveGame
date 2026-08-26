import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEFAULT_CAMERA_PITCH,
  cameraOffsetForOrbit,
  cameraRelativeMoveDirection,
  clampCameraPitch,
} from "./cameraControls.ts";

const EPSILON = 0.0001;

function assertClose(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < EPSILON, `${message}: expected ${expected}, got ${actual}`);
}

function assertVectorClose(actual, expected, message) {
  assertClose(actual.x, expected.x, `${message} x`);
  assertClose(actual.y, expected.y, `${message} y`);
  assertClose(actual.z, expected.z, `${message} z`);
}

assertVectorClose(cameraRelativeMoveDirection({ x: 0, z: -1 }, 0), { x: 0, y: 0, z: -1 }, "W at default yaw");
assertVectorClose(
  cameraRelativeMoveDirection({ x: 0, z: -1 }, Math.PI / 2),
  { x: -1, y: 0, z: 0 },
  "W after quarter turn",
);
assertVectorClose(
  cameraRelativeMoveDirection({ x: 1, z: 0 }, Math.PI / 2),
  { x: 0, y: 0, z: -1 },
  "D after quarter turn",
);
assertClose(cameraRelativeMoveDirection({ x: 1, z: -1 }, Math.PI / 4).length(), 1, "diagonal movement normalized");

assertClose(clampCameraPitch(-1), 0.32, "pitch lower clamp");
assertClose(clampCameraPitch(2), 0.9, "pitch upper clamp");

const defaultOffset = cameraOffsetForOrbit(0, DEFAULT_CAMERA_PITCH);
assertClose(defaultOffset.x, 0, "default offset x");
assertClose(defaultOffset.y, 6.9, "default offset y");
assertClose(defaultOffset.z, 10.8, "default offset z");

const cameraSource = readFileSync(new URL("./FollowCamera.tsx", import.meta.url), "utf8");
const canvasSource = readFileSync(new URL("../GameCanvas.tsx", import.meta.url), "utf8");
assert.match(cameraSource, /touchesRef\.current\.size === 2/, "two fingers start mobile camera orbit");
assert.match(canvasSource, /useFrame\(\(\) =>[\s\S]*moveToScreenPoint\(touch\.x, touch\.y\)/, "held touch continuously refreshes the walk target");
assert.match(canvasSource, /!mouse\?\.moved/, "F12 mouse camera drags do not trigger tap-to-walk");
