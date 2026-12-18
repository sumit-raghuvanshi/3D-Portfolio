import { useEffect, useRef } from 'react';

const HERO_VIDEO_URL = `${import.meta.env.BASE_URL}assets/aistudio/animate_9d498844_b1a70b4a.mp4`;
const MOBILE_FALLBACK_TIME_RATIO = 0.4;

export function ScrubBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetTimeRef = useRef(0);
  const durationRef = useRef(0);
  const targetParallaxXRef = useRef(0);
  const currentParallaxXRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.pause();

    const seekToMobileFallback = () => {
      const dur = durationRef.current || (Number.isFinite(video.duration) ? video.duration : 0);
      if (dur <= 0) {
        return;
      }

      const isMobileLayout =
        window.innerWidth <= 767 || window.matchMedia('(pointer: coarse)').matches;
      if (!isMobileLayout) {
        return;
      }

      const fallbackTime = dur * MOBILE_FALLBACK_TIME_RATIO;
      targetTimeRef.current = fallbackTime;
      video.currentTime = fallbackTime;
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
      }
      video.pause();
      seekToMobileFallback();
    };

    if (video.readyState >= 1) {
      onLoadedMetadata();
    } else {
      video.addEventListener('loadedmetadata', onLoadedMetadata, { once: true });
    }

    video.addEventListener('loadeddata', seekToMobileFallback, { once: true });

    const tick = () => {
      const el = videoRef.current;
      let needsMoreFrames = false;

      if (el) {
        const dur = durationRef.current || (Number.isFinite(el.duration) ? el.duration : 0);
        if (dur > 0) {
          const timeDelta = targetTimeRef.current - el.currentTime;
          if (Math.abs(timeDelta) > 0.02) {
            // Avoid H.264 decoder stalls while browser is still seeking previous frame
            if (!el.seeking) {
              const nextTime = el.currentTime + timeDelta * 0.22;
              el.currentTime = Math.min(dur, Math.max(0, nextTime));
            }
            needsMoreFrames = true;
          }
        }

        // Pure GPU compositor translate3d runs smoothly at 60 FPS even while video decodes
        const panDelta = targetParallaxXRef.current - currentParallaxXRef.current;
        if (Math.abs(panDelta) > 0.05) {
          currentParallaxXRef.current += panDelta * 0.16;
          el.style.transform = `translate3d(${currentParallaxXRef.current.toFixed(2)}px, 0, 0) scale(1.06)`;
          needsMoreFrames = true;
        }
      }

      if (needsMoreFrames) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const updateFromClientX = (clientX: number) => {
      const vw = window.innerWidth || 1440;
      const ratio = Math.min(1, Math.max(0, clientX / vw));

      targetParallaxXRef.current = (ratio - 0.5) * -52;

      const dur = durationRef.current || (Number.isFinite(video.duration) ? video.duration : 0);
      if (dur > 0) {
        targetTimeRef.current = ratio * Math.max(0, dur - 0.04);
      }

      scheduleTick();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      updateFromClientX(event.clientX);
    };

    const handleMouseMove = (event: MouseEvent) => {
      updateFromClientX(event.clientX);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('loadeddata', seekToMobileFallback);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none hero-video-backdrop"
    >
      <video
        ref={videoRef}
        src={HERO_VIDEO_URL}
        muted
        playsInline
        preload="auto"
        className="hero-video-media"
        style={{
          transform: 'translate3d(0px, 0, 0) scale(1.06)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
