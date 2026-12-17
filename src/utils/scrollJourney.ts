export type JourneyChapterId = 'home' | 'projects' | 'experience' | 'skills' | 'about';

export const JOURNEY_ORDER: readonly JourneyChapterId[] = [
  'home',
  'projects',
  'experience',
  'skills',
  'about',
] as const;

export interface ChapterVisualState {
  enterProgress: number;
  exitProgress: number;
  bgScale: number;
  bgY: number;
  bgOpacity: number;
  scrimOpacity: number;
  fgY: number;
  isOccluded: boolean;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/**
 * Computes natural stacked scroll-top coordinates for consecutive sticky chapters
 * from their un-pinned outer/content heights.
 */
export function computeChapterTops(heights: readonly number[]): number[] {
  const tops: number[] = [];
  let acc = 0;
  for (let i = 0; i < heights.length; i += 1) {
    tops.push(acc);
    acc += Math.max(1, heights[i] ?? 0);
  }
  return tops;
}

/**
 * Computes GPU-compositor overlap and parallax state for a chapter in the continuous stack.
 * As chapter `i + 1` glides over chapter `i` from the front, chapter `i` recedes subtly
 * in depth while chapter `i + 1`'s foreground content settles upward with parallax.
 */
export function computeChapterVisualState(params: {
  chapterIndex: number;
  scrollY: number;
  chapterTops: readonly number[];
  viewportHeight: number;
  totalChapters: number;
}): ChapterVisualState {
  const { chapterIndex, scrollY, chapterTops, viewportHeight, totalChapters } = params;
  const vh = Math.max(1, viewportHeight);
  const currentTop = chapterTops[chapterIndex] ?? 0;

  const enterProgress =
    chapterIndex === 0
      ? 1
      : clamp01((scrollY - (currentTop - vh)) / vh);

  const hasNext = chapterIndex < totalChapters - 1;
  const nextTop = hasNext ? chapterTops[chapterIndex + 1] ?? currentTop + vh : currentTop + vh;
  const exitProgress = hasNext
    ? clamp01((scrollY - (nextTop - vh)) / vh)
    : 0;

  const enterEased = easeOutCubic(enterProgress);
  const exitEased = smoothstep01(exitProgress);

  const bgScale = 1 - 0.055 * exitEased;
  const bgY = -36 * exitEased;
  const bgOpacity = 1 - 0.42 * exitEased;
  const scrimOpacity = 0.5 * exitEased;
  const fgY = chapterIndex === 0 ? 0 : (1 - enterEased) * 42;
  const isOccluded = hasNext && exitProgress >= 0.998;

  return {
    enterProgress,
    exitProgress,
    bgScale,
    bgY,
    bgOpacity,
    scrimOpacity,
    fgY,
    isOccluded,
  };
}

/**
 * Determines which chapter currently dominates the viewport for Navbar scrollspy & URL sync.
 */
export function resolveActiveChapter(
  scrollY: number,
  chapterTops: readonly number[],
  viewportHeight: number
): JourneyChapterId {
  const vh = Math.max(1, viewportHeight);
  const pivot = scrollY + vh * 0.42;

  for (let i = JOURNEY_ORDER.length - 1; i >= 0; i -= 1) {
    const top = chapterTops[i] ?? 0;
    if (pivot >= top) {
      return JOURNEY_ORDER[i];
    }
  }
  return 'home';
}

export function computeNavbarTheme(chapter: JourneyChapterId): 'crimson' | 'paper' | 'obsidian' {
  if (chapter === 'experience') return 'paper';
  if (chapter === 'projects') return 'obsidian';
  return 'crimson';
}

/**
 * Computes outer vertical runway height for a sticky horizontal-scrubbing chapter
 * containing `itemCount` sequential horizontal items.
 */
export function computeScrubChapterHeight(
  viewportHeight: number,
  itemCount: number,
  stepFactor: number,
  minStepPx: number
): number {
  const vh = Math.max(1, viewportHeight);
  const steps = Math.max(0, itemCount - 1);
  if (steps === 0) return vh;
  const stepPx = Math.max(minStepPx, Math.round(vh * stepFactor));
  return vh + steps * stepPx;
}

/**
 * Maps `scrollY` cleanly to normalized `[0, 1]` horizontal scrub progress while the
 * inner `100vh` viewport stays sticky inside `[chapterTop, chapterTop + runwayPx]`.
 */
export function computeChapterScrollProgress(
  scrollY: number,
  chapterTop: number,
  chapterHeight: number,
  viewportHeight: number
): number {
  const vh = Math.max(1, viewportHeight);
  const runway = Math.max(1, chapterHeight - vh);
  return clamp01((scrollY - chapterTop) / runway);
}

/**
 * Returns the exact `scrollY` that centers horizontal item `itemIndex` inside a
 * horizontal-scrubbing chapter.
 */
export function computeScrollYForChapterItem(
  chapterTop: number,
  chapterHeight: number,
  viewportHeight: number,
  itemIndex: number,
  itemCount: number
): number {
  const vh = Math.max(1, viewportHeight);
  const runway = Math.max(0, chapterHeight - vh);
  if (itemCount <= 1 || runway === 0) return chapterTop;
  const clamped = Math.min(itemCount - 1, Math.max(0, itemIndex));
  return Math.round(chapterTop + (clamped / (itemCount - 1)) * runway);
}

