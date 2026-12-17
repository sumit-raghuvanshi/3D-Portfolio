import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  MutableRefObject,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from 'react';
import { PORTFOLIO_PROJECTS, type PortfolioProject, type ProjectId } from '../data/portfolioData';
import { PROJECT_MEDIA } from '../data/portfolioMedia';
import {
  FLOOR_SHADOWS,
  PROJECT_SLIDE_THEMES,
  type ProjectBgTheme,
  type ProjectFloaterSpec,
} from '../data/projectShowcaseData';
import {
  BLENDY_AUTOPLAY_MS,
  BLENDY_INTERACTION_PAUSE_MS,
  BLENDY_TRANSITION_MS,
  computeIncomingLayerOffsetPx,
  computeLayerDepthScale,
  computeLayerOpacity,
  computeOutgoingLayerOffsetPx,
  computePointerParallaxOffset,
  computeStageMetrics,
  computeTabDirection,
  computeWordGeometry,
  evaluateCoverFraction,
  wrapSlideIndex,
  type ShowcaseLayerName,
  type StageMetrics,
  type WordGeometry,
} from '../utils/projectShowcase';

interface ProjectsBlendySliderProps {
  onSelectProject: (project: PortfolioProject) => void;
  initialProjectId?: ProjectId | null;
  onBackHome?: () => void;
  embedded?: boolean;
  isActiveChapter?: boolean;
  scrollProgressRef?: MutableRefObject<number>;
  onRequestProjectScroll?: (projectIndex: number) => void;
  onRequestContinueNext?: () => void;
}

const DEFAULT_METRICS: StageMetrics = {
  isMobile: false,
  u: 1,
  n: 1,
  fy: 0,
  frameWidthPx: 1440,
};

