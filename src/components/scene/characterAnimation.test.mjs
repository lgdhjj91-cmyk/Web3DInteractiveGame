import assert from "node:assert/strict";
import { getCharacterAnimationState } from "./characterAnimation.ts";

assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: false, isSprinting: false }), "idle");
assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: false }), "walk");
assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: true }), "run");
assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: false, isSprinting: false }), "jump");
assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: true, isSprinting: true }), "jump");
