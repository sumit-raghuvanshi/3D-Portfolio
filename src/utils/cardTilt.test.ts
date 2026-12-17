import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampTiltRatio,
  computeCardTilt,
  formatCardTiltTransform,
  getCardStaggerDelayMs,
} from './cardTilt.ts';

test('computeCardTilt centers at zero rotation and lifts card smoothly', () => {
  const rect = { left: 100, top: 200, width: 300, height: 400 };
  const center = computeCardTilt(250, 400, rect, 4, -4);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, translateY: -4 });
});

test('computeCardTilt tilts toward pointer edges within bounds', () => {
  const rect = { left: 0, top: 0, width: 200, height: 200 };
  const topLeft = computeCardTilt(0, 0, rect, 5, -4);
  assert.equal(topLeft.rotateX, 5);
  assert.equal(topLeft.rotateY, -5);

  const bottomRight = computeCardTilt(200, 200, rect, 5, -4);
  assert.equal(bottomRight.rotateX, -5);
  assert.equal(bottomRight.rotateY, 5);

  const outOfBounds = computeCardTilt(999, -999, rect, 5, -4);
  assert.equal(outOfBounds.rotateX, 5);
  assert.equal(outOfBounds.rotateY, 5);
});

test('formatCardTiltTransform formats CSS perspective transform and handles null', () => {
  assert.equal(formatCardTiltTransform(null), undefined);
  assert.equal(
    formatCardTiltTransform({ rotateX: 2.5, rotateY: -3, translateY: -4 }),
    'perspective(1000px) rotateX(2.5deg) rotateY(-3deg) translate3d(0, -4px, 0)'
  );
});

test('clampTiltRatio and getCardStaggerDelayMs stay bounded', () => {
  assert.equal(clampTiltRatio(Number.NaN), 0);
  assert.equal(clampTiltRatio(3), 1);
  assert.equal(getCardStaggerDelayMs(0), 0);
  assert.equal(getCardStaggerDelayMs(2), 150);
  assert.equal(getCardStaggerDelayMs(10), 375);
});
