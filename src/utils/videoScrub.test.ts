import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VIDEO_SCRUB_SENSITIVITY,
  clampTime,
  computeTargetTime,
  createSeekQueueState,
  enqueueSeek,
  handleSeeked,
} from './videoScrub';

test('clampTime clamps values between 0 and duration', () => {
  assert.equal(clampTime(-2, 10), 0);
  assert.equal(clampTime(5, 10), 5);
  assert.equal(clampTime(12, 10), 10);
  assert.equal(clampTime(3, 0), 0);
  assert.equal(clampTime(Number.NaN, 10), 0);
});

test('computeTargetTime converts horizontal delta to clamped video time', () => {
  const result = computeTargetTime({
    currentTargetTime: 2,
    deltaX: 100,
    viewportWidth: 1000,
    duration: 10,
  });
  // (100 / 1000) * 0.8 * 10 = 0.8 -> 2 + 0.8 = 2.8
  assert.ok(Math.abs(result - 2.8) < 1e-9);
  assert.equal(VIDEO_SCRUB_SENSITIVITY, 0.8);
});

test('computeTargetTime clamps at boundaries', () => {
  const atStart = computeTargetTime({
    currentTargetTime: 0.2,
    deltaX: -500,
    viewportWidth: 1000,
    duration: 10,
  });
  assert.equal(atStart, 0);

  const atEnd = computeTargetTime({
    currentTargetTime: 9.5,
    deltaX: 500,
    viewportWidth: 1000,
    duration: 10,
  });
  assert.equal(atEnd, 10);
});

test('seek queue prevents seek-flooding and drains queued targetTime on seeked', () => {
  let queue = createSeekQueueState(0);

  // First seek triggers immediately
  const step1 = enqueueSeek(queue, 1.5);
  queue = step1.state;
  assert.equal(step1.seekTo, 1.5);
  assert.equal(queue.isSeeking, true);

  // While seeking, subsequent updates only update targetTime without seeking
  const step2 = enqueueSeek(queue, 2.2);
  queue = step2.state;
  assert.equal(step2.seekTo, null);

  const step3 = enqueueSeek(queue, 3.0);
  queue = step3.state;
  assert.equal(step3.seekTo, null);
  assert.equal(queue.targetTime, 3.0);

  // On seeked, queued targetTime (3.0) is dispatched
  const step4 = handleSeeked(queue);
  queue = step4.state;
  assert.equal(step4.seekTo, 3.0);
  assert.equal(queue.isSeeking, true);

  // When seeked again with no further movement, seeking finishes
  const step5 = handleSeeked(queue);
  queue = step5.state;
  assert.equal(step5.seekTo, null);
  assert.equal(queue.isSeeking, false);
});
