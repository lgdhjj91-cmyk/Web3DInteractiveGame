import assert from 'node:assert/strict';
import { nextQuestWaypoint, toggleQuestDestination, useQuestDirections } from './questDirections.ts';
import { useTownProgressStore, normalizeTownProgressState, createDefaultTownProgressState } from './townProgressStore.ts';

const camp = { scene: 'campArea', position: [0, 0, -1], label: 'Camp' };
const entry = { label: 'Camp entrance', position: [-38, 0, 7], action: { targetScene: 'campArea' } };
const exit = { label: 'Leave coffee shop', position: [0, 0, 5], action: { targetScene: 'town' } };
assert.equal(nextQuestWaypoint(camp, 'coffeeShop', [exit]).label, 'Leave coffee shop');
assert.equal(nextQuestWaypoint(camp, 'town', [entry]).doorway, true);
assert.deepEqual(nextQuestWaypoint(camp, 'campArea', []).position, [0, 0, -1]);
assert.equal(nextQuestWaypoint(camp, 'campArea', []).doorway, false);
assert.equal(nextQuestWaypoint(camp, 'town', []), null);

const complete = { ...createDefaultTownProgressState(), picnic: { stage: 'complete', spot: [-40, 0, 18], refreshments: true }, camp: { stage: 'complete', supplies: true } };
useTownProgressStore.setState(complete);
for (const id of ['picnic', 'camp']) {
  useTownProgressStore.getState().setGathering(id, true);
  assert.equal(useTownProgressStore.getState().gatherings[id], true);
  useTownProgressStore.getState().setGathering(id, false);
  const restored = normalizeTownProgressState(JSON.parse(JSON.stringify(useTownProgressStore.getState())));
  assert.equal(restored.gatherings[id], false, 'Send home survives reload');
  assert.equal(restored[id].stage, 'complete', 'Ending the visit preserves the chapter');
  useTownProgressStore.getState().setGathering(id, true);
  assert.equal(useTownProgressStore.getState().gatherings[id], true, 'Can invite again');
}
useTownProgressStore.setState(createDefaultTownProgressState());
useTownProgressStore.getState().setGathering('camp', true);
assert.equal(useTownProgressStore.getState().gatherings.camp, false, 'No guests before completion');
console.log('Walking waypoints and guest visit lifecycle passed.');

toggleQuestDestination(camp);
assert.equal(useQuestDirections.getState().destination, camp);
toggleQuestDestination({ ...camp, position: [...camp.position] });
assert.equal(useQuestDirections.getState().destination, null, 'Choosing the same guide again turns it off');
