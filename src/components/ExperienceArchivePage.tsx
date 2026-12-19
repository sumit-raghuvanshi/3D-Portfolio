import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import career3dStudioImg from '../assets/images/career_3d_studio_1797520735516.jpg';
import careerAiRagImg from '../assets/images/career_ai_rag_1797520735057.jpg';
import careerBackendCodeImg from '../assets/images/career_backend_code_1797520734427.jpg';
import careerDataPipelineImg from '../assets/images/career_data_pipeline_1797520733663.jpg';
import careerNetworkSecurityImg from '../assets/images/career_network_security_1797520735834.jpg';
import careerNocCloudImg from '../assets/images/career_noc_cloud_1797520733695.jpg';
import {
  buildScreenXTable,
  computeArcLengthU,
  computeDepthScale,
  computeRelativeIndex,
  DEFAULT_EXPERIENCE_CHAPTER_INDEX,
  EXPERIENCE_ARCHIVE_CHAPTERS,
  getTimelineFraction,
  lookupScreenX,
  smoothstep01,
  TIMELINE_MAX_YEAR,
  TIMELINE_MIN_YEAR,
  type CareerArtKey,
  type ExperienceArchiveChapter,
} from '../data/experienceArchiveData';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

const CAREER_ART_IMAGES: Record<CareerArtKey, string> = {
  noc_cloud: careerNocCloudImg,
  ai_rag: careerAiRagImg,
  data_pipeline: careerDataPipelineImg,
  backend_code: careerBackendCodeImg,
  studio_3d: career3dStudioImg,
  network_sec: careerNetworkSecurityImg,
};

interface ExperienceArchivePageProps {
  onBackHome?: () => void;
  embedded?: boolean;
  isActiveChapter?: boolean;
  scrollProgressRef?: MutableRefObject<number>;
  onRequestChapterScroll?: (chapterIndex: number) => void;
  onRequestContinueNext?: () => void;
  onRequestPrevSection?: () => void;
}

const CHAPTER_COUNT = EXPERIENCE_ARCHIVE_CHAPTERS.length; // 12
const VIRTUAL_COUNT = CHAPTER_COUNT * 3; // 36 virtual tapes
const INITIAL_SHELF_INDEX = DEFAULT_EXPERIENCE_CHAPTER_INDEX + CHAPTER_COUNT; // 22 (center copy)

const INK_BLOT_CIRCLES = [
  { cx: 150, cy: 330, delay: 0 },
  { cx: 340, cy: 600, delay: 120 },
  { cx: 250, cy: 120, delay: 220 },
  { cx: 90, cy: 760, delay: 300 },
  { cx: 400, cy: 250, delay: 360 },
  { cx: 260, cy: 860, delay: 420 },
  { cx: 230, cy: 470, delay: 180 },
] as const;

const TIMELINE_TICKS = (() => {
  const totalMonths = (TIMELINE_MAX_YEAR - TIMELINE_MIN_YEAR) * 4;
  return Array.from({ length: totalMonths + 1 }).map((_, idx) => {
    const yearVal = TIMELINE_MIN_YEAR + idx * 0.25;
    const isMajor = idx % 4 === 0 && yearVal <= 2026.01;
    const frac = getTimelineFraction(yearVal);
    return {
      key: idx,
      year: Math.round(yearVal),
      isMajor,
      leftPct: frac * 100,
    };
  });
})();

