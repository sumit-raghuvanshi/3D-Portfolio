export const VIDEO_SCRUB_SENSITIVITY = 0.8;

export interface ScrubCalculationInput {
  currentTargetTime: number;
  deltaX: number;
  viewportWidth: number;
  duration: number;
  sensitivity?: number;
}

export function clampTime(time: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  if (!Number.isFinite(time)) {
    return 0;
  }
  return Math.min(Math.max(time, 0), duration);
}

export function computeTargetTime({
  currentTargetTime,
  deltaX,
  viewportWidth,
  duration,
  sensitivity = VIDEO_SCRUB_SENSITIVITY,
}: ScrubCalculationInput): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return clampTime(currentTargetTime, duration);
  }
  if (!Number.isFinite(deltaX)) {
    return clampTime(currentTargetTime, duration);
  }

  const timeOffset = (deltaX / viewportWidth) * sensitivity * duration;
  return clampTime(currentTargetTime + timeOffset, duration);
}

export interface SeekQueueState {
  isSeeking: boolean;
  targetTime: number;
  lastAppliedTime: number;
}

export function createSeekQueueState(initialTime = 0): SeekQueueState {
  return {
    isSeeking: false,
    targetTime: initialTime,
    lastAppliedTime: initialTime,
  };
}

export function enqueueSeek(
  state: SeekQueueState,
  nextTargetTime: number,
  epsilon = 0.001,
): { state: SeekQueueState; seekTo: number | null } {
  const updated: SeekQueueState = {
    ...state,
    targetTime: nextTargetTime,
  };

  if (updated.isSeeking) {
    return { state: updated, seekTo: null };
  }

  if (Math.abs(nextTargetTime - updated.lastAppliedTime) <= epsilon) {
    return { state: updated, seekTo: null };
  }

  return {
    state: {
      ...updated,
      isSeeking: true,
      lastAppliedTime: nextTargetTime,
    },
    seekTo: nextTargetTime,
  };
}

export function handleSeeked(
  state: SeekQueueState,
  epsilon = 0.001,
): { state: SeekQueueState; seekTo: number | null } {
  if (Math.abs(state.targetTime - state.lastAppliedTime) > epsilon) {
    return {
      state: {
        ...state,
        isSeeking: true,
        lastAppliedTime: state.targetTime,
      },
      seekTo: state.targetTime,
    };
  }

  return {
    state: {
      ...state,
      isSeeking: false,
    },
    seekTo: null,
  };
}