function ProjectBackgroundAnimation({ theme }: { theme: ProjectBgTheme }) {
  if (theme === 'radar') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {[38, 60, 84].map((sizePct, idx) => (
          <div
            key={sizePct}
            className="blendy-anim-radar absolute left-1/2 top-1/2 rounded-full border border-white/20"
            style={{
              width: `${sizePct}vmin`,
              height: `${sizePct}vmin`,
              animationDelay: `${idx * 1.4}s`,
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'streams') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {[16, 32, 48, 66, 84].map((topPct, idx) => (
          <div
            key={topPct}
            className="blendy-anim-stream absolute left-[-20%] w-[140%] h-[2px] bg-gradient-to-r from-transparent via-white/25 to-transparent"
            style={{
              top: `${topPct}%`,
              transform: 'rotate(-8deg)',
              animationDelay: `${idx * 1.1}s`,
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'waves') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-[40%] flex items-end justify-around px-8">
          {Array.from({ length: 20 }).map((_, idx) => (
            <div
              key={idx}
              className="blendy-anim-eq w-[2%] rounded-t-full bg-white/15"
              style={{
                height: `${34 + ((idx * 19) % 56)}%`,
                animationDelay: `${(idx % 6) * 0.28}s`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (theme === 'wireframe') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 600"
          className="blendy-anim-wire absolute left-1/2 top-1/2 w-[82vmin] h-[82vmin] text-white/18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <polygon points="300,35 530,170 530,430 300,565 70,430 70,170" />
          <polygon points="300,115 460,210 460,390 300,485 140,390 140,210" />
          <line x1="300" y1="35" x2="300" y2="565" />
          <line x1="70" y1="170" x2="530" y2="430" />
          <line x1="530" y1="170" x2="70" y2="430" />
        </svg>
      </div>
    );
  }

  if (theme === 'ledger') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="blendy-anim-ledger grid grid-cols-6 gap-6 p-10 opacity-35">
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="h-16 rounded-xl border border-white/15 bg-white/5"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 500 500"
        className="blendy-anim-aperture absolute left-1/2 top-1/2 w-[78vmin] h-[78vmin] text-white/20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="250" cy="250" r="215" />
        <circle cx="250" cy="250" r="145" strokeDasharray="10 12" />
        <circle cx="250" cy="250" r="78" />
        <line x1="250" y1="20" x2="250" y2="480" strokeOpacity="0.4" />
        <line x1="20" y1="250" x2="480" y2="250" strokeOpacity="0.4" />
      </svg>
    </div>
  );
}

function FloaterArtifact({
  floater,
}: {
  floater: ProjectFloaterSpec;
}) {
  const radiusClass =
    floater.shape === 'disc' || floater.shape === 'ring' || floater.shape === 'pill'
      ? 'rounded-full'
      : floater.shape === 'prism'
      ? 'rounded-[28%]'
      : 'rounded-[22%]';

  return (
    <div
      className="blendy-piece-outer"
      style={
        {
          left: `calc(${floater.x} * var(--bu))`,
          top: `calc(${floater.y} * var(--bu))`,
          width: `calc(${floater.w} * var(--bu))`,
          height: `calc(${floater.h} * var(--bu))`,
          transform: floater.mirror ? 'scaleX(-1)' : undefined,
        } as CSSProperties
      }
    >
      <div
        className={`blendy-piece-inner relative flex flex-col items-center justify-center border border-white/35 shadow-lg ${radiusClass}`}
        style={
          {
            '--rot': `${floater.rotation}deg`,
            '--bob-dur': `${floater.durationSec}s`,
            '--bob-delay': `${floater.delaySec}s`,
            background: 'linear-gradient(145deg, rgba(84, 13, 8, 0.78) 0%, rgba(42, 6, 4, 0.88) 100%)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            boxShadow: '0 16px 30px rgba(40, 4, 2, 0.45), inset 0 1px 1px rgba(255,255,255,0.3)',
          } as CSSProperties
        }
      >
        <div
          style={{
            transform: floater.mirror ? 'scaleX(-1)' : undefined,
          }}
          className="text-center px-2 select-none"
        >
          <div
            className="font-semibold text-white leading-tight tracking-tight"
            style={{ fontSize: 'calc(18 * var(--bu))' }}
          >
            {floater.label}
          </div>
          {floater.sublabel && (
            <div
              className="text-white/75 uppercase tracking-[0.14em]"
              style={{ fontSize: 'calc(10 * var(--bu))', marginTop: 'calc(2 * var(--bu))' }}
            >
              {floater.sublabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectsBlendySlider({
  onSelectProject,
  initialProjectId,
  onBackHome,
  embedded = true,
  isActiveChapter = true,
  scrollProgressRef,
  onRequestProjectScroll,
  onRequestContinueNext,
}: ProjectsBlendySliderProps) {
  const isScrubMode = Boolean(scrollProgressRef);
  const initialIndex = useMemo(() => {
    if (!initialProjectId) {
      return 0;
    }
    const found = PORTFOLIO_PROJECTS.findIndex((p) => p.id === initialProjectId);
    return found >= 0 ? found : 0;
  }, [initialProjectId]);

  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<Record<number, Partial<Record<ShowcaseLayerName, HTMLDivElement | null>>>>({});
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const logoUiRef = useRef<HTMLAnchorElement>(null);
  const tabsUiRef = useRef<HTMLDivElement>(null);
  const accountUiRef = useRef<HTMLDivElement>(null);
  const stepperUiRef = useRef<HTMLDivElement>(null);
  const shopUiRef = useRef<HTMLButtonElement>(null);
  const nextPillUiRef = useRef<HTMLButtonElement>(null);
  const cycleRailFillRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [displayedTabIndex, setDisplayedTabIndex] = useState(initialIndex);
  const [transitionCount, setTransitionCount] = useState(0);
  const [transitionState, setTransitionState] = useState<{
    fromIndex: number;
    toIndex: number;
    dir: 1 | -1;
  } | null>(null);
  const [metrics, setMetrics] = useState<StageMetrics>(DEFAULT_METRICS);
  const [wordGeometries, setWordGeometries] = useState<Record<string, WordGeometry>>({});
  const [underlineStyle, setUnderlineStyle] = useState<{
    left: number;
    top: number;
    width: number;
  }>({
    left: 0,
    top: 0,
    width: 0,
  });
  const [uiRevealed, setUiRevealed] = useState(false);

  const isTransitioningRef = useRef(false);
  const activeIndexRef = useRef(initialIndex);
  const activeTargetIndexRef = useRef<number | null>(null);
  const frameWidthRef = useRef(metrics.frameWidthPx || 1440);
  const unitScaleRef = useRef(metrics.u || 1);
  const lastInteractionRef = useRef(Date.now());
  const lastWheelRef = useRef(0);
  const isSectionInViewRef = useRef(true);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const scrubSRef = useRef(initialIndex);

  activeIndexRef.current = activeIndex;
  frameWidthRef.current = metrics.frameWidthPx || 1440;
  unitScaleRef.current = metrics.u || 1;

  useEffect(() => {
    setActiveIndex(initialIndex);
    setDisplayedTabIndex(initialIndex);
    activeIndexRef.current = initialIndex;
  }, [initialIndex]);

  const slides = useMemo(
    () =>
      PORTFOLIO_PROJECTS.map((project) => ({
        project,
        theme: PROJECT_SLIDE_THEMES[project.id],
        media: PROJECT_MEDIA[project.id],
      })),
    []
  );

  // Measure giant word ink widths in 700-weight Poppins at 100px
  const measureAllWords = useCallback((currentMetrics: StageMetrics) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const nextMap: Record<string, WordGeometry> = {};
    const viewportW = stageRef.current?.clientWidth || window.innerWidth || 1440;

    slides.forEach(({ project, theme }) => {
      let inkWidth = theme.giantWord.length * 64;
      if (ctx) {
        ctx.font = '700 100px Poppins, system-ui, sans-serif';
        const m = ctx.measureText(theme.giantWord);
        const measured =
          typeof m.actualBoundingBoxLeft === 'number' && typeof m.actualBoundingBoxRight === 'number'
            ? m.actualBoundingBoxLeft + m.actualBoundingBoxRight
            : m.width;
        if (measured > 0) {
          inkWidth = measured;
        }
      }

      nextMap[project.id] = computeWordGeometry({
        inkWidthAt100Px: inkWidth,
        viewportWidth: viewportW,
        u: currentMetrics.u,
        isMobile: currentMetrics.isMobile,
      });
    });

    setWordGeometries(nextMap);
  }, [slides]);

  // Update --bu, --bn, --bfy from stage dimensions
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const updateLayout = () => {
      const next = computeStageMetrics(stage.clientWidth, stage.clientHeight);
      setMetrics(next);
      stage.style.setProperty('--bu', `${next.u}px`);
      stage.style.setProperty('--bn', `${next.n}px`);
      stage.style.setProperty('--bfy', `${next.fy}px`);
      measureAllWords(next);
    };

    updateLayout();

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateLayout);
      ro.observe(stage);
    }
    window.addEventListener('resize', updateLayout);

    if (document.fonts?.ready) {
      document.fonts.ready.then(updateLayout).catch(() => {});
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
  }, [measureAllWords]);

  // Keep white underline synchronized to active/target tab
  useEffect(() => {
    const updateUnderline = () => {
      const activeTab = tabRefs.current[displayedTabIndex];
      if (activeTab) {
        setUnderlineStyle({
          left: activeTab.offsetLeft,
          top: activeTab.offsetTop + activeTab.offsetHeight,
          width: activeTab.offsetWidth,
        });
      }
    };

    updateUnderline();
    window.addEventListener('resize', updateUnderline);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateUnderline).catch(() => {});
    }
    return () => window.removeEventListener('resize', updateUnderline);
  }, [displayedTabIndex, metrics]);

  // Apply subtle resting pointer parallax to a slide's 5 depth planes
  const applyRestPointerParallax = useCallback((slideIdx: number) => {
    const layerNames: ShowcaseLayerName[] = ['bg', 'word', 'shadow', 'bottle', 'fruit'];
    const layers = layerRefs.current[slideIdx] || {};
    const { x: nx, y: ny } = pointerCurrentRef.current;
    const uScale = unitScaleRef.current || 1;

    layerNames.forEach((name) => {
      const el = layers[name];
      if (!el) return;
      const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
      el.style.transform = `translate3d(${ptr.x.toFixed(2)}px, ${ptr.y.toFixed(2)}px, 0)`;
    });
  }, []);

  // Pre-seed t=0 outgoing & incoming parallax positions before browser paint when transition starts
  useLayoutEffect(() => {
    if (!transitionState) return;
    const { fromIndex, toIndex, dir } = transitionState;
    const travelWidthPx = stageRef.current?.clientWidth || window.innerWidth || 1440;
    const layerNames: ShowcaseLayerName[] = ['bg', 'word', 'shadow', 'bottle', 'fruit'];

    const toLayers = layerRefs.current[toIndex] || {};
    layerNames.forEach((name) => {
      const el = toLayers[name];
      if (!el) return;
      const inOffset = computeIncomingLayerOffsetPx(name, dir, travelWidthPx, 0);
      const inScale = computeLayerDepthScale(name, 'incoming', 0);
      el.style.transform = `translate3d(${inOffset.toFixed(2)}px, 0, 0) scale(${inScale.toFixed(4)})`;
      el.style.opacity = String(computeLayerOpacity(name, 'incoming', 0));
    });

    const fromLayers = layerRefs.current[fromIndex] || {};
    layerNames.forEach((name) => {
      const el = fromLayers[name];
      if (!el) return;
      el.style.opacity = '1';
    });
  }, [transitionState]);

  // Reset inline transition styles before starting or finishing a slide transition
  const clearInlineTransitionStyles = useCallback((settledIdx?: number) => {
    const layerNames: ShowcaseLayerName[] = ['bg', 'word', 'shadow', 'bottle', 'fruit'];
    Object.entries(layerRefs.current).forEach(([idxStr, layers]) => {
      if (!layers) return;
      const idxNum = Number(idxStr);
      layerNames.forEach((name) => {
        const el = layers[name];
        if (!el) return;
        el.style.opacity = '';
        if (settledIdx === undefined || idxNum !== settledIdx) {
          el.style.transform = '';
        }
      });
      if (settledIdx !== undefined && idxNum === settledIdx) {
        applyRestPointerParallax(idxNum);
      }
    });
  }, [applyRestPointerParallax]);

  // Run smooth 950ms unclipped multi-plane parallax glide across 5 depth layers + subtle depth zoom
  const changeSlide = useCallback(
    (targetIndexRaw: number, explicitDir?: 1 | -1, userTriggered = false) => {
      if (userTriggered) {
        lastInteractionRef.current = Date.now();
      }
      if (isTransitioningRef.current && !userTriggered) {
        return;
      }

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const settledFrom =
        isTransitioningRef.current && activeTargetIndexRef.current !== null
          ? activeTargetIndexRef.current
          : activeIndexRef.current;

      clearInlineTransitionStyles(settledFrom);

      const fromIndex = settledFrom;
      const toIndex = wrapSlideIndex(targetIndexRaw, slides.length);
      if (fromIndex === toIndex) {
        isTransitioningRef.current = false;
        activeTargetIndexRef.current = null;
        setActiveIndex(toIndex);
        setTransitionState(null);
        return;
      }

      const dir = explicitDir ?? computeTabDirection(fromIndex, toIndex);
      activeIndexRef.current = fromIndex;
      activeTargetIndexRef.current = toIndex;
      setDisplayedTabIndex(toIndex);
      setTransitionCount((prev) => prev + 1);

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        isTransitioningRef.current = false;
        activeTargetIndexRef.current = null;
        setActiveIndex(toIndex);
        setTransitionState(null);
        return;
      }

      isTransitioningRef.current = true;
      setTransitionState({ fromIndex, toIndex, dir });

      requestAnimationFrame(() => {
        const startTime = performance.now();
        const travelWidthPx = stageRef.current?.clientWidth || window.innerWidth || 1440;
        const uScale = unitScaleRef.current || 1;
        const layerNames: ShowcaseLayerName[] = ['bg', 'word', 'shadow', 'bottle', 'fruit'];

        const tick = (now: number) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / BLENDY_TRANSITION_MS);
          const eased = evaluateCoverFraction(t);

          // Ease current pointer toward target seamlessly during transition
          pointerCurrentRef.current.x +=
            (pointerTargetRef.current.x - pointerCurrentRef.current.x) * 0.12;
          pointerCurrentRef.current.y +=
            (pointerTargetRef.current.y - pointerCurrentRef.current.y) * 0.12;
          const nx = pointerCurrentRef.current.x;
          const ny = pointerCurrentRef.current.y;

          const fromLayers = layerRefs.current[fromIndex] || {};
          layerNames.forEach((name) => {
            const el = fromLayers[name];
            if (el) {
              const outDrift = computeOutgoingLayerOffsetPx(name, dir, travelWidthPx, eased);
              const outScale = computeLayerDepthScale(name, 'outgoing', t);
              const outOpacity = computeLayerOpacity(name, 'outgoing', eased);
              const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
              const ptrWeight = 1 - eased;
              el.style.transform = `translate3d(${(outDrift + ptr.x * ptrWeight).toFixed(2)}px, ${(
                ptr.y * ptrWeight
              ).toFixed(2)}px, 0) scale(${outScale.toFixed(4)})`;
              el.style.opacity = outOpacity.toFixed(3);
            }
          });

          const toLayers = layerRefs.current[toIndex] || {};
          layerNames.forEach((name) => {
            const el = toLayers[name];
            if (el) {
              const inOffset = computeIncomingLayerOffsetPx(name, dir, travelWidthPx, t);
              const inScale = computeLayerDepthScale(name, 'incoming', t);
              const inOpacity = computeLayerOpacity(name, 'incoming', eased);
              const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
              el.style.transform = `translate3d(${(inOffset + ptr.x * eased).toFixed(2)}px, ${(
                ptr.y * eased
              ).toFixed(2)}px, 0) scale(${inScale.toFixed(4)})`;
              el.style.opacity = inOpacity.toFixed(3);
            }
          });

          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            rafRef.current = null;
            clearInlineTransitionStyles(toIndex);
            activeIndexRef.current = toIndex;
            activeTargetIndexRef.current = null;
            setActiveIndex(toIndex);
            setTransitionState(null);
            isTransitioningRef.current = false;
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      });
    },
    [clearInlineTransitionStyles, slides.length]
  );

  // Opening sequence + section visibility tracking + 3s failsafe
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      setUiRevealed(true);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof stage.animate !== 'function') {
      setUiRevealed(true);
      return;
    }

    let opened = false;
    const failsafeTimer = window.setTimeout(() => {
      setUiRevealed(true);
    }, 3000);

    const runOpening = () => {
      if (opened) {
        return;
      }
      opened = true;
      lastInteractionRef.current = Date.now();
      setUiRevealed(true);

      const frameW = frameWidthRef.current || 1440;
      const easing = 'cubic-bezier(0.22, 0.8, 0.3, 1)';
      if (!isScrubMode) {
        const firstLayers = layerRefs.current[initialIndex] || {};
        const layerOffsets: Partial<Record<ShowcaseLayerName, number>> = {
          word: 0.4,
          shadow: 0.3,
          bottle: 0.15,
          fruit: 0.55,
        };

        (Object.keys(layerOffsets) as ShowcaseLayerName[]).forEach((name) => {
          const el = firstLayers[name];
          const factor = layerOffsets[name] ?? 0;
          if (el && typeof el.animate === 'function') {
            el.animate(
              [
                { transform: `translate3d(${factor * frameW}px, 0, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration: 900, delay: 0, easing, fill: 'both' }
            );
          }
        });
      }

      const uiSteps: Array<{ el: HTMLElement | null; delay: number }> = [
        { el: logoUiRef.current, delay: 220 },
        { el: tabsUiRef.current, delay: 300 },
        { el: accountUiRef.current, delay: 380 },
        { el: stepperUiRef.current, delay: 460 },
        { el: shopUiRef.current, delay: 540 },
        { el: nextPillUiRef.current, delay: 620 },
      ];

      uiSteps.forEach(({ el, delay }) => {
        if (el && typeof el.animate === 'function') {
          const anim = el.animate(
            [
              { opacity: 0, translate: '0 14px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 920, delay, easing, fill: 'both' }
          );
          anim.finished
            .then(() => {
              el.style.opacity = '1';
              anim.cancel();
            })
            .catch(() => {});
        }
      });
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) {
                isSectionInViewRef.current = entry.isIntersecting;
                if (entry.isIntersecting) {
                  runOpening();
                }
              }
            },
            { threshold: 0.18 }
          )
        : null;

    if (observer) {
      observer.observe(stage);
    } else {
      isSectionInViewRef.current = true;
      runOpening();
    }

    return () => {
      window.clearTimeout(failsafeTimer);
      observer?.disconnect();
    };
  }, [initialIndex, isScrubMode]);

  // Continuous 60 FPS scroll-scrubbed 5-layer horizontal parallax loop when driven by page scroll
  useEffect(() => {
    if (!scrollProgressRef) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    const maxIdx = Math.max(0, slides.length - 1);
    const layerNames: ShowcaseLayerName[] = ['bg', 'word', 'shadow', 'bottle', 'fruit'];
    let lastDisplayed = -1;
    let lastTime = performance.now();
    let rafId = 0;

    const tickScrub = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const rawProgress = Math.min(1, Math.max(0, scrollProgressRef.current));
      const targetS = rawProgress * maxIdx;

      if (reducedMotion) {
        scrubSRef.current = targetS;
      } else {
        const k = 11.5;
        scrubSRef.current += (targetS - scrubSRef.current) * (1 - Math.exp(-k * dt));
      }

      const s = Math.min(maxIdx, Math.max(0, scrubSRef.current));
      const nearest = Math.round(s);
      const settled = Math.abs(s - nearest) < 0.003;
      const travelWidthPx = stageRef.current?.clientWidth || window.innerWidth || 1440;
      const uScale = unitScaleRef.current || 1;
      const nx = pointerCurrentRef.current.x;
      const ny = pointerCurrentRef.current.y;

      const fromIdx = settled ? nearest : Math.floor(s);
      const toIdx = settled ? nearest : Math.min(maxIdx, fromIdx + 1);
      const t = settled ? 0 : Math.min(1, Math.max(0, s - fromIdx));
      const eased = evaluateCoverFraction(t);

      slides.forEach((_, idx) => {
        const slideEl = slideRefs.current[idx];
        const layers = layerRefs.current[idx] || {};
        if (!slideEl) return;

        if (settled) {
          if (idx === nearest) {
            slideEl.style.visibility = 'visible';
            slideEl.style.pointerEvents = 'auto';
            slideEl.style.zIndex = '2';
            layerNames.forEach((name) => {
              const el = layers[name];
              if (!el) return;
              const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
              el.style.transform = `translate3d(${ptr.x.toFixed(2)}px, ${ptr.y.toFixed(2)}px, 0)`;
              el.style.opacity = '1';
            });
          } else {
            slideEl.style.visibility = 'hidden';
            slideEl.style.pointerEvents = 'none';
            slideEl.style.zIndex = '0';
          }
          return;
        }

        if (idx === fromIdx && fromIdx !== toIdx) {
          slideEl.style.visibility = 'visible';
          slideEl.style.pointerEvents = t < 0.5 ? 'auto' : 'none';
          slideEl.style.zIndex = '1';
          const ptrWeight = 1 - eased;
          layerNames.forEach((name) => {
            const el = layers[name];
            if (!el) return;
            const outDrift = computeOutgoingLayerOffsetPx(name, 1, travelWidthPx, eased);
            const outScale = computeLayerDepthScale(name, 'outgoing', t);
            const outOpacity = computeLayerOpacity(name, 'outgoing', eased);
            const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
            el.style.transform = `translate3d(${(outDrift + ptr.x * ptrWeight).toFixed(2)}px, ${(
              ptr.y * ptrWeight
            ).toFixed(2)}px, 0) scale(${outScale.toFixed(4)})`;
            el.style.opacity = outOpacity.toFixed(3);
          });
        } else if (idx === toIdx) {
          slideEl.style.visibility = 'visible';
          slideEl.style.pointerEvents = t >= 0.5 ? 'auto' : 'none';
          slideEl.style.zIndex = '2';
          layerNames.forEach((name) => {
            const el = layers[name];
            if (!el) return;
            const inOffset = computeIncomingLayerOffsetPx(name, 1, travelWidthPx, t);
            const inScale = computeLayerDepthScale(name, 'incoming', t);
            const inOpacity = computeLayerOpacity(name, 'incoming', eased);
            const ptr = computePointerParallaxOffset(name, nx, ny, uScale);
            el.style.transform = `translate3d(${(inOffset + ptr.x * eased).toFixed(2)}px, ${(
              ptr.y * eased
            ).toFixed(2)}px, 0) scale(${inScale.toFixed(4)})`;
            el.style.opacity = inOpacity.toFixed(3);
          });
        } else {
          slideEl.style.visibility = 'hidden';
          slideEl.style.pointerEvents = 'none';
          slideEl.style.zIndex = '0';
        }
      });

      if (cycleRailFillRef.current && maxIdx > 0) {
        const ratio = Math.min(1, Math.max(0.03, s / maxIdx));
        cycleRailFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (nearest !== lastDisplayed) {
        lastDisplayed = nearest;
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
        setDisplayedTabIndex(nearest);
      }

      rafId = requestAnimationFrame(tickScrub);
    };

    rafId = requestAnimationFrame(tickScrub);
    return () => cancelAnimationFrame(rafId);
  }, [scrollProgressRef, slides]);

  // Cleanly synchronized autoplay cycle (standalone mode only; scroll drives active project when embedded)
  useEffect(() => {
    if (isScrubMode || transitionState !== null) {
      return;
    }

    const elapsedSinceInteraction = Date.now() - lastInteractionRef.current;
    const delayMs =
      elapsedSinceInteraction < BLENDY_INTERACTION_PAUSE_MS
        ? BLENDY_INTERACTION_PAUSE_MS - elapsedSinceInteraction
        : BLENDY_AUTOPLAY_MS;

    const timer = window.setTimeout(() => {
      if (
        document.visibilityState === 'visible' &&
        isSectionInViewRef.current &&
        !isTransitioningRef.current &&
        !document.querySelector('[role="dialog"]')
      ) {
        changeSlide(activeIndexRef.current + 1, 1, false);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isScrubMode, transitionCount, transitionState, changeSlide]);

  // Live 5-layer pointer depth parallax when at rest (auto-stops when settled)
  const schedulePointerParallax = useCallback(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || pointerRafRef.current !== null) {
      return;
    }

    const step = () => {
      const dx = pointerTargetRef.current.x - pointerCurrentRef.current.x;
      const dy = pointerTargetRef.current.y - pointerCurrentRef.current.y;
      pointerCurrentRef.current.x += dx * 0.1;
      pointerCurrentRef.current.y += dy * 0.1;

      if (!isTransitioningRef.current && !isScrubMode) {
        applyRestPointerParallax(activeIndexRef.current);
      }

      if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
        pointerRafRef.current = requestAnimationFrame(step);
      } else {
        pointerCurrentRef.current.x = pointerTargetRef.current.x;
        pointerCurrentRef.current.y = pointerTargetRef.current.y;
        if (!isTransitioningRef.current && !isScrubMode) {
          applyRestPointerParallax(activeIndexRef.current);
        }
        pointerRafRef.current = null;
      }
    };

    pointerRafRef.current = requestAnimationFrame(step);
  }, [applyRestPointerParallax, isScrubMode]);

  const handleStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return;
      }
      pointerTargetRef.current = {
        x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
      };
      schedulePointerParallax();
    },
    [schedulePointerParallax]
  );

  const handleStagePointerLeave = useCallback(() => {
    pointerTargetRef.current = { x: 0, y: 0 };
    schedulePointerParallax();
  }, [schedulePointerParallax]);

  const navigateProjectIndex = useCallback(
    (targetRaw: number, dir?: 1 | -1) => {
      if (isScrubMode && onRequestProjectScroll) {
        if (targetRaw >= slides.length && onRequestContinueNext) {
          onRequestContinueNext();
          return;
        }
        if (targetRaw < 0 && onBackHome) {
          onBackHome();
          return;
        }
        const clamped = Math.max(0, Math.min(slides.length - 1, targetRaw));
        onRequestProjectScroll(clamped);
        return;
      }
      changeSlide(targetRaw, dir, true);
    },
    [changeSlide, isScrubMode, onBackHome, onRequestContinueNext, onRequestProjectScroll, slides.length]
  );

  // Cancel active animation frames on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (pointerRafRef.current !== null) {
        cancelAnimationFrame(pointerRafRef.current);
      }
    };
  }, []);

  // Keyboard navigation when showcase is active chapter and no modal is open
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isActiveChapter || !isSectionInViewRef.current || document.querySelector('[role="dialog"]')) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigateProjectIndex(activeIndexRef.current + 1, 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigateProjectIndex(activeIndexRef.current - 1, -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActiveChapter, navigateProjectIndex]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        navigateProjectIndex(activeIndexRef.current + 1, 1);
      } else {
        navigateProjectIndex(activeIndexRef.current - 1, -1);
      }
    }
  };

  // Horizontal trackpad/wheel switches slides without blocking continuous vertical page scroll
  const handleWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (document.querySelector('[role="dialog"]')) {
      return;
    }
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
      return;
    }
    const now = Date.now();
    if (now - lastWheelRef.current < 850 || isTransitioningRef.current) {
      return;
    }
    if (Math.abs(event.deltaX) >= 24) {
      lastWheelRef.current = now;
      const step = event.deltaX > 0 ? 1 : -1;
      navigateProjectIndex(activeIndexRef.current + step, step);
    }
  };

  const currentSlide = slides[displayedTabIndex] || slides[0];
  const isLastProject = displayedTabIndex >= slides.length - 1;
  const nextIndex = wrapSlideIndex(displayedTabIndex + 1, slides.length);
  const nextSlide = slides[nextIndex] || slides[0];
  const primaryProjectLink = currentSlide.project.links[0];

  return (
    <div
      ref={stageRef}
      data-testid="projects-blendy-slider"
      data-active-project={currentSlide.project.id}
      aria-label="Selected Work interactive project slider"
      className={`blendy-stage blendy-stage-fullpage scroll-mt-0 ${
        embedded ? 'blendy-stage-embedded' : ''
      } ${isScrubMode ? 'is-scroll-scrub' : ''}`}
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(30, 41, 59, 0.45) 0%, rgba(15, 23, 42, 0.82) 64%, rgba(11, 15, 25, 0.98) 100%), linear-gradient(125deg, #0B0F19 0%, #0F172A 44%, #111827 100%)',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    >
      {/* Stacked Project Slides — continuous 5-layer depth parallax over unified spotlight */}
      {slides.map(({ project, theme, media }, index) => {
        const isOutgoing = transitionState?.fromIndex === index;
        const isIncoming = transitionState?.toIndex === index;
        const isActiveRest = !transitionState && activeIndex === index;
        const isVisible = isScrubMode ? index === activeIndex : isOutgoing || isIncoming || isActiveRest;
        const zIndex = isScrubMode
          ? index === activeIndex
            ? 2
            : 0
          : isIncoming
          ? 2
          : isOutgoing
          ? 1
          : isActiveRest
          ? 2
          : 0;

        const wordGeom = wordGeometries[project.id] || {
          fontSizeDesignPx: 410,
          letterSpacingEm: -0.02,
          topDesignPx: 190,
        };

        return (
          <section
            key={project.id}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            aria-hidden={!isVisible}
            style={
              isScrubMode
                ? { background: 'transparent' }
                : {
                    background: 'transparent',
                    zIndex,
                    visibility: isVisible ? 'visible' : 'hidden',
                    pointerEvents: isVisible ? 'auto' : 'none',
                  }
            }
            className="blendy-slide"
          >
            {/* Full-bleed project artwork harmonized cleanly into the orange-crimson spotlight + parallax layer */}
            <div
              ref={(el) => {
                layerRefs.current[index] = { ...layerRefs.current[index], bg: el };
              }}
              className="blendy-layer pointer-events-none"
              style={{
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%)',
                maskImage:
                  'linear-gradient(90deg, transparent 0%, black 16%, black 84%, transparent 100%)',
              }}
            >
              <img
                src={media.src}
                alt=""
                aria-hidden="true"
                className="blendy-bg-artwork absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
              />
              {/* Subtle project geometric animation over the background artwork */}
              <ProjectBackgroundAnimation theme={theme.bgTheme} />
            </div>

            {/* 1440 x 900 proportional frame */}
            <div className="blendy-frame">
              {/* Layer 1: Giant project word with kinetic settle */}
              <div
                ref={(el) => {
                  layerRefs.current[index] = { ...layerRefs.current[index], word: el };
                }}
                className="blendy-layer"
              >
                <div
                  className="blendy-word"
                  style={{
                    fontSize: `calc(${wordGeom.fontSizeDesignPx} * var(--bu))`,
                    letterSpacing: `${wordGeom.letterSpacingEm}em`,
                    top: `calc(${wordGeom.topDesignPx} * var(--bu))`,
                  }}
                >
                  {theme.giantWord}
                </div>
              </div>

              {/* Layer 2: Floor soft elliptical shadows */}
              <div
                ref={(el) => {
                  layerRefs.current[index] = { ...layerRefs.current[index], shadow: el };
                }}
                className="blendy-layer"
              >
                {FLOOR_SHADOWS.map((sh) => (
                  <div
                    key={sh.id}
                    className="blendy-floor-shadow"
                    style={{
                      left: `calc(${sh.cx} * var(--bu))`,
                      top: `calc(${sh.cy} * var(--bu))`,
                      width: `calc(${sh.w} * var(--bu))`,
                      height: `calc(${sh.h} * var(--bu))`,
                    }}
                  />
                ))}
              </div>

              {/* Layer 3: Centered hero showcase card with cascading text reveal */}
              <div
                ref={(el) => {
                  layerRefs.current[index] = { ...layerRefs.current[index], bottle: el };
                }}
                className="blendy-layer"
              >
                <button
                  type="button"
                  onClick={() => {
                    lastInteractionRef.current = Date.now();
                    onSelectProject(project);
                  }}
                  aria-label={`Inspect ${project.title} details`}
                  className="blendy-bottle-card text-left flex flex-col"
                  style={{
                    left: `calc(${theme.bottleBox.x} * var(--bu))`,
                    top: `calc(${theme.bottleBox.y} * var(--bu))`,
                    width: `calc(${theme.bottleBox.w} * var(--bu))`,
                    height: `calc(${theme.bottleBox.h} * var(--bu))`,
                  }}
                >
                  <div className="relative flex-1 w-full overflow-hidden">
                    <img
                      src={media.src}
                      alt={media.alt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/95 via-[#0F172A]/40 to-transparent" />
                    <div
                      className="absolute inset-x-0 bottom-0"
                      style={{ padding: 'max(14px, calc(24 * var(--bu)))' }}
                    >
                      <div
                        className="uppercase tracking-[0.16em] text-white/75"
                        style={{
                          fontSize: 'max(9.5px, calc(11 * var(--bu)))',
                        }}
                      >
                        {project.category} · {project.period}
                      </div>
                      <h3
                        className="font-bold text-white leading-tight mt-1"
                        style={{
                          fontSize: 'max(20px, calc(28 * var(--bu)))',
                        }}
                      >
                        {project.title}
                      </h3>
                      <p
                        className="text-white/85 leading-snug mt-1"
                        style={{
                          fontSize: 'max(11.5px, calc(14 * var(--bu)))',
                        }}
                      >
                        {project.subtitle}
                      </p>
                      <div
                        className="inline-block rounded-full border border-white/25 bg-white/10 text-white/95 mt-2.5 whitespace-nowrap"
                        style={{
                          padding: 'max(4px, calc(5 * var(--bu))) max(10px, calc(12 * var(--bu)))',
                          fontSize: 'max(9.5px, calc(11.5 * var(--bu)))',
                        }}
                      >
                        {project.metric}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Layer 4: Five sharp mid-size orbital stack badges */}
              <div
                ref={(el) => {
                  layerRefs.current[index] = { ...layerRefs.current[index], fruit: el };
                }}
                className="blendy-layer"
              >
                {theme.floaters
                  .filter((item) => item.layer === 'fruit')
                  .map((floater) => (
                    <FloaterArtifact
                      key={floater.id}
                      floater={floater}
                    />
                  ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Pinned HUD Overlay (--bn units, single navbar only) */}
      <div
        className="blendy-ui"
        style={{ opacity: uiRevealed ? 1 : 0 }}
      >
        <header className="blendy-header">
          <a
            ref={logoUiRef}
            href="/"
            onClick={(e) => {
              if (onBackHome) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="blendy-brand inline-flex items-center gap-2"
            aria-label={onBackHome ? 'Back to Home' : 'Selected Work'}
          >
            {!embedded && onBackHome && (
              <span aria-hidden="true" className="text-[0.55em] font-normal opacity-80">
                ←
              </span>
            )}
            <span>Selected Work</span>
          </a>

          <div ref={accountUiRef} className="blendy-account">
            {primaryProjectLink && (
              <a
                href={primaryProjectLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-75 transition-opacity"
              >
                GitHub
              </a>
            )}
            <span aria-hidden="true" className="opacity-90">
              |
            </span>
            <button
              type="button"
              onClick={() => {
                lastInteractionRef.current = Date.now();
                onSelectProject(currentSlide.project);
              }}
              className="cursor-pointer bg-transparent border-0 hover:opacity-75 transition-opacity"
            >
              Specs
            </button>
          </div>
        </header>

        {/* Left-side project navigation sidebar (active item only, inactive hidden) */}
        <div className="blendy-left-sidebar" aria-label="Project navigation sidebar">
          <div className="flex flex-col gap-1.5">
            {slides.map(({ project, theme }, idx) => {
              const isCurrent = displayedTabIndex === idx;
              if (!isCurrent) return null;
              return (
                <div
                  key={project.id}
                  className="flex flex-col gap-2 p-3 sm:p-4 rounded-xl bg-black/50 backdrop-blur-md border border-white/20 shadow-xl max-w-[260px]"
                >
                  <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/60 font-semibold">
                    Project {String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateProjectIndex(idx)}
                    className="text-left font-bold text-white text-[15px] sm:text-[18px] tracking-tight hover:opacity-85 transition-opacity truncate"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {theme.tabLabel}
                  </button>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigateProjectIndex(idx - 1, -1)}
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/25 text-white text-[11.5px] transition-colors cursor-pointer"
                      aria-label="Previous project"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateProjectIndex(idx + 1, 1)}
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/25 text-white text-[11.5px] transition-colors cursor-pointer"
                      aria-label="Next project"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom-left animated project stepper (replaces prev arrow) */}
        <div ref={stepperUiRef} className="blendy-stepper-dock" aria-label="Project progress controls">
          <span key={`idx-${displayedTabIndex}`} className="blendy-step-counter blendy-caption-swap">
            {String(displayedTabIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
          <div className="blendy-step-bars">
            {slides.map(({ project, theme }, idx) => {
              const isCurrent = displayedTabIndex === idx;
              return (
                <button
                  key={project.id}
                  type="button"
                  aria-label={`Jump to ${theme.tabLabel}`}
                  aria-pressed={isCurrent}
                  onClick={() => navigateProjectIndex(idx)}
                  className={`blendy-step-pip ${isCurrent ? 'is-active' : ''}`}
                >
                  {isCurrent && (
                    <span
                      key={isScrubMode ? 'scrub-pip' : `fill-${displayedTabIndex}-${transitionCount}`}
                      className="blendy-step-pip-fill"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Centered CTA */}
        <button
          ref={shopUiRef}
          type="button"
          onClick={() => {
            lastInteractionRef.current = Date.now();
            onSelectProject(currentSlide.project);
          }}
          className="blendy-shop-cta bg-transparent border-0"
        >
          VIEW PROJECT
        </button>

        {/* Bottom-right interactive animated Up Next switcher (replaces next arrow) */}
        <button
          ref={nextPillUiRef}
          type="button"
          aria-label={
            isScrubMode && isLastProject
              ? 'Continue scrolling to Experience section'
              : `Transition to next project: ${nextSlide.theme.tabLabel}`
          }
          onClick={() => navigateProjectIndex(activeIndexRef.current + 1, 1)}
          className="blendy-next-pill"
        >
          <span className="blendy-next-orb" aria-hidden="true" />
          <span
            key={isScrubMode && isLastProject ? 'next-exp' : `next-${nextSlide.project.id}`}
            className="blendy-caption-swap"
          >
            {isScrubMode && isLastProject ? 'Continue · Experience' : `Next · ${nextSlide.theme.tabLabel}`}
          </span>
        </button>

        {/* Smooth edge hairline progress track */}
        <div className="blendy-cycle-rail" aria-hidden="true">
          <div
            ref={cycleRailFillRef}
            key={isScrubMode ? 'scrub-rail' : `rail-${displayedTabIndex}-${transitionCount}`}
            className="blendy-cycle-rail-fill"
          />
        </div>
      </div>
    </div>
  );
}
