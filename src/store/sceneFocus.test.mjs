import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Exercise the travel entry before its asynchronous scene/store work.
const source = readFileSync(new URL('./gameStore.ts', import.meta.url), 'utf8');
const entry = source.split('setScene: (activeScene, sceneSpawnPosition) => {')[1].split('const applyScene')[0];
const enterTravel = new Function('document', 'HTMLElement', entry);
class Button { blur() { this.focused = false; } focused = true; }
const button = new Button();
enterTravel({ activeElement: button }, Button);
assert.equal(button.focused, false, 'Travel must release its button so Space cannot click it again');
assert.doesNotThrow(() => enterTravel(undefined, Button));
assert.doesNotThrow(() => enterTravel({ activeElement: null }, Button));

const movement = source.split('setMoveTarget: (moveTarget) => {')[1].split('\n  },')[0];
const startWalking = new Function('document', 'HTMLElement', 'set', 'moveTarget', movement);
button.focused = true;
let target;
startWalking({ activeElement: button }, Button, value => { target = value.moveTarget; }, { x: 3, z: 4 });
assert.equal(button.focused, false, 'Starting a walk also releases the last menu button');
assert.deepEqual(target, { x: 3, z: 4 });
