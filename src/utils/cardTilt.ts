export interface CardRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CardTiltValues {
  rotateX: number;
  rotateY: number;
  translateY: number;
}

export function clampTiltRatio(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(-1, Math.min(1, value));
}

export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: CardRect,
  maxTiltDeg = 4.5,
  liftPx = -4
): CardTiltValues {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0, translateY: 0 };
  }

  const normalizedX = clampTiltRatio(((clientX - rect.left) / rect.width) * 2 - 1);
  const normalizedY = clampTiltRatio(((clientY - rect.top) / rect.height) * 2 - 1);

  return {
    rotateX: Number((-normalizedY * maxTiltDeg).toFixed(2)),
    rotateY: Number((normalizedX * maxTiltDeg).toFixed(2)),
    translateY: liftPx,
  };
}

export function formatCardTiltTransform(tilt: CardTiltValues | null): string | undefined {
  if (!tilt) {
    return undefined;
  }
  return `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translate3d(0, ${tilt.translateY}px, 0)`;
}

export function getCardStaggerDelayMs(index: number, stepMs = 75, maxDelayMs = 375): number {
  if (index <= 0) {
    return 0;
  }
  return Math.min(index * stepMs, maxDelayMs);
}
