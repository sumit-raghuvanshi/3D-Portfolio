import { useEffect, useState } from 'react';

export interface TypewriterResult {
  displayed: string;
  done: boolean;
}

export function getTypewriterState(text: string, revealedCount: number): TypewriterResult {
  const clamped = Math.max(0, Math.min(revealedCount, text.length));
  return {
    displayed: text.slice(0, clamped),
    done: clamped >= text.length,
  };
}

export function useTypewriter(
  text: string,
  speed = 38,
  startDelay = 600,
): TypewriterResult {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    setRevealedCount(0);

    if (!text) {
      return;
    }

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        setRevealedCount((prev) => {
          if (prev >= text.length) {
            if (intervalId !== null) {
              clearInterval(intervalId);
            }
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [text, speed, startDelay]);

  return getTypewriterState(text, revealedCount);
}
