export type ShowcaseLayerName = 'bg' | 'word' | 'shadow' | 'bottle' | 'fruit' | 'corner';

export const BLENDY_TRANSITION_MS = 950;
export const BLENDY_AUTOPLAY_MS = 2200;
export const BLENDY_INTERACTION_PAUSE_MS = 4000;

export const LAYER_PARALLAX_FACTORS: Record<ShowcaseLayerName, number> = {
  bg: 0.42,
  word: 0.82,
  shadow: 1.0,
  bottle: 1.12,
  fruit: 1.56,
  corner: 1.56,
};

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function evaluateCoverFraction(t: number): number {
  const clamped = clampNumber(t, 0, 1);
  if (clamped <= 0) {
    return 0;
  }
  if (clamped >= 1) {
    return 1;
  }
  return clamped < 0.5
    ? 8 * clamped * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 4) / 2;
}

export function computeIncomingParallaxRatio(t: number): number {
  return 1 - evaluateCoverFraction(t);
}

export function computeIncomingLayerOffsetPx(
  layer: ShowcaseLayerName,
  direction: 1 | -1,
  viewportWidthPx: number,
  t: number
): number {
  const ratio = computeIncomingParallaxRatio(t);
  return direction * ratio * LAYER_PARALLAX_FACTORS[layer] * viewportWidthPx;
}

export function computeOutgoingLayerOffsetPx(
  layer: ShowcaseLayerName,
  direction: 1 | -1,
  viewportWidthPx: number,
  easedProgress: number
): number {
  return -direction * clampNumber(easedProgress, 0, 1) * LAYER_PARALLAX_FACTORS[layer] * viewportWidthPx;
}

export function computeLayerOpacity(
  layer: ShowcaseLayerName,
  role: 'incoming' | 'outgoing',
  easedProgress: number
): number {
  const p = clampNumber(easedProgress, 0, 1);
  if (role === 'outgoing') {
    if (layer === 'bg' || layer === 'word') {
      return clampNumber(1 - (p - 0.12) / 0.58, 0, 1);
    }
    return clampNumber(1 - (p - 0.58) / 0.38, 0, 1);
  }
  if (layer === 'bg' || layer === 'word') {
    return clampNumber((p - 0.1) / 0.6, 0, 1);
  }
  return clampNumber((p - 0.04) / 0.34, 0, 1);
}

export function computeLayerDepthScale(
  layer: ShowcaseLayerName,
  role: 'incoming' | 'outgoing',
  progress: number
): number {
  const p = evaluateCoverFraction(progress);
  if (role === 'incoming') {
    if (layer === 'bg') return 1.14 - 0.14 * p;
    if (layer === 'bottle') return 0.88 + 0.12 * p;
    if (layer === 'word') return 1.08 - 0.08 * p;
    if (layer === 'fruit') return 1.16 - 0.16 * p;
    return 1;
  }
  if (layer === 'bg') return 1 - 0.08 * p;
  if (layer === 'bottle') return 1 - 0.14 * p;
  if (layer === 'word') return 1 - 0.06 * p;
  if (layer === 'fruit') return 1 + 0.12 * p;
  return 1;
}

export function computePointerParallaxOffset(
  layer: ShowcaseLayerName,
  normX: number,
  normY: number,
  u: number
): { x: number; y: number } {
  const safeX = clampNumber(normX, -1, 1);
  const safeY = clampNumber(normY, -1, 1);
  const amplitude = LAYER_PARALLAX_FACTORS[layer] * 20 * Math.max(0.5, u);
  return {
    x: safeX * amplitude,
    y: safeY * amplitude * 0.55,
  };
}

export function computeOutgoingDriftPx(
  direction: 1 | -1,
  frameWidthPx: number,
  coverFraction: number
): number {
  return -direction * coverFraction * 0.14 * frameWidthPx;
}

export function computeCoverClipPath(direction: 1 | -1, coverFraction: number): string {
  const pct = (clampNumber(coverFraction, 0, 1) * 100).toFixed(3);
  return direction > 0 ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
}

export function computeWipeSeamPercent(direction: 1 | -1, coverFraction: number): number {
  const clamped = clampNumber(coverFraction, 0, 1);
  return direction > 0 ? (1 - clamped) * 100 : clamped * 100;
}

export function computeTabDirection(currentIndex: number, targetIndex: number): 1 | -1 {
  return targetIndex >= currentIndex ? 1 : -1;
}

export function wrapSlideIndex(index: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((index % total) + total) % total;
}

export interface StageMetrics {
  isMobile: boolean;
  u: number;
  n: number;
  fy: number;
  frameWidthPx: number;
}

export function computeStageMetrics(viewportWidth: number, viewportHeight: number): StageMetrics {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(320, viewportHeight);
  const isMobile = safeW <= 820 || safeH > safeW;

  if (isMobile) {
    const u = Math.max(0.22, Math.min(safeW / 760, (safeH - 140) / 700));
    return {
      isMobile: true,
      u,
      n: 1,
      fy: 8,
      frameWidthPx: 1440 * u,
    };
  }

  const u = Math.max(0.35, Math.min(safeW / 1440, safeH / 900));
  const n = Math.min(1.3, Math.max(0.5, u));
  return {
    isMobile: false,
    u,
    n,
    fy: 0,
    frameWidthPx: 1440 * u,
  };
}

export interface WordGeometry {
  fontSizeDesignPx: number;
  letterSpacingEm: number;
  topDesignPx: number;
}

export function computeWordGeometry(params: {
  inkWidthAt100Px: number;
  viewportWidth: number;
  u: number;
  isMobile: boolean;
}): WordGeometry {
  const safeInk100 = Math.max(40, params.inkWidthAt100Px);
  const inkAt445 = (safeInk100 / 100) * 445;

  let fontSize = 445;
  let letterSpacingEm = 0.005;

  if (params.isMobile) {
    const visibleDesignWidth = Math.min(1440, params.viewportWidth / params.u) * 0.88;
    const isLong = inkAt445 > 1160;
    letterSpacingEm = isLong ? -0.035 : 0.005;
    const scaleFactor = isLong ? 0.94 : 1;
    fontSize = Math.min(445, (visibleDesignWidth * 100) / (safeInk100 * scaleFactor));
  } else if (inkAt445 > 1160) {
    letterSpacingEm = -0.035;
    fontSize = Math.min(445, (1180 * 100) / (safeInk100 * 0.94));
  }

  const baseline = 415 + (0.698 * fontSize) / 2;
  const topDesignPx = baseline - 0.85 * fontSize;

  return {
    fontSizeDesignPx: fontSize,
    letterSpacingEm,
    topDesignPx,
  };
}
