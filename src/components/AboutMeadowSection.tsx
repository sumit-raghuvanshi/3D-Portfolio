import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ABOUT_MEADOW_NAV_LINKS,
  ABOUT_MEADOW_SCENE,
  ABOUT_WORK_PILLARS,
  PORTFOLIO_PROFILE,
} from '../data/portfolioData';

interface AboutMeadowSectionProps {
  onOpenContact: () => void;
  onOpenExperience?: () => void;
  onBackHome?: () => void;
  embedded?: boolean;
}

function SproutIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 30"
      fill="none"
      className="about-meadow-logo-icon"
    >
      <path
        d="M17.5 27V14.5C17.5 8.8 13.3 4.2 6.8 4C4.2 3.9 2.5 5.4 2.8 7.9C3.4 13.4 8.2 17.5 15.5 17.5"
        fill="#ffffff"
      />
      <path
        d="M18.5 27V12.5C18.5 6.8 22.7 2.2 29.2 2C31.8 1.9 33.5 3.4 33.2 5.9C32.6 11.4 27.8 15.5 20.5 15.5"
        fill="#ffffff"
      />
      <rect x="16.4" y="13.5" width="3.2" height="14" rx="1.6" fill="#ffffff" />
    </svg>
  );
}

function WiggleText({ text, baseDelay = 0 }: { text: string; baseDelay?: number }) {
  let charCounter = 0;
  const words = text.split(' ');
  return (
    <span aria-label={text}>
      {words.map((word, wIdx) => (
        <Fragment key={`${word}-${wIdx}`}>
          <span aria-hidden="true" className="inline-flex whitespace-nowrap">
            {Array.from(word).map((ch) => {
              const idx = charCounter++;
              return (
                <span
                  key={idx}
                  className="about-wiggle-char"
                  style={
                    {
                      '--char-delay': `${baseDelay + idx * 24}ms`,
                    } as CSSProperties
                  }
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 ? <span aria-hidden="true"> </span> : null}
        </Fragment>
      ))}
    </span>
  );
}

export function AboutMeadowSection({
  onOpenContact,
  onOpenExperience,
  onBackHome,
  embedded = false,
}: AboutMeadowSectionProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const hireBtnRef = useRef<HTMLButtonElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const collabCardRef = useRef<HTMLDivElement>(null);
  const pillarsWrapRef = useRef<HTMLDivElement>(null);
  const pillarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closingBarRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [introWaveActive, setIntroWaveActive] = useState(false);
  const [hoveredWordIdx, setHoveredWordIdx] = useState<number | null>(null);
  const [sublineHovered, setSublineHovered] = useState(false);

  const sublineWords = useMemo(() => ABOUT_MEADOW_SCENE.subline.split(' '), []);

  useEffect(() => {
    if (!copiedEmail) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedEmail(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedEmail]);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      }
      setCopiedEmail(true);
    } catch {
      setCopiedEmail(true);
    }
  };

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (videoRef.current && !reducedMotion) {
      videoRef.current.play().catch(() => {
        // Still plate handles fallback naturally
      });
    }

    if (reducedMotion || typeof frame.animate !== 'function') {
      frame.dataset.entered = 'true';
      return;
    }

    let autoWaveTimer: number | undefined;

    const runTimeline = () => {
      if (frame.dataset.entered === 'true') {
        return;
      }
      frame.dataset.entered = 'true';

      setIntroWaveActive(true);
      autoWaveTimer = window.setTimeout(() => {
        setIntroWaveActive(false);
      }, 2400);

      const animateStep = (
        el: HTMLElement | null,
        keyframes: Keyframe[],
        options: KeyframeAnimationOptions
      ) => {
        if (!el || typeof el.animate !== 'function') {
          return;
        }
        const animation = el.animate(keyframes, { fill: 'both', ...options });
        animation.finished
          .then(() => {
            el.style.opacity = '1';
            animation.cancel();
          })
          .catch(() => {
            el.style.opacity = '1';
          });
      };

      const dropEasing = 'cubic-bezier(0.16, 1, 0.3, 1)';
      const springEasing = 'cubic-bezier(0.22, 1.15, 0.36, 1)';

      [logoRef.current, hireBtnRef.current].forEach((el, idx) => {
        animateStep(
          el,
          [
            { opacity: 0, transform: 'translateY(-16px)', filter: 'blur(4px)' },
            { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
          ],
          { duration: 540, delay: idx * 75, easing: dropEasing }
        );
      });

      animateStep(
        kickerRef.current,
        [
          { opacity: 0, transform: 'translateY(10px)', filter: 'blur(8px)' },
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
        ],
        { duration: 560, delay: 120, easing: dropEasing }
      );

      [headlineLine1Ref.current, headlineLine2Ref.current].forEach((lineEl, idx) => {
        animateStep(
          lineEl,
          [
            { opacity: 0, transform: 'translateY(28px)', filter: 'blur(10px)' },
            { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
          ],
          { duration: 680, delay: 200 + idx * 140, easing: springEasing }
        );
      });

      animateStep(
        sublineRef.current,
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 580, delay: 380, easing: dropEasing }
      );

      animateStep(
        ctaRef.current,
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 520, delay: 440, easing: dropEasing }
      );

      animateStep(
        collabCardRef.current,
        [
          { opacity: 0, transform: 'translateY(28px) scale(0.985)', filter: 'blur(6px)' },
          { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0px)' },
        ],
        { duration: 640, delay: 500, easing: dropEasing }
      );

      pillarRefs.current.forEach((pillarEl, idx) => {
        animateStep(
          pillarEl,
          [
            { opacity: 0, transform: 'translateY(22px)', filter: 'blur(3px)' },
            { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
          ],
          { duration: 480, delay: 580 + idx * 80, easing: dropEasing }
        );
      });

      animateStep(
        closingBarRef.current,
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 420, delay: 780, easing: dropEasing }
      );
    };

    const isVisibleNow = () => {
      const rect = frame.getBoundingClientRect();
      return rect.top <= window.innerHeight * 0.9 && rect.bottom >= 0;
    };

    if (isVisibleNow()) {
      runTimeline();
      return () => {
        if (autoWaveTimer) {
          window.clearTimeout(autoWaveTimer);
        }
      };
    }

    if (typeof IntersectionObserver === 'undefined') {
      runTimeline();
      return () => {
        if (autoWaveTimer) {
          window.clearTimeout(autoWaveTimer);
        }
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runTimeline();
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    const onScroll = () => {
      if (isVisibleNow()) {
        runTimeline();
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };

    observer.observe(frame);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (autoWaveTimer) {
        window.clearTimeout(autoWaveTimer);
      }
    };
  }, []);

  const handleScrollToHighlights = () => {
    pillarsWrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div
      aria-label="About Sumit Raghuvanshi"
      ref={frameRef}
      className={`about-meadow-frame ${embedded ? 'about-meadow-embedded' : 'about-meadow-standalone'} scroll-mt-0`}
      data-testid="about-meadow-section"
      data-intro-wave={introWaveActive ? 'true' : 'false'}
    >
      {/* Restored Full-Bleed Animated Background Video + Still Plate */}
      <div className="about-meadow-scene" aria-hidden="true">
        <div className="about-meadow-scene-box">
          <img
            src={ABOUT_MEADOW_SCENE.plateUrl}
            alt=""
            className="about-meadow-plate"
          />
          <video
            ref={videoRef}
            src={ABOUT_MEADOW_SCENE.videoUrl}
            poster={ABOUT_MEADOW_SCENE.plateUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="about-meadow-video"
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(14, 32, 54, 0.36) 0%, rgba(16, 36, 58, 0.2) 38%, rgba(10, 22, 34, 0.64) 100%)',
          }}
        />
      </div>

      {/* Top bar shown only in standalone mode */}
      {!embedded && (
        <div className="about-meadow-topbar">
          <a
            ref={logoRef}
            href="/"
            onClick={(e) => {
              if (onBackHome) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="about-meadow-logo"
            aria-label={onBackHome ? 'Back to Home' : 'About Sumit Raghuvanshi'}
          >
            {onBackHome && (
              <span aria-hidden="true" className="text-[0.72em] font-normal opacity-90">
                ←
              </span>
            )}
            <SproutIcon />
            <span>{ABOUT_MEADOW_SCENE.brandTitle}</span>
          </a>

          <button
            ref={hireBtnRef}
            type="button"
            onClick={onOpenContact}
            className="about-meadow-hire-btn about-meadow-pill-hover focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            {ABOUT_MEADOW_SCENE.hireMeLabel}
          </button>
        </div>
      )}

      {/* Responsive Editorial Content Flow Over Animated Video */}
      <div className="about-meadow-content">
        {/* Centered Interactive Heading + Hover-Reveal Summary */}
        <div className="about-meadow-hero-copy">
          <div
            className={`about-meadow-interactive-heading ${introWaveActive ? 'is-auto-waving' : ''}`}
          >
            <p ref={kickerRef} className="about-meadow-kicker">
              <WiggleText text={ABOUT_MEADOW_SCENE.kicker} baseDelay={0} />
            </p>

            <h2 className="about-meadow-headline">
              <span ref={headlineLine1Ref} className="block">
                <WiggleText text={ABOUT_MEADOW_SCENE.headlineLines[0]} baseDelay={90} />
              </span>
              <span ref={headlineLine2Ref} className="block">
                <WiggleText text={ABOUT_MEADOW_SCENE.headlineLines[1]} baseDelay={180} />
              </span>
            </h2>
          </div>

          <p
            ref={sublineRef}
            onMouseEnter={() => setSublineHovered(true)}
            onMouseLeave={() => {
              setSublineHovered(false);
              setHoveredWordIdx(null);
            }}
            aria-label={ABOUT_MEADOW_SCENE.subline}
            className={`about-meadow-subline ${
              introWaveActive || sublineHovered ? 'is-words-visible' : ''
            }`}
          >
            {sublineWords.map((word, idx) => {
              const isNearCursor =
                hoveredWordIdx !== null && Math.abs(hoveredWordIdx - idx) <= 1;
              return (
                <span
                  key={`${word}-${idx}`}
                  aria-hidden="true"
                  onMouseEnter={() => setHoveredWordIdx(idx)}
                  className={`about-hover-word ${
                    introWaveActive
                      ? 'is-auto-word'
                      : isNearCursor
                      ? 'is-word-hot'
                      : ''
                  }`}
                  style={
                    {
                      '--word-delay': `${Math.min(idx * 28, 700)}ms`,
                    } as CSSProperties
                  }
                >
                  {word}
                </span>
              );
            })}
          </p>

          <div ref={ctaRef} className="about-meadow-ctas">
            <a
              href={PORTFOLIO_PROFILE.links.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="about-meadow-cta-primary about-meadow-pill-hover focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              {ABOUT_MEADOW_SCENE.primaryCtaLabel}
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="about-meadow-cta-secondary about-meadow-pill-hover focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              {ABOUT_MEADOW_SCENE.secondaryCtaLabel}
            </button>
          </div>
        </div>

        {/* Moved Collaboration & Profile Bio Card (Animated Editorial Frosted Surface) */}
        <div
          ref={collabCardRef}
          data-testid="about-collab-card"
          className="about-collab-panel"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <div className="lg:col-span-6 space-y-4 text-left">
              <div className="text-[11px] tracking-[0.2em] uppercase text-white/75 font-semibold">
                04 · About Me &amp; Collaboration
              </div>
              <h3
                className="text-[28px] sm:text-[36px] lg:text-[40px] tracking-tight font-medium text-white leading-[1.08] drop-shadow-[0_2px_12px_rgba(10,24,42,0.38)]"
                style={{ fontFamily: 'var(--font-heading)', textWrap: 'balance' }}
              >
                Let&apos;s build a resilient system together,
              </h3>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#9f120a] text-[14px] font-semibold hover:bg-white/92 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer shadow-[0_10px_28px_rgba(10,24,40,0.34)] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  <span>Hire Me</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-[13px] text-white/88 font-medium">
                  {PORTFOLIO_PROFILE.availability}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 text-left lg:pt-2">
              <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-white/92 drop-shadow-[0_1px_10px_rgba(10,24,42,0.35)]">
                {PORTFOLIO_PROFILE.summary}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
                {onOpenExperience && (
                  <button
                    type="button"
                    onClick={onOpenExperience}
                    className="inline-flex items-center gap-1.5 text-white/92 hover:text-white underline underline-offset-4 transition-all hover:translate-x-0.5 cursor-pointer bg-transparent border-0 p-0"
                  >
                    <span>Experience Archive</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleScrollToHighlights}
                  className="inline-flex items-center gap-1.5 text-white/92 hover:text-white underline underline-offset-4 transition-all hover:translate-y-0.5 cursor-pointer bg-transparent border-0 p-0"
                >
                  <span>Continue to About</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PORTFOLIO_PROFILE.links.resumePdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/92 hover:text-white underline underline-offset-4 transition-colors"
                >
                  <span>Resume PDF</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Summary of Work Pillars */}
        <div
          ref={pillarsWrapRef}
          className="about-meadow-pillars"
          aria-label="What I work on"
        >
          {ABOUT_WORK_PILLARS.map((pillar, index) => (
            <div
              key={pillar.id}
              ref={(el) => {
                pillarRefs.current[index] = el;
              }}
              className="about-meadow-pillar"
            >
              <h3 className="about-meadow-pillar-title">{pillar.title}</h3>
              <p className="about-meadow-pillar-detail">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quiet closing bar with contact details + GitHub, LinkedIn, LeetCode links at bottom */}
      <footer ref={closingBarRef} className="about-meadow-closing-bar">
        <div className="about-meadow-closing-meta">
          <span>{PORTFOLIO_PROFILE.location}</span>
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 text-white hover:opacity-80 transition-opacity cursor-pointer"
          >
            <span className="underline underline-offset-4">{PORTFOLIO_PROFILE.email}</span>
            {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 opacity-80" />}
          </button>
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <a
            href={`tel:${PORTFOLIO_PROFILE.phone.replace(/\s+/g, '')}`}
            className="hover:opacity-80 transition-opacity"
          >
            {PORTFOLIO_PROFILE.phone}
          </a>
        </div>

        <div className="about-meadow-closing-links">
          <nav aria-label="Profile links" className="inline-flex items-center gap-4">
            {ABOUT_MEADOW_NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:opacity-75 transition-opacity underline underline-offset-4"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <span aria-hidden="true" className="opacity-50">
            ·
          </span>

          <a
            href={onBackHome ? '/' : '#top'}
            onClick={(e) => {
              e.preventDefault();
              if (onBackHome) {
                onBackHome();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-1.5 text-white hover:opacity-80 transition-opacity shrink-0"
          >
            <span>{onBackHome ? 'Back to Home' : 'Back to Top'}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