export function ExperienceArchivePage({
  onBackHome,
  embedded = true,
  isActiveChapter = true,
  scrollProgressRef,
  onRequestChapterScroll,
  onRequestContinueNext,
  onRequestPrevSection,
}: ExperienceArchivePageProps) {
  const isScrubMode = Boolean(scrollProgressRef);
  const startVolumeIndex = isScrubMode ? 0 : DEFAULT_EXPERIENCE_CHAPTER_INDEX;
  const startShelfIndex = CHAPTER_COUNT + startVolumeIndex;

  const rootRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLElement>(null);
  const playRingRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineDotRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const isActiveChapterRef = useRef(isActiveChapter);
  isActiveChapterRef.current = isActiveChapter;
  const onRequestChapterScrollRef = useRef(onRequestChapterScroll);
  onRequestChapterScrollRef.current = onRequestChapterScroll;
  const onRequestContinueNextRef = useRef(onRequestContinueNext);
  onRequestContinueNextRef.current = onRequestContinueNext;
  const onRequestPrevSectionRef = useRef(onRequestPrevSection);
  onRequestPrevSectionRef.current = onRequestPrevSection;

  // Caption animation masks
  const titleMaskRef = useRef<HTMLDivElement>(null);
  const subMaskRef = useRef<HTMLDivElement>(null);
  const yearMaskRef = useRef<HTMLDivElement>(null);

  // Detail sheet refs
  const detailRef = useRef<HTMLDivElement>(null);
  const detailLineRefs = useRef<(HTMLElement | null)[]>([]);
  const detailCircleRefs = useRef<(SVGCircleElement | null)[]>([]);

  // 36 virtual tape DOM element refs for zero-overhead RAF transforms
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spineShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tapeVisibleRef = useRef<boolean[]>(Array(VIRTUAL_COUNT).fill(true));
  const tapeZIndexRef = useRef<number[]>(Array(VIRTUAL_COUNT).fill(0));
  const hoverLiftsRef = useRef<Float32Array>(new Float32Array(VIRTUAL_COUNT));

  // Mutable animation simulation state (drives single 60 FPS requestAnimationFrame loop)
  const simRef = useRef({
    s: startShelfIndex,
    T: startShelfIndex,
    activeChapterIdx: startVolumeIndex,
    isDragging: false,
    dragStartX: 0,
    dragStartT: startShelfIndex,
    dragMoved: false,
    hoveredTape: -1,
    mx: 0,
    my: 0,
    cx: 0,
    cy: 0,
    pointerInsideRoot: false,
    cursorShown: false,
    cursorMode: '' as '' | 'open' | 'spine' | 'btn',
    tiltX: 0,
    tiltY: 0,
    dotYear: EXPERIENCE_ARCHIVE_CHAPTERS[startVolumeIndex].yearValue,
    dotLeftPct: -1,
    detailOpen: false,
    // Measured responsive stage constants updated on resize
    W: 1440,
    H: 420,
    cyPx: 369,
    ws: 71,
    d: 221,
    gap: 14.7,
    U: 546,
    xsTable: buildScreenXTable(546),
  });

  const wheelTimerRef = useRef<number | null>(null);
  const [detailChapter, setDetailChapter] = useState<ExperienceArchiveChapter>(
    EXPERIENCE_ARCHIVE_CHAPTERS[startVolumeIndex]
  );
  const [isDetailVisible, setIsDetailVisible] = useState(false);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    []
  );

  // Swap caption lines cleanly via vertical clip mask slide (prevents overlap during fast scroll scrubbing)
  const swapCaption = useCallback(
    (nextChapter: ExperienceArchiveChapter, dir: number) => {
      const slots: Array<{
        container: HTMLDivElement | null;
        text: string;
        className: string;
      }> = [
        {
          container: titleMaskRef.current,
          text: nextChapter.title,
          className: 'vhs-cap-line vhs-cap-title',
        },
        {
          container: subMaskRef.current,
          text: `${nextChapter.romaji} / ${nextChapter.kanji}`,
          className: 'vhs-cap-line vhs-cap-sub lbl',
        },
        {
          container: yearMaskRef.current,
          text: `${nextChapter.durationLabel} — ${nextChapter.category}`,
          className: 'vhs-cap-line vhs-cap-year',
        },
      ];

      const sign = dir >= 0 ? 1 : -1;
      const ease = 'cubic-bezier(.22,.8,.24,1)';

      slots.forEach(({ container, text, className }) => {
        if (!container) return;
        const oldEls = Array.from(container.children) as HTMLElement[];

        // Drop any stale intermediate spans immediately so fast scroll never piles up captions
        oldEls.slice(0, -1).forEach((stale) => {
          stale.getAnimations?.().forEach((a) => a.cancel());
          stale.remove();
        });

        const latestOld = oldEls[oldEls.length - 1];
        const nextEl = document.createElement('span');
        nextEl.className = className;
        nextEl.textContent = text;
        container.appendChild(nextEl);

        if (reducedMotion || typeof nextEl.animate !== 'function') {
          latestOld?.remove();
          return;
        }

        nextEl.animate(
          [
            { opacity: 0.2, transform: `translateY(${sign * 95}%)` },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 260, easing: ease, fill: 'both' }
        );

        if (latestOld) {
          latestOld.getAnimations?.().forEach((a) => a.cancel());
          const outAnim = latestOld.animate(
            [
              { opacity: 1, transform: 'translateY(0)' },
              { opacity: 0, transform: `translateY(${-sign * 95}%)` },
            ],
            { duration: 240, easing: ease, fill: 'both' }
          );
          outAnim.finished
            .then(() => latestOld.remove())
            .catch(() => latestOld.remove());
        }
      });
    },
    [reducedMotion]
  );

  const getActiveCoverFace = useCallback(() => {
    const sim = simRef.current;
    let bestEl: HTMLDivElement | null = null;
    let bestAbs = Infinity;

    for (let v = 0; v < VIRTUAL_COUNT; v += 1) {
      const absR = Math.abs(computeRelativeIndex(v, sim.s, VIRTUAL_COUNT));
      if (absR < bestAbs) {
        bestAbs = absR;
        bestEl = tapeRefs.current[v];
      }
    }

    return bestEl?.querySelector('.vhs-cv') as HTMLElement | null;
  }, []);

  // Measure cover face rect for clip-path open/close sheet origin
  const getActiveCoverRect = useCallback(() => {
    const sim = simRef.current;
    const coverFace = getActiveCoverFace();
    const rect = coverFace?.getBoundingClientRect();
    if (rect && rect.width > 12 && rect.height > 12) {
      return rect;
    }

    const fallbackW = sim.d;
    const fallbackH = sim.H;
    const left = sim.W / 2 - fallbackW / 2;
    const top = sim.cyPx - fallbackH / 2;
    return new DOMRect(left, top, fallbackW, fallbackH);
  }, [getActiveCoverFace]);

  const openDetailSheet = useCallback(() => {
    const sim = simRef.current;
    if (sim.detailOpen) return;

    sim.T = Math.round(sim.T);
    sim.s = sim.T;
    const chapterIdx = ((Math.round(sim.s) % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
    const chapter = EXPERIENCE_ARCHIVE_CHAPTERS[chapterIdx];

    sim.detailOpen = true;
    setDetailChapter(chapter);
    setIsDetailVisible(true);

    requestAnimationFrame(() => {
      const detailEl = detailRef.current;
      if (!detailEl) return;

      const coverFace = getActiveCoverFace();
      const coverAnimationDelay = 850;
      const previousTransformOrigin = coverFace?.style.transformOrigin ?? '';

      if (coverFace && typeof coverFace.animate === 'function') {
        coverFace.getAnimations().forEach((animation) => animation.cancel());
        coverFace.style.transformOrigin = 'left center';
        const coverAnimation = coverFace.animate(
          [
            {
              transform:
                'rotateY(90deg) translateZ(calc(var(--vhs-ws) / 2)) scale(0.96)',
              opacity: 0.82,
            },
            {
              transform:
                'rotateY(42deg) translateZ(calc(var(--vhs-ws) / 2)) scale(1.01)',
              opacity: 1,
              offset: 0.38,
            },
            {
              transform:
                'rotateY(0deg) translateZ(calc(var(--vhs-ws) / 2)) scale(1.04)',
              opacity: 1,
              offset: 0.78,
            },
            {
              transform:
                'rotateY(0deg) translateZ(calc(var(--vhs-ws) / 2)) scale(1)',
              opacity: 1,
            },
          ],
          {
            duration: 850,
            easing: 'cubic-bezier(.22,.8,.24,1)',
          }
        );
        coverAnimation.finished
          .then(() => {
            coverAnimation.cancel();
            coverFace.style.transformOrigin = previousTransformOrigin;
            detailEl.style.zIndex = '85';
          })
          .catch(() => {
            coverAnimation.cancel();
            coverFace.style.transformOrigin = previousTransformOrigin;
            detailEl.style.zIndex = '85';
          });
      } else {
        detailEl.style.zIndex = '85';
      }

      detailEl.style.zIndex = coverFace ? '9' : '85';
      const coverRect = getActiveCoverRect();
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const topInset = Math.max(0, coverRect.top);
      const rightInset = Math.max(0, vw - coverRect.right);
      const bottomInset = Math.max(0, vh - coverRect.bottom);
      const leftInset = Math.max(0, coverRect.left);

      const dur = reducedMotion ? 1 : 1050;
      detailEl.getAnimations().forEach((a) => a.cancel());
      detailEl.animate(
        [
          { clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px round 3px)` },
          { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
        ],
        {
          duration: dur,
          delay: coverAnimationDelay,
          easing: 'cubic-bezier(.76,0,.18,1)',
          fill: 'both',
        }
      );

      detailLineRefs.current.forEach((lineEl, idx) => {
        if (!lineEl) return;
        lineEl.getAnimations().forEach((a) => a.cancel());
        lineEl.animate(
          [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          {
            duration: reducedMotion ? 1 : 900,
            delay: reducedMotion ? 0 : coverAnimationDelay + 620 + idx * 75,
            easing: 'cubic-bezier(.2,.8,.2,1)',
            fill: 'both',
          }
        );
      });

      INK_BLOT_CIRCLES.forEach((circleSpec, idx) => {
        const circleEl = detailCircleRefs.current[idx];
        if (!circleEl) return;
        circleEl.getAnimations().forEach((a) => a.cancel());
        circleEl.setAttribute('r', '720');
        if (reducedMotion) {
          circleEl.style.transform = 'scale(1)';
        } else {
          circleEl.style.transformOrigin = `${circleSpec.cx}px ${circleSpec.cy}px`;
          const anim = circleEl.animate(
            [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
            {
              duration: 1150,
              delay: coverAnimationDelay + 420 + circleSpec.delay,
              easing: 'cubic-bezier(.22,.9,.32,1)',
              fill: 'both',
            }
          );
          anim.finished
            .then(() => {
              circleEl.style.transform = 'scale(1)';
            })
            .catch(() => {});
        }
      });
    });
  }, [getActiveCoverFace, getActiveCoverRect, reducedMotion]);

  const closeDetailSheet = useCallback(() => {
    const sim = simRef.current;
    const detailEl = detailRef.current;
    if (!sim.detailOpen || !detailEl) return;

    const coverRect = getActiveCoverRect();
    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const topInset = Math.max(0, coverRect.top);
    const rightInset = Math.max(0, vw - coverRect.right);
    const bottomInset = Math.max(0, vh - coverRect.bottom);
    const leftInset = Math.max(0, coverRect.left);

    detailEl.getAnimations().forEach((a) => a.cancel());
    const closeAnim = detailEl.animate(
      [
        { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
        { clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px round 3px)` },
      ],
      {
        duration: reducedMotion ? 1 : 850,
        easing: 'cubic-bezier(.76,0,.18,1)',
        fill: 'both',
      }
    );

    closeAnim.finished
      .then(() => {
        sim.detailOpen = false;
        setIsDetailVisible(false);
        detailEl.getAnimations().forEach((a) => a.cancel());
      })
      .catch(() => {
        sim.detailOpen = false;
        setIsDetailVisible(false);
      });
  }, [getActiveCoverRect, reducedMotion]);

  const stepChapter = useCallback(
    (delta: number) => {
      const sim = simRef.current;
      if (sim.detailOpen) return;
      if (scrollProgressRef && onRequestChapterScrollRef.current) {
        const curVol = Math.max(
          0,
          Math.min(CHAPTER_COUNT - 1, Math.round(sim.T) - CHAPTER_COUNT)
        );
        const nextVol = curVol + delta;
        if (nextVol < 0 && onRequestPrevSectionRef.current) {
          onRequestPrevSectionRef.current();
          return;
        }
        if (nextVol >= CHAPTER_COUNT && onRequestContinueNextRef.current) {
          onRequestContinueNextRef.current();
          return;
        }
        onRequestChapterScrollRef.current(Math.max(0, Math.min(CHAPTER_COUNT - 1, nextVol)));
        return;
      }
      sim.T = Math.round(sim.T + delta);
    },
    [scrollProgressRef]
  );

  // Preload all 6 career book cover illustrations once on mount
  useEffect(() => {
    Object.values(CAREER_ART_IMAGES).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Measure layout dimensions on mount & resize + execute single 60 FPS requestAnimationFrame loop
  useEffect(() => {
    const measureStage = () => {
      const sim = simRef.current;
      const vw = rootRef.current?.clientWidth || window.innerWidth || 1440;
      const vh = rootRef.current?.clientHeight || window.innerHeight || 900;
      const probeH = probeRef.current?.getBoundingClientRect().height || Math.min(vh * 0.45, vw * 0.32);
      const isPhone = vw <= 767;

      sim.W = vw;
      sim.H = probeH;
      sim.cyPx = vh * (isPhone ? 0.45 : 0.44);
      sim.ws = probeH * (142 / 840);
      sim.d = probeH * (474 / 900);
      sim.gap = probeH * 0.035;
      sim.U = probeH * (isPhone ? 1.05 : 1.3);
      sim.xsTable = buildScreenXTable(sim.U);

      if (rootRef.current) {
        rootRef.current.style.setProperty('--vhs-ws', `${sim.ws.toFixed(2)}px`);
        rootRef.current.style.setProperty('--vhs-d', `${sim.d.toFixed(2)}px`);
      }
    };

    measureStage();
    window.addEventListener('resize', measureStage);

    const finePointer = Boolean(window.matchMedia?.('(pointer: fine)').matches);
    const P = 1400;
    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const sim = simRef.current;

      // 0. Sync shelf target continuously to page scroll runway when embedded in scrub journey
      if (scrollProgressRef && !sim.detailOpen && !sim.isDragging) {
        const p = Math.min(1, Math.max(0, scrollProgressRef.current));
        sim.T = CHAPTER_COUNT + p * (CHAPTER_COUNT - 1);
      }

      // 1. Shelf position spring
      if (reducedMotion) {
        sim.s = sim.T;
      } else {
        const kSpring = sim.isDragging ? 18 : scrollProgressRef ? 9.5 : 5.2;
        sim.s += (sim.T - sim.s) * (1 - Math.exp(-kSpring * dt));
      }

      if (!scrollProgressRef && Math.abs(sim.s) > VIRTUAL_COUNT * 4) {
        const loopShift = Math.round(sim.s / VIRTUAL_COUNT) * VIRTUAL_COUNT;
        sim.s -= loopShift;
        sim.T -= loopShift;
      }

      // 2. Detect active chapter switch and slide caption masks
      const rounded = Math.round(sim.s);
      const nextChapterIdx = ((rounded % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
      if (nextChapterIdx !== sim.activeChapterIdx) {
        const dir = sim.T - sim.s >= 0 ? 1 : -1;
        sim.activeChapterIdx = nextChapterIdx;
        swapCaption(EXPERIENCE_ARCHIVE_CHAPTERS[nextChapterIdx], dir);
      }

      // 3. Interpolate timeline dot smoothly across 2021..2026 chapters
      const fIdx = Math.floor(sim.s);
      const frac = sim.s - fIdx;
      const c0 = EXPERIENCE_ARCHIVE_CHAPTERS[((fIdx % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT];
      const c1 =
        EXPERIENCE_ARCHIVE_CHAPTERS[(((fIdx + 1) % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT];

      let targetYear: number;
      if (Math.abs(c1.yearValue - c0.yearValue) > 3.5) {
        targetYear = frac < 0.5 ? c0.yearValue : c1.yearValue;
      } else {
        targetYear = c0.yearValue + (c1.yearValue - c0.yearValue) * frac;
      }

      if (reducedMotion || Math.abs(targetYear - sim.dotYear) > 3.2) {
        sim.dotYear = targetYear;
      } else {
        sim.dotYear += (targetYear - sim.dotYear) * (1 - Math.exp(-14 * dt));
      }

      const nextDotPct = getTimelineFraction(sim.dotYear) * 100;
      if (timelineDotRef.current && Math.abs(nextDotPct - sim.dotLeftPct) > 0.02) {
        sim.dotLeftPct = nextDotPct;
        timelineDotRef.current.style.left = `${nextDotPct.toFixed(3)}%`;
      }

      // 4. Active cover 3D pointer tilt (local to container bounds)
      const rootRect = rootRef.current?.getBoundingClientRect();
      const localMx = rootRect ? sim.mx - rootRect.left : sim.mx;
      const localMy = rootRect ? sim.my - rootRect.top : sim.my;
      const settled = Math.abs(sim.T - sim.s) < 0.3 && !sim.detailOpen;
      const onCover =
        finePointer &&
        sim.pointerInsideRoot &&
        sim.cursorShown &&
        settled &&
        Math.abs(localMx - sim.W / 2) <= sim.d * 0.55 &&
        Math.abs(localMy - sim.cyPx) <= sim.H * 0.55;

      const targetTiltY = onCover
        ? ((localMx - sim.W / 2) / (sim.d * 0.55)) * 8
        : finePointer && sim.pointerInsideRoot && sim.cursorShown
        ? ((localMx - sim.W / 2) / Math.max(1, sim.W)) * 4
        : 0;
      const targetTiltX = onCover ? -((localMy - sim.cyPx) / Math.max(1, sim.H * 0.5)) * 5 : 0;

      const tiltEase = reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
      sim.tiltX += (targetTiltX - sim.tiltX) * tiltEase;
      sim.tiltY += (targetTiltY - sim.tiltY) * tiltEase;

      // 5. Update 36 curved VHS tapes on GPU compositor properties
      for (let v = 0; v < VIRTUAL_COUNT; v += 1) {
        const tapeEl = tapeRefs.current[v];
        if (!tapeEl) continue;

        const r = computeRelativeIndex(v, sim.s, VIRTUAL_COUNT);
        const u = computeArcLengthU(r, sim.ws, sim.d, sim.gap);
        const absU = Math.abs(u);

        if (absU > sim.U * 1.95) {
          if (tapeVisibleRef.current[v]) {
            tapeEl.style.display = 'none';
            tapeVisibleRef.current[v] = false;
          }
          continue;
        }

        if (!tapeVisibleRef.current[v]) {
          tapeEl.style.display = '';
          tapeVisibleRef.current[v] = true;
        }

        const absR = Math.abs(r);
        const o = smoothstep01(Math.max(0, 1 - absR));
        const sc = computeDepthScale(absU, sim.U);
        const k = 1 / sc;

        const targetLift = sim.hoveredTape === v && absR > 0.5 && !sim.detailOpen ? 1 : 0;
        const liftEase = reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
        hoverLiftsRef.current[v] += (targetLift - hoverLiftsRef.current[v]) * liftEase;
        const lift = hoverLiftsRef.current[v];

        const z = P * (1 - k) + o * sim.H * 0.1;
        const x = lookupScreenX(u, sim.xsTable) * k;
        const y = (sim.H * 0.5 * (1 - sc) * 0.42 + o * sim.H * 0.012 - lift * sim.H * 0.05) * k;

        const rotY =
          Math.sign(u) * Math.min(1, absU / sim.U) * 26 * (1 - o) -
          90 * o +
          sim.tiltY * o;
        const rotX = sim.tiltX * o;

        tapeEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(
          2
        )}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

        const nextZ = Math.round(3000 + z);
        if (tapeZIndexRef.current[v] !== nextZ) {
          tapeZIndexRef.current[v] = nextZ;
          tapeEl.style.zIndex = String(nextZ);
        }

        const spShade = Math.min(0.6, o * 0.55 + (1 - sc) * 0.32);
        const cvShade = (1 - o) * 0.82;
        if (spineShadeRefs.current[v]) {
          spineShadeRefs.current[v]!.style.opacity = spShade.toFixed(3);
        }
        if (coverShadeRefs.current[v]) {
          coverShadeRefs.current[v]!.style.opacity = cvShade.toFixed(3);
        }
      }

      // 6. Play / inspect ring position & scale
      if (playRingRef.current) {
        const ringScale = sim.detailOpen ? 0 : smoothstep01(Math.max(0, 1 - Math.abs(sim.T - sim.s) * 3));
        playRingRef.current.style.left = `${(sim.W / 2 - sim.d / 2 - 6).toFixed(1)}px`;
        playRingRef.current.style.top = `${(sim.cyPx + 0.36 * sim.H).toFixed(1)}px`;
        playRingRef.current.style.transform = `scale(${ringScale.toFixed(3)})`;
        playRingRef.current.style.pointerEvents = ringScale > 0.25 ? 'auto' : 'none';
      }

      // 7. Custom smoothing cursor (only visible while hovering inside Experience container)
      if (finePointer && cursorRef.current) {
        const shouldShowCursor = sim.pointerInsideRoot && sim.cursorShown && isActiveChapterRef.current;
        cursorRef.current.style.opacity = shouldShowCursor ? '1' : '0';

        if (shouldShowCursor) {
          const curEase = reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
          sim.cx += (sim.mx - sim.cx) * curEase;
          sim.cy += (sim.my - sim.cy) * curEase;
          cursorRef.current.style.transform = `translate3d(${sim.cx.toFixed(1)}px, ${sim.cy.toFixed(
            1
          )}px, 0) translate(-50%, -50%)`;

          let nextMode: '' | 'open' | 'spine' | 'btn' = '';
          if (onCover) {
            nextMode = 'open';
          } else {
            const elUnder = document.elementFromPoint(sim.mx, sim.my) as HTMLElement | null;
            if (elUnder?.closest('button, a, .vhs-tl')) {
              nextMode = 'btn';
            } else if (sim.hoveredTape >= 0 && !sim.detailOpen) {
              nextMode = 'spine';
            }
          }
          if (nextMode !== sim.cursorMode) {
            sim.cursorMode = nextMode;
            cursorRef.current.classList.toggle('is-open', nextMode === 'open');
            cursorRef.current.classList.toggle('is-spine', nextMode === 'spine');
            cursorRef.current.classList.toggle('is-btn', nextMode === 'btn');
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureStage);
    };
  }, [reducedMotion, scrollProgressRef, swapCaption]);

  // Pointer drag, wheel, keyboard & custom cursor tracking
  useEffect(() => {
    const finePointer = Boolean(window.matchMedia?.('(pointer: fine)').matches);
    const rootEl = rootRef.current;
    if (finePointer && rootEl) {
      rootEl.classList.add('has-fine-cursor');
    }

    const onMouseMove = (event: MouseEvent) => {
      const sim = simRef.current;
      sim.mx = event.clientX;
      sim.my = event.clientY;
      const rect = rootRef.current?.getBoundingClientRect();
      const inside = Boolean(
        rect &&
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom &&
          event.clientY > 74
      );
      sim.pointerInsideRoot = inside;
      if (!sim.cursorShown && inside) {
        sim.cx = event.clientX;
        sim.cy = event.clientY;
        sim.cursorShown = true;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const sim = simRef.current;
      if (event.key === 'Escape' && sim.detailOpen) {
        event.preventDefault();
        closeDetailSheet();
        return;
      }
      if (!isActiveChapterRef.current || sim.detailOpen || document.querySelector('[role="dialog"]')) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepChapter(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepChapter(-1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        openDetailSheet();
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
    };
  }, [closeDetailSheet, openDetailSheet, stepChapter]);

  // Pointer drag + horizontal-only trackpad wheel on shelf (preserves continuous vertical scroll)
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    const onPointerDown = (event: PointerEvent) => {
      const sim = simRef.current;
      if (sim.detailOpen) return;
      sim.isDragging = true;
      sim.dragStartX = event.clientX;
      sim.dragStartT = sim.T;
      sim.dragMoved = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.isDragging) return;
      const dx = event.clientX - sim.dragStartX;
      if (Math.abs(dx) > 5) {
        sim.dragMoved = true;
      }
      if (sim.dragMoved) {
        const rawT = sim.dragStartT - dx / Math.max(12, sim.ws + sim.gap);
        sim.T = scrollProgressRef
          ? Math.min(CHAPTER_COUNT * 2 - 1, Math.max(CHAPTER_COUNT, rawT))
          : rawT;
      }
    };

    const onPointerUp = () => {
      const sim = simRef.current;
      if (!sim.isDragging) return;
      sim.isDragging = false;
      if (sim.dragMoved) {
        sim.T = Math.round(sim.T);
        if (scrollProgressRef && onRequestChapterScrollRef.current) {
          const targetIdx = Math.max(0, Math.min(CHAPTER_COUNT - 1, sim.T - CHAPTER_COUNT));
          onRequestChapterScrollRef.current(targetIdx);
        }
        window.setTimeout(() => {
          simRef.current.dragMoved = false;
        }, 60);
      }
    };

    const onWheel = (event: WheelEvent) => {
      const sim = simRef.current;
      if (sim.detailOpen) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 4) {
        return;
      }
      event.preventDefault();
      if (scrollProgressRef && onRequestChapterScrollRef.current) {
        if (wheelTimerRef.current !== null) return;
        const dir = event.deltaX > 0 ? 1 : -1;
        const curVol = Math.max(0, Math.min(CHAPTER_COUNT - 1, Math.round(sim.T) - CHAPTER_COUNT));
        const nextVol = Math.max(0, Math.min(CHAPTER_COUNT - 1, curVol + dir));
        onRequestChapterScrollRef.current(nextVol);
        wheelTimerRef.current = window.setTimeout(() => {
          wheelTimerRef.current = null;
        }, 280);
        return;
      }
      sim.T += (event.deltaX / Math.max(12, sim.ws + sim.gap)) * 0.5;
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
      wheelTimerRef.current = window.setTimeout(() => {
        simRef.current.T = Math.round(simRef.current.T);
      }, 160);
    };

    shelf.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    shelf.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      shelf.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      shelf.removeEventListener('wheel', onWheel);
    };
  }, [scrollProgressRef]);

  const handleTapeClick = (virtualIndex: number) => {
    const sim = simRef.current;
    if (sim.dragMoved || sim.detailOpen) return;
    const rel = computeRelativeIndex(virtualIndex, sim.s, VIRTUAL_COUNT);
    if (Math.abs(rel) < 0.48) {
      openDetailSheet();
    } else if (scrollProgressRef && onRequestChapterScrollRef.current) {
      const targetIdx = ((virtualIndex % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
      onRequestChapterScrollRef.current(targetIdx);
    } else {
      sim.T = Math.round(sim.T + rel);
    }
  };

  const handleTimelineClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = timelineRef.current?.getBoundingClientRect();
    const sim = simRef.current;
    if (!rect || sim.detailOpen) return;

    const frac = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const targetYear = TIMELINE_MIN_YEAR + frac * (TIMELINE_MAX_YEAR - TIMELINE_MIN_YEAR);

    let closestIdx = 0;
    let bestDist = Infinity;
    EXPERIENCE_ARCHIVE_CHAPTERS.forEach((chapter, idx) => {
      const dist = Math.abs(chapter.yearValue - targetYear);
      if (dist < bestDist) {
        bestDist = dist;
        closestIdx = idx;
      }
    });

    if (scrollProgressRef && onRequestChapterScrollRef.current) {
      onRequestChapterScrollRef.current(closestIdx);
      return;
    }

    const curMod = ((Math.round(sim.T) % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
    let delta = closestIdx - curMod;
    if (delta > CHAPTER_COUNT / 2) delta -= CHAPTER_COUNT;
    if (delta < -CHAPTER_COUNT / 2) delta += CHAPTER_COUNT;
    sim.T = Math.round(sim.T + delta);
  };

  const initialChapter = EXPERIENCE_ARCHIVE_CHAPTERS[startVolumeIndex];
  const detailArtUrl = CAREER_ART_IMAGES[detailChapter.artKey];
  const detailPosterBg =
    detailChapter.coverVariant === 'duotone-cobalt' ? '#183084' : '#EAE3D5';
  const detailPosterInk =
    detailChapter.coverVariant === 'duotone-cobalt' ||
    detailChapter.coverVariant === 'split-band'
      ? '#F3F0EA'
      : '#1F3FB0';
  const detailPosterMetaInk =
    detailChapter.coverVariant === 'duotone-cobalt' ||
    detailChapter.coverVariant === 'split-band'
      ? '#F3F0EA'
      : '#141414';

  return (
    <div
      ref={rootRef}
      className={`vhs-archive-root ${embedded ? 'is-embedded' : ''}`}
      onMouseLeave={() => {
        simRef.current.pointerInsideRoot = false;
      }}
    >
      {/* Height probe matching --H */}
      <div ref={probeRef} className="vhs-height-probe" aria-hidden="true" />

      {/* Embedded SVG Paper Grain Overlay (z 40, multiply, opacity .6) */}
      <svg className="vhs-grain" aria-hidden="true">
        <filter id="vhs-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .38  0 0 0 .22 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#vhs-paper-grain)" />
      </svg>

      {/* Top Index Bar (positioned cleanly below persistent Navbar in embedded scroll mode) */}
      <header className="vhs-topbar">
        {embedded ? (
          <div className="vhs-brand" aria-label="Experience Archive Index">
            <span className="lbl">EXPERIENCE ARCHIVE</span>
            <span className="vhs-brand-rule" aria-hidden="true" />
            <span className="lbl">12 VOLUMES</span>
          </div>
        ) : (
          <a
            href="/"
            onClick={(e) => {
              if (onBackHome) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="vhs-brand"
            aria-label="Back to Sumit Raghuvanshi Home"
          >
            <span className="lbl">← SUMIT RAGHUVANSHI</span>
            <span className="vhs-brand-rule" aria-hidden="true" />
            <span className="lbl">EXPERIENCE ARCHIVE</span>
          </a>
        )}
        <div className="vhs-topbar-meta lbl" aria-hidden="true">
          02 · TIMELINE 2021 — 2026
        </div>
      </header>

      {/* Giant Halftone Kanji Columns (Left: 映画, Right: の記憶) */}
      <div className="vhs-kanji vhs-kanji-left" aria-hidden="true">
        映画
      </div>
      <div className="vhs-kanji vhs-kanji-right" aria-hidden="true">
        の記憶
      </div>

      {/* Soft Curved Floor Shadow */}
      <div className="vhs-floor-shadow" aria-hidden="true" />

      {/* 3D Perspective Curved Career Archive Shelf */}
      <section ref={shelfRef} className="vhs-shelf" aria-label="Sumit Raghuvanshi interactive experience archive shelf">
        <div className="vhs-stage">
          {Array.from({ length: VIRTUAL_COUNT }).map((_, vIdx) => {
            const chapter = EXPERIENCE_ARCHIVE_CHAPTERS[vIdx % CHAPTER_COUNT];
            const artUrl = CAREER_ART_IMAGES[chapter.artKey];

            return (
              <div
                key={vIdx}
                ref={(el) => {
                  tapeRefs.current[vIdx] = el;
                }}
                className="vhs-tape"
                onMouseEnter={() => {
                  simRef.current.hoveredTape = vIdx;
                }}
                onMouseLeave={() => {
                  if (simRef.current.hoveredTape === vIdx) {
                    simRef.current.hoveredTape = -1;
                  }
                }}
                onClick={() => handleTapeClick(vIdx)}
              >
                <div
                  className="vhs-face vhs-sp"
                  style={{
                    backgroundColor: chapter.spineBg,
                    color: chapter.spineInk,
                  }}
                >
                  <div className="vhs-book-spine">
                    <div
                      className="vhs-spine-cap"
                      style={{
                        backgroundColor: chapter.spineAccent,
                        color:
                          chapter.spineAccent === '#ECE8E0' || chapter.spineAccent === '#F3F0EA'
                            ? '#141414'
                            : '#f3f0ea',
                      }}
                    >
                      {chapter.volCode}
                    </div>
                    <div className="vhs-spine-title">{chapter.spineTitle}</div>
                    <div className="vhs-spine-foot">
                      <span className="vhs-spine-author">SUMIT R.</span>
                      <span className="vhs-spine-year">{chapter.year}</span>
                    </div>
                  </div>
                  <div
                    ref={(el) => {
                      spineShadeRefs.current[vIdx] = el;
                    }}
                    className="vhs-shade"
                  />
                </div>
                <div className="vhs-face vhs-cv">
                  <div className={`vhs-book-cover is-${chapter.coverVariant}`}>
                    <div className="vhs-cover-header">
                      <span>SUMIT RAGHUVANSHI</span>
                      <span>{chapter.volCode}</span>
                    </div>
                    <div className="vhs-cover-title">
                      {chapter.coverTitleLines.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                    </div>
                    <div className="vhs-cover-art-frame">
                      <img
                        src={artUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="vhs-cover-art-img"
                        draggable={false}
                      />
                    </div>
                    <div className="vhs-cover-footer">
                      <span>{chapter.category}</span>
                      <span className="vhs-cover-stamp">{chapter.year}</span>
                    </div>
                  </div>
                  <div
                    ref={(el) => {
                      coverShadeRefs.current[vIdx] = el;
                    }}
                    className="vhs-shade"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Play / Inspect Cobalt Ring on Lower-Left Corner of Settled Cover */}
      <button
        ref={playRingRef}
        type="button"
        onClick={openDetailSheet}
        className="vhs-play-ring"
        aria-label="Open experience chapter details"
      >
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <polygon points="2,1 11,6 2,11" fill="currentColor" />
        </svg>
      </button>

      {/* Sliding Clip-Mask Caption Under Center Cover + Flanking Cobalt Arrows */}
      <div className="vhs-caption" aria-live="polite">
        <div ref={titleMaskRef} className="vhs-cap-mask vhs-cap-mask-title">
          <span className="vhs-cap-line vhs-cap-title">{initialChapter.title}</span>
        </div>
        <div ref={subMaskRef} className="vhs-cap-mask">
          <span className="vhs-cap-line vhs-cap-sub lbl">
            {initialChapter.romaji} / {initialChapter.kanji}
          </span>
        </div>
        <div className="vhs-cap-rule" aria-hidden="true" />
        <div ref={yearMaskRef} className="vhs-cap-mask">
          <span className="vhs-cap-line vhs-cap-year">
            {initialChapter.durationLabel} — {initialChapter.category}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => stepChapter(-1)}
        className="vhs-arrow vhs-arrow-prev"
        aria-label="Previous experience chapter"
      >
        <svg viewBox="0 0 24 12" width="24" height="12" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M6 1L1 6l5 5M1 6h23" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => stepChapter(1)}
        className="vhs-arrow vhs-arrow-next"
        aria-label="Next experience chapter"
      >
        <svg viewBox="0 0 24 12" width="24" height="12" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M18 1l5 5-5 5M23 6H0" />
        </svg>
      </button>

      {/* Interactive Career Timeline Ruler (2021 — 2026, NO navbar) */}
      <div
        ref={timelineRef}
        className="vhs-tl"
        role="slider"
        aria-label="Career timeline ruler from 2021 to 2026"
        aria-valuemin={2021}
        aria-valuemax={2026}
        onClick={handleTimelineClick}
      >
        <div className="vhs-tl-line" />
        {TIMELINE_TICKS.map((tick, idx) => (
          <div
            key={tick.key}
            className={`vhs-tl-tick ${tick.isMajor ? 'is-major' : 'is-minor'}`}
            style={{ left: `${tick.leftPct.toFixed(3)}%` }}
          >
            {tick.isMajor && (
              <span
                className={`vhs-tl-label ${
                  tick.year === 2021 ? 'is-first' : tick.year === 2026 ? 'is-last' : ''
                } ${idx % 8 !== 0 ? 'is-alt' : ''}`}
              >
                {tick.year}
              </span>
            )}
          </div>
        ))}
        <div ref={timelineDotRef} className="vhs-tl-dot" />
      </div>

      {/* Quiet Signature Footer (not a navbar) */}
      <footer className="vhs-footer">
        <div className="lbl">© SUMIT RAGHUVANSHI. EXPERIENCE ARCHIVE.</div>
        <div className="vhs-footer-links lbl">
          <a href={PORTFOLIO_PROFILE.links.github} target="_blank" rel="noopener noreferrer">
            GH
          </a>
          <span aria-hidden="true">/</span>
          <a href={PORTFOLIO_PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer">
            LI
          </a>
          <span aria-hidden="true">/</span>
          <a href={PORTFOLIO_PROFILE.links.leetcode} target="_blank" rel="noopener noreferrer">
            LC
          </a>
        </div>
      </footer>

      {/* Custom Cobalt/Ink Cursor on Desktop Fine Pointers */}
      <div ref={cursorRef} className="vhs-cursor" aria-hidden="true">
        <div className="vhs-cursor-ring">
          <span className="vhs-cursor-label">
            <span>OPEN</span>
            <span className="vhs-cursor-jp">開く</span>
          </span>
        </div>
        <div className="vhs-cursor-dot" />
      </div>

      {/* Full-Screen Paper Detail Sheet with Expanding Ink-Bleed Poster */}
      <div
        ref={detailRef}
        role="dialog"
        aria-modal="true"
        aria-label={detailChapter.title}
        className={`vhs-detail ${isDetailVisible ? 'is-open' : ''}`}
      >
        <button type="button" onClick={closeDetailSheet} className="vhs-detail-close lbl box">
          CLOSE / 閉じる
        </button>

        <div className="vhs-detail-brand">
          <span className="lbl">SUMIT RAGHUVANSHI</span>
          <span className="vhs-brand-rule" aria-hidden="true" />
          <span className="lbl">EXPERIENCE ARCHIVE</span>
        </div>

        <div className="vhs-detail-grid">
          <div className="vhs-detail-col">
            <div className="vhs-mask">
              <div
                ref={(el) => {
                  detailLineRefs.current[0] = el;
                }}
                className="vhs-detail-sub lbl"
              >
                {detailChapter.romaji} / {detailChapter.kanji}
              </div>
            </div>

            <div className="vhs-mask">
              <h2
                ref={(el) => {
                  detailLineRefs.current[1] = el;
                }}
                className="vhs-detail-title"
              >
                {detailChapter.title}
              </h2>
            </div>

            <div className="vhs-mask">
              <div
                ref={(el) => {
                  detailLineRefs.current[2] = el;
                }}
                className="vhs-detail-meta"
              >
                {detailChapter.year} / {detailChapter.category} / {detailChapter.durationLabel} ·{' '}
                {detailChapter.organization}
              </div>
            </div>

            <div className="vhs-mask">
              <p
                ref={(el) => {
                  detailLineRefs.current[3] = el;
                }}
                className="vhs-detail-synopsis"
              >
                {detailChapter.synopsis}
              </p>
            </div>

            <div className="vhs-mask">
              <ul
                ref={(el) => {
                  detailLineRefs.current[4] = el;
                }}
                className="vhs-detail-highlights"
              >
                {detailChapter.highlights.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>

            <div className="vhs-mask">
              <div
                ref={(el) => {
                  detailLineRefs.current[5] = el;
                }}
                className="vhs-detail-stack lbl"
              >
                {detailChapter.stack.join(' · ')}
              </div>
            </div>

            <div className="vhs-mask">
              <div
                ref={(el) => {
                  detailLineRefs.current[6] = el;
                }}
                className="vhs-detail-credit"
              >
                {detailChapter.creditLine}
              </div>
            </div>

            <div className="vhs-mask">
              <div
                ref={(el) => {
                  detailLineRefs.current[7] = el;
                }}
              >
                <a
                  href={detailChapter.actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vhs-detail-watch lbl"
                >
                  {detailChapter.actionLabel}
                </a>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDetailSheet}
            aria-label="Close experience details"
            className="vhs-detail-poster-wrap vhs-detail-poster-button"
          >
            <svg className="vhs-detail-poster" viewBox="0 0 474 900" aria-hidden="true">
              <defs>
                <filter id="vhs-ink-bleed" x="-20%" y="-20%" width="140%" height="140%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.011"
                    numOctaves={3}
                    seed={7}
                    result="noise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="noise"
                    scale={120}
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>
                <mask id="vhs-ink-mask">
                  <g filter="url(#vhs-ink-bleed)" fill="#ffffff">
                    {INK_BLOT_CIRCLES.map((c, idx) => (
                      <circle
                        key={idx}
                        ref={(el) => {
                          detailCircleRefs.current[idx] = el;
                        }}
                        cx={c.cx}
                        cy={c.cy}
                        r={720}
                        style={{ transformOrigin: `${c.cx}px ${c.cy}px`, transform: 'scale(0)' }}
                      />
                    ))}
                  </g>
                </mask>
                <clipPath id="vhs-poster-clip">
                  <rect width="474" height="900" rx="3" />
                </clipPath>
              </defs>
              <g clipPath="url(#vhs-poster-clip)" mask="url(#vhs-ink-mask)">
                <rect width="474" height="900" fill={detailPosterBg} />
                {detailChapter.coverVariant === 'split-band' && (
                  <rect width="474" height="250" fill="#C93B2B" />
                )}
                <rect
                  x="10"
                  y="10"
                  width="454"
                  height="880"
                  fill="none"
                  stroke={detailChapter.coverVariant === 'duotone-cobalt' ? 'rgba(243,240,234,0.28)' : 'rgba(20,20,20,0.22)'}
                  strokeWidth="1.5"
                />
                <text
                  x="30"
                  y="56"
                  fill={detailPosterMetaInk}
                  fontFamily="'Inter Tight', system-ui, sans-serif"
                  fontSize="15"
                  fontWeight="600"
                  letterSpacing="2.4"
                  opacity="0.88"
                >
                  SUMIT RAGHUVANSHI ARCHIVE
                </text>
                <text
                  x="444"
                  y="56"
                  textAnchor="end"
                  fill={detailPosterMetaInk}
                  fontFamily="'Inter Tight', system-ui, sans-serif"
                  fontSize="15"
                  fontWeight="700"
                  letterSpacing="2"
                >
                  {detailChapter.volCode}
                </text>
                <text
                  x="30"
                  y="124"
                  fill={detailPosterInk}
                  fontFamily="'Inter Tight', system-ui, sans-serif"
                  fontSize="46"
                  fontWeight="700"
                  letterSpacing="-1"
                >
                  {detailChapter.coverTitleLines[0]}
                </text>
                {detailChapter.coverTitleLines[1] && (
                  <text
                    x="30"
                    y="174"
                    fill={detailPosterInk}
                    fontFamily="'Inter Tight', system-ui, sans-serif"
                    fontSize="46"
                    fontWeight="700"
                    letterSpacing="-1"
                  >
                    {detailChapter.coverTitleLines[1]}
                  </text>
                )}
                <image
                  href={detailArtUrl}
                  x="30"
                  y="224"
                  width="414"
                  height="574"
                  preserveAspectRatio="xMidYMid slice"
                />
                <rect
                  x="30"
                  y="224"
                  width="414"
                  height="574"
                  fill="none"
                  stroke={detailChapter.coverVariant === 'duotone-cobalt' ? 'rgba(243,240,234,0.35)' : 'rgba(20,20,20,0.28)'}
                  strokeWidth="1.5"
                />
                <text
                  x="30"
                  y="852"
                  fill={detailChapter.coverVariant === 'duotone-cobalt' ? '#F3F0EA' : '#141414'}
                  fontFamily="'Inter Tight', system-ui, sans-serif"
                  fontSize="16"
                  fontWeight="600"
                  letterSpacing="2.2"
                >
                  {detailChapter.category}
                </text>
                <rect
                  x="372"
                  y="826"
                  width="72"
                  height="36"
                  fill="none"
                  stroke={detailChapter.coverVariant === 'duotone-cobalt' ? '#F3F0EA' : '#141414'}
                  strokeWidth="1.5"
                />
                <text
                  x="408"
                  y="850"
                  textAnchor="middle"
                  fill={detailChapter.coverVariant === 'duotone-cobalt' ? '#F3F0EA' : '#141414'}
                  fontFamily="'Inter Tight', system-ui, sans-serif"
                  fontSize="16"
                  fontWeight="700"
                  letterSpacing="1.6"
                >
                  {detailChapter.year}
                </text>
              </g>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
