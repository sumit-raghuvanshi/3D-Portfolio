import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildScreenXTable,
  computeArcLengthU,
  computeDepthScale,
  computeRelativeIndex,
  EXPERIENCE_ARCHIVE_CHAPTERS,
  getTimelineFraction,
  lookupScreenX,
} from '../data/experienceArchiveData.ts';

test('experience archive preserves 12 career chapters from 2021 to 2026 with tailored book artwork', () => {
  assert.equal(EXPERIENCE_ARCHIVE_CHAPTERS.length, 12);
  EXPERIENCE_ARCHIVE_CHAPTERS.forEach((chapter, idx) => {
    assert.ok(chapter.artKey, `Missing artKey for ${chapter.id}`);
    assert.ok(chapter.coverTitleLines[0].length > 0, `Missing cover title for ${chapter.id}`);
    assert.ok(chapter.spineTitle.length > 0, `Missing spine title for ${chapter.id}`);
    assert.equal(chapter.volCode, `VOL. ${String(idx + 1).padStart(2, '0')}`);
    assert.ok(chapter.year >= 2021 && chapter.year <= 2026);
    assert.ok(chapter.highlights.length >= 2, `Expected highlights for ${chapter.id}`);
    assert.ok(chapter.stack.length >= 3, `Expected stack items for ${chapter.id}`);
  });
  const combinedText = EXPERIENCE_ARCHIVE_CHAPTERS.map((c) =>
    [c.title, c.organization, c.synopsis, ...c.highlights, ...c.stack].join(' ')
  ).join(' ');
  ['MCA 2026', 'BCA', 'CCNA', 'CLLMSP', 'VERZEO', 'AWS', 'Blender', '260+'].forEach((token) => {
    assert.ok(combinedText.includes(token), `Missing ${token} in Experience Archive chapters`);
  });
});

test('curved shelf geometry maps relative wrap, opening gap, and depth falloff cleanly', () => {
  assert.equal(computeRelativeIndex(22, 22, 36), 0);
  assert.equal(computeRelativeIndex(0, 35, 36), 1);
  assert.equal(computeRelativeIndex(35, 0, 36), -1);

  const ws = 60;
  const d = 190;
  const gap = 12;
  assert.equal(computeArcLengthU(0, ws, d, gap), 0);
  assert.ok(computeArcLengthU(1, ws, d, gap) > computeArcLengthU(0, ws, d, gap));

  const U = 450;
  assert.equal(computeDepthScale(0, U), 1);
  assert.ok(computeDepthScale(U, U) === 0.5);
  const xs = buildScreenXTable(U);
  assert.equal(lookupScreenX(0, xs), 0);
  assert.ok(lookupScreenX(-200, xs) < 0);
});

test('timeline fraction bounds smoothly across 2021 to 2027 career span', () => {
  assert.equal(getTimelineFraction(2021), 0);
  assert.equal(getTimelineFraction(2027), 1);
  assert.ok(getTimelineFraction(2024) > 0.45 && getTimelineFraction(2024) < 0.55);
});
