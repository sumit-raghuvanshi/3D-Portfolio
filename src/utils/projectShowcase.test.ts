import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeCoverClipPath,
  computeIncomingLayerOffsetPx,
  computeLayerDepthScale,
  computeLayerOpacity,
  computeOutgoingDriftPx,
  computeOutgoingLayerOffsetPx,
  computePointerParallaxOffset,
  computeStageMetrics,
  computeTabDirection,
  computeWipeSeamPercent,
  computeWordGeometry,
  evaluateCoverFraction,
  wrapSlideIndex,
} from './projectShowcase.ts';

test('evaluateCoverFraction follows smooth continuous easeInOutQuart progression', () => {
  assert.equal(evaluateCoverFraction(0), 0);
  assert.equal(evaluateCoverFraction(1), 1);
  assert.equal(evaluateCoverFraction(0.5), 0.5);
  assert.ok(evaluateCoverFraction(0.25) > 0.02 && evaluateCoverFraction(0.25) < 0.08);
  assert.ok(evaluateCoverFraction(0.75) > 0.92 && evaluateCoverFraction(0.75) < 0.98);
});

test('parallax offsets keep incoming/outgoing center cards non-overlapping and depth-ordered', () => {
  const w = 1440;
  const bgIn = computeIncomingLayerOffsetPx('bg', 1, w, 0);
  const wordIn = computeIncomingLayerOffsetPx('word', 1, w, 0);
  const bottleIn = computeIncomingLayerOffsetPx('bottle', 1, w, 0);
  const fruitIn = computeIncomingLayerOffsetPx('fruit', 1, w, 0);
  assert.ok(bgIn < wordIn && wordIn < bottleIn && bottleIn < fruitIn);
  assert.equal(computeIncomingLayerOffsetPx('fruit', 1, w, 1), 0);

  // At transition midpoint (t = 0.5), outgoing and incoming center cards stay separated (> w)
  const outMid = computeOutgoingLayerOffsetPx('bottle', 1, w, 0.5);
  const inMid = computeIncomingLayerOffsetPx('bottle', 1, w, 0.5);
  assert.ok(inMid - outMid > w);

  assert.equal(computeLayerOpacity('bottle', 'outgoing', 0), 1);
  assert.equal(computeLayerOpacity('bottle', 'outgoing', 1), 0);
  assert.equal(computeLayerOpacity('bottle', 'incoming', 0), 0);
  assert.equal(computeLayerOpacity('bottle', 'incoming', 1), 1);

  assert.ok(computeLayerDepthScale('bottle', 'incoming', 0) < 1);
  assert.equal(computeLayerDepthScale('bottle', 'incoming', 1), 1);
  assert.ok(computeLayerDepthScale('bottle', 'outgoing', 1) < 1);

  const ptrBg = computePointerParallaxOffset('bg', 1, 0, 1);
  const ptrFruit = computePointerParallaxOffset('fruit', 1, 0, 1);
  assert.ok(ptrFruit.x > ptrBg.x);

  assert.equal(computeOutgoingDriftPx(1, w, 0.5), -0.07 * w);
  assert.equal(computeCoverClipPath(1, 0.5), 'inset(0 50.000% 0 0)');
  assert.equal(computeCoverClipPath(-1, 0.5), 'inset(0 0 0 50.000%)');
  assert.equal(computeWipeSeamPercent(1, 0.25), 75);
  assert.equal(computeWipeSeamPercent(-1, 0.25), 25);
});

test('stage metrics and giant word geometry preserve cap-line centering and mobile rules', () => {
  const desktop = computeStageMetrics(1440, 900);
  assert.equal(desktop.isMobile, false);
  assert.equal(desktop.u, 1);
  assert.equal(desktop.fy, 0);

  const shortWord = computeWordGeometry({
    inkWidthAt100Px: 250,
    viewportWidth: 1440,
    u: desktop.u,
    isMobile: false,
  });
  assert.equal(shortWord.fontSizeDesignPx, 445);
  assert.equal(shortWord.letterSpacingEm, 0.005);

  const longWord = computeWordGeometry({
    inkWidthAt100Px: 360,
    viewportWidth: 1440,
    u: desktop.u,
    isMobile: false,
  });
  assert.equal(longWord.letterSpacingEm, -0.035);
  assert.ok(longWord.fontSizeDesignPx < 445);

  const mobile = computeStageMetrics(390, 844);
  assert.equal(mobile.isMobile, true);
  assert.equal(mobile.fy, 8);
  assert.equal(mobile.n, 1);
});

test('tab direction and wrapSlideIndex handle circular ordering', () => {
  assert.equal(computeTabDirection(1, 3), 1);
  assert.equal(computeTabDirection(3, 1), -1);
  assert.equal(wrapSlideIndex(-1, 6), 5);
  assert.equal(wrapSlideIndex(6, 6), 0);
});
