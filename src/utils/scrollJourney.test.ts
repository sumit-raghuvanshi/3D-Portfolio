import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeChapterScrollProgress,
  computeChapterTops,
  computeChapterVisualState,
  computeNavbarTheme,
  computeScrollYForChapterItem,
  computeScrubChapterHeight,
  JOURNEY_ORDER,
  resolveActiveChapter,
} from './scrollJourney.ts';

test('computeChapterTops sums sequential non-sticky heights cleanly', () => {
  const tops = computeChapterTops([900, 900, 900, 960, 1280]);
  assert.deepEqual(tops, [0, 900, 1800, 2700, 3660]);
});

test('computeChapterVisualState models smooth front-overlap & receding background depth', () => {
  const tops = [0, 900, 1800, 2700, 3660];

  // At scrollY = 0, Home is full-scale foreground with zero exit and zero scrim
  const homeAtStart = computeChapterVisualState({
    chapterIndex: 0,
    scrollY: 0,
    chapterTops: tops,
    viewportHeight: 900,
    totalChapters: 5,
  });
  assert.equal(homeAtStart.enterProgress, 1);
  assert.equal(homeAtStart.exitProgress, 0);
  assert.equal(homeAtStart.bgScale, 1);
  assert.equal(homeAtStart.isOccluded, false);

  // Mid-overlap scrollY = 450: Projects is halfway overlapping Home from the front
  const homeMid = computeChapterVisualState({
    chapterIndex: 0,
    scrollY: 450,
    chapterTops: tops,
    viewportHeight: 900,
    totalChapters: 5,
  });
  const projectsMid = computeChapterVisualState({
    chapterIndex: 1,
    scrollY: 450,
    chapterTops: tops,
    viewportHeight: 900,
    totalChapters: 5,
  });
  assert.equal(homeMid.exitProgress, 0.5);
  assert.ok(homeMid.bgScale < 1 && homeMid.bgScale > 0.94);
  assert.ok(homeMid.scrimOpacity > 0.15);
  assert.equal(homeMid.isOccluded, false);
  assert.equal(projectsMid.enterProgress, 0.5);
  assert.ok(projectsMid.fgY > 0 && projectsMid.fgY < 42);

  // At scrollY = 900: Projects locked flush at top; Home is occluded cleanly behind
  const homeCovered = computeChapterVisualState({
    chapterIndex: 0,
    scrollY: 900,
    chapterTops: tops,
    viewportHeight: 900,
    totalChapters: 5,
  });
  const projectsLocked = computeChapterVisualState({
    chapterIndex: 1,
    scrollY: 900,
    chapterTops: tops,
    viewportHeight: 900,
    totalChapters: 5,
  });
  assert.equal(homeCovered.isOccluded, true);
  assert.equal(projectsLocked.enterProgress, 1);
  assert.equal(projectsLocked.fgY, 0);
  assert.equal(projectsLocked.isOccluded, false);
});

test('resolveActiveChapter switches smoothly along the 5-chapter journey', () => {
  const tops = [0, 900, 1800, 2700, 3660];
  assert.equal(JOURNEY_ORDER.length, 5);
  assert.equal(resolveActiveChapter(0, tops, 900), 'home');
  assert.equal(resolveActiveChapter(600, tops, 900), 'projects');
  assert.equal(resolveActiveChapter(900, tops, 900), 'projects');
  assert.equal(resolveActiveChapter(1800, tops, 900), 'experience');
  assert.equal(resolveActiveChapter(2700, tops, 900), 'skills');
  assert.equal(resolveActiveChapter(3660, tops, 900), 'about');
});

test('computeNavbarTheme uses paper on experience, obsidian on projects, and crimson elsewhere', () => {
  assert.equal(computeNavbarTheme('home'), 'crimson');
  assert.equal(computeNavbarTheme('projects'), 'obsidian');
  assert.equal(computeNavbarTheme('experience'), 'paper');
  assert.equal(computeNavbarTheme('skills'), 'crimson');
  assert.equal(computeNavbarTheme('about'), 'crimson');
});

test('horizontal scrub runway helpers pin viewport across all items before next chapter enters', () => {
  const vh = 900;
  const projectsH = computeScrubChapterHeight(vh, 5, 0.55, 420); // 900 + 4 * 495 = 2880
  assert.equal(projectsH, 2880);

  const expH = computeScrubChapterHeight(vh, 12, 0.3, 240); // 900 + 11 * 270 = 3870
  assert.equal(expH, 3870);

  const tops = computeChapterTops([vh, projectsH, expH, 1000, 1280]);
  assert.deepEqual(tops, [0, 900, 3780, 7650, 8650]);

  // Mid-way through Projects horizontal scroll: Projects stays unscaled and non-exiting
  const midProjectsY = computeScrollYForChapterItem(tops[1], projectsH, vh, 2, 5);
  assert.equal(midProjectsY, 1890);
  assert.equal(computeChapterScrollProgress(midProjectsY, tops[1], projectsH, vh), 0.5);

  const midVisual = computeChapterVisualState({
    chapterIndex: 1,
    scrollY: midProjectsY,
    chapterTops: tops,
    viewportHeight: vh,
    totalChapters: 5,
  });
  assert.equal(midVisual.enterProgress, 1);
  assert.equal(midVisual.exitProgress, 0);
  assert.equal(midVisual.bgScale, 1);
  assert.equal(midVisual.isOccluded, false);

  // Only after final project settles (scrollY > 2880) does Experience begin overlapping Projects
  const lastProjectY = computeScrollYForChapterItem(tops[1], projectsH, vh, 4, 5);
  assert.equal(lastProjectY, 2880);
  assert.equal(computeChapterScrollProgress(lastProjectY, tops[1], projectsH, vh), 1);

  const endVisual = computeChapterVisualState({
    chapterIndex: 1,
    scrollY: lastProjectY,
    chapterTops: tops,
    viewportHeight: vh,
    totalChapters: 5,
  });
  assert.equal(endVisual.exitProgress, 0);

  const halfOverlapIntoExp = computeChapterVisualState({
    chapterIndex: 1,
    scrollY: lastProjectY + vh / 2,
    chapterTops: tops,
    viewportHeight: vh,
    totalChapters: 5,
  });
  assert.equal(halfOverlapIntoExp.exitProgress, 0.5);
});

