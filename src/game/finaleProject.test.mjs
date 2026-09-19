import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeFinale,
  startFinale,
  collectFinaleStar,
  decorateFinaleRoom,
  getFinaleReadiness,
  finishFinale,
} from './finaleProject.ts';

test('normalizeFinale: null/undefined returns default', () => {
  const result = normalizeFinale(null);
  assert.equal(result.stage, 'available');
  assert.equal(result.starCollected, false);
  assert.equal(result.roomDecorated, false);
});

test('normalizeFinale: planning stage is preserved', () => {
  const result = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: false });
  assert.equal(result.stage, 'planning');
  assert.equal(result.starCollected, true);
  assert.equal(result.roomDecorated, false);
});

test('normalizeFinale: complete requires both star and room', () => {
  const incomplete = normalizeFinale({ stage: 'complete', starCollected: true, roomDecorated: false });
  assert.equal(incomplete.stage, 'available');
  const complete = normalizeFinale({ stage: 'complete', starCollected: true, roomDecorated: true });
  assert.equal(complete.stage, 'complete');
});

test('startFinale: requires concertComplete to start', () => {
  const initial = normalizeFinale(null);
  assert.equal(startFinale(false, initial).stage, 'available');
  assert.equal(startFinale(true, initial).stage, 'planning');
});

test('startFinale: does not restart planning if already in progress', () => {
  const inProgress = normalizeFinale({ stage: 'planning', starCollected: false, roomDecorated: false });
  assert.equal(startFinale(true, inProgress).stage, 'planning');
});

test('collectFinaleStar: works when planning', () => {
  const planning = startFinale(true, normalizeFinale(null));
  const withStar = collectFinaleStar(planning);
  assert.equal(withStar.starCollected, true);
});

test('collectFinaleStar: no-op when available', () => {
  const available = normalizeFinale(null);
  const result = collectFinaleStar(available);
  assert.equal(result.starCollected, false);
});

test('collectFinaleStar: no-op when already collected', () => {
  const withStar = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: false });
  const result = collectFinaleStar(withStar);
  assert.strictEqual(result, withStar);
});

test('decorateFinaleRoom: works after star collected', () => {
  const withStar = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: false });
  const decorated = decorateFinaleRoom(withStar);
  assert.equal(decorated.roomDecorated, true);
});

test('decorateFinaleRoom: no-op without star', () => {
  const planning = startFinale(true, normalizeFinale(null));
  const result = decorateFinaleRoom(planning);
  assert.equal(result.roomDecorated, false);
});

test('getFinaleReadiness: not ready without both', () => {
  const withStar = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: false });
  const readiness = getFinaleReadiness(withStar);
  assert.equal(readiness.starCollected, true);
  assert.equal(readiness.roomDecorated, false);
  assert.equal(readiness.ready, false);
});

test('getFinaleReadiness: ready with both done', () => {
  const withBoth = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: true });
  assert.equal(getFinaleReadiness(withBoth).ready, true);
});

test('finishFinale: completes when ready', () => {
  const withBoth = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: true });
  const completed = finishFinale(withBoth);
  assert.equal(completed.stage, 'complete');
});

test('finishFinale: no-op when not ready', () => {
  const withStar = normalizeFinale({ stage: 'planning', starCollected: true, roomDecorated: false });
  const result = finishFinale(withStar);
  assert.equal(result.stage, 'planning');
});
