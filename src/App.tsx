/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutMeadowSection } from './components/AboutMeadowSection';
import { AgencyPanelModal } from './components/AgencyPanelModal';
import { ExperienceArchivePage } from './components/ExperienceArchivePage';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectsBlendySlider } from './components/ProjectsBlendySlider';
import { ScrubBackgroundVideo } from './components/ScrubBackgroundVideo';
import type { AgencyPanelId } from './data/agencyContent';
import { EXPERIENCE_ARCHIVE_CHAPTERS } from './data/experienceArchiveData';
import { PORTFOLIO_PROJECTS, type PortfolioProject, type ProjectId } from './data/portfolioData';
import { getRoutePathname, parseRouteFromPathname, type AppRoute } from './utils/navigation';
import {
  computeChapterScrollProgress,
  computeChapterTops,
  computeChapterVisualState,
  computeNavbarTheme,
  computeScrollYForChapterItem,
  computeScrubChapterHeight,
  JOURNEY_ORDER,
  resolveActiveChapter,
  type JourneyChapterId,
} from './utils/scrollJourney';

const CHAPTER_Z_INDEX: Record<JourneyChapterId, number> = {
  home: 10,
  projects: 20,
  experience: 30,
  skills: 40,
  about: 45,
};

export default function App() {
  const initialRoute =
    typeof window !== 'undefined' ? parseRouteFromPathname(window.location.pathname) : 'home';

  const [activeChapter, setActiveChapter] = useState<JourneyChapterId>(initialRoute);
  const [initialProjectId, setInitialProjectId] = useState<ProjectId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<AgencyPanelId | null>(null);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const chapterRefs = useRef<Partial<Record<JourneyChapterId, HTMLElement | null>>>({});
  const stageRefs = useRef<Partial<Record<JourneyChapterId, HTMLDivElement | null>>>({});
  const scrimRefs = useRef<Partial<Record<JourneyChapterId, HTMLDivElement | null>>>({});
  const chapterTopsRef = useRef<number[]>([0, 900, 3780, 7650, 8650]);
  const chapterHeightsRef = useRef<number[]>([900, 2880, 3870, 1000, 1280]);
  const activeChapterRef = useRef<JourneyChapterId>(initialRoute);
  const initialDeepScrollDoneRef = useRef(false);

  const projectsProgressRef = useRef(0);
  const experienceProgressRef = useRef(0);

  // Measure outer runway heights + compute cumulative offsets + drive 60 FPS GPU overlap & scrub progress
  const measureAndApplyScroll = useCallback(() => {
    const vh = window.innerHeight || 900;

    const projectsEl = chapterRefs.current.projects;
    const projectsH = computeScrubChapterHeight(vh, PORTFOLIO_PROJECTS.length, 0.55, 420);
    if (projectsEl && projectsEl.style.height !== `${projectsH}px`) {
      projectsEl.style.height = `${projectsH}px`;
    }

    const experienceEl = chapterRefs.current.experience;
    const experienceH = computeScrubChapterHeight(
      vh,
      EXPERIENCE_ARCHIVE_CHAPTERS.length,
      0.3,
      240
    );
    if (experienceEl && experienceEl.style.height !== `${experienceH}px`) {
      experienceEl.style.height = `${experienceH}px`;
    }

    const heights = JOURNEY_ORDER.map((id) => {
      const el = chapterRefs.current[id];
      return el ? Math.max(vh, el.offsetHeight) : vh;
    });

    const tops = computeChapterTops(heights);
    chapterHeightsRef.current = heights;
    chapterTopsRef.current = tops;

    // Clamp sticky outer chapters at their bottom edge so internal scroll runway finishes before overlap
    JOURNEY_ORDER.forEach((id, idx) => {
      const sectionEl = chapterRefs.current[id];
      if (!sectionEl) return;
      if (idx === JOURNEY_ORDER.length - 1) {
        sectionEl.style.top = '0px';
        return;
      }
      const h = heights[idx] ?? vh;
      const stickyTop = Math.min(0, vh - h);
      sectionEl.style.top = `${stickyTop}px`;
    });

    const scrollY = window.scrollY || 0;
    const total = JOURNEY_ORDER.length;

    // Feed continuous horizontal scrub progress directly to Projects and Experience RAF loops
    projectsProgressRef.current = computeChapterScrollProgress(
      scrollY,
      tops[1] ?? 0,
      heights[1] ?? vh,
      vh
    );
    experienceProgressRef.current = computeChapterScrollProgress(
      scrollY,
      tops[2] ?? 0,
      heights[2] ?? vh,
      vh
    );

    JOURNEY_ORDER.forEach((id, idx) => {
      const sectionEl = chapterRefs.current[id];
      const stageEl = stageRefs.current[id];
      const scrimEl = scrimRefs.current[id];
      if (!sectionEl || !stageEl) return;

      const state = computeChapterVisualState({
        chapterIndex: idx,
        scrollY,
        chapterTops: tops,
        viewportHeight: vh,
        totalChapters: total,
      });

      const isHome = idx === 0;
      const translateY = isHome ? state.bgY : state.exitProgress > 0 ? state.bgY : state.fgY;
      stageEl.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${state.bgScale.toFixed(
        4
      )})`;
      stageEl.style.opacity = state.bgOpacity.toFixed(3);

      if (scrimEl) {
        scrimEl.style.opacity = state.scrimOpacity.toFixed(3);
      }

      if (state.isOccluded) {
        sectionEl.style.visibility = 'hidden';
        sectionEl.style.pointerEvents = 'none';
      } else {
        sectionEl.style.visibility = 'visible';
        sectionEl.style.pointerEvents = 'auto';
      }
    });

    const resolved = resolveActiveChapter(scrollY, tops, vh);
    if (resolved !== activeChapterRef.current) {
      activeChapterRef.current = resolved;
      setActiveChapter(resolved);

      const expectedPath = getRoutePathname(resolved);
      if (window.location.pathname !== expectedPath) {
        window.history.replaceState({ route: resolved }, '', expectedPath);
      }
    }
  }, []);

  // Scroll smoothly to any chapter using its cumulative flow offset
  const scrollToChapter = useCallback(
    (target: AppRoute, behavior: ScrollBehavior = 'smooth', projectId?: ProjectId) => {
      setMobileMenuOpen(false);
      setActivePanel(null);
      setSelectedProject(null);

      if (target === 'projects' && projectId) {
        setInitialProjectId(projectId);
      }

      measureAndApplyScroll();
      const idx = JOURNEY_ORDER.indexOf(target);
      const targetY = idx >= 0 ? chapterTopsRef.current[idx] ?? 0 : 0;

      const targetPath = getRoutePathname(target);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route: target }, '', targetPath);
      }

      window.scrollTo({ top: targetY, behavior });
    },
    [measureAndApplyScroll]
  );

  const scrollToProjectItem = useCallback(
    (projectIndex: number) => {
      measureAndApplyScroll();
      const vh = window.innerHeight || 900;
      const top = chapterTopsRef.current[1] ?? 0;
      const height = chapterHeightsRef.current[1] ?? vh;
      const targetY = computeScrollYForChapterItem(
        top,
        height,
        vh,
        projectIndex,
        PORTFOLIO_PROJECTS.length
      );
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [measureAndApplyScroll]
  );

  const scrollToExperienceChapter = useCallback(
    (chapterIndex: number) => {
      measureAndApplyScroll();
      const vh = window.innerHeight || 900;
      const top = chapterTopsRef.current[2] ?? 0;
      const height = chapterHeightsRef.current[2] ?? vh;
      const targetY = computeScrollYForChapterItem(
        top,
        height,
        vh,
        chapterIndex,
        EXPERIENCE_ARCHIVE_CHAPTERS.length
      );
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [measureAndApplyScroll]
  );

  // Sync ResizeObserver, RAF scroll listener, popstate, and deep-link initial landing
  useEffect(() => {
    let rafId: number | null = null;

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureAndApplyScroll();
      });
    };

    measureAndApplyScroll();

    if (!initialDeepScrollDoneRef.current) {
      initialDeepScrollDoneRef.current = true;
      const startRoute = parseRouteFromPathname(window.location.pathname);
      if (startRoute !== 'home') {
        const idx = JOURNEY_ORDER.indexOf(startRoute);
        const startY = idx >= 0 ? chapterTopsRef.current[idx] ?? 0 : 0;
        window.scrollTo({ top: startY, behavior: 'auto' });
        measureAndApplyScroll();
      }
    }

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleUpdate);
      JOURNEY_ORDER.forEach((id) => {
        const el = chapterRefs.current[id];
        if (el) ro?.observe(el);
      });
    }

    const onPopState = () => {
      const nextRoute = parseRouteFromPathname(window.location.pathname);
      scrollToChapter(nextRoute, 'smooth');
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('popstate', onPopState);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      ro?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('popstate', onPopState);
    };
  }, [measureAndApplyScroll, scrollToChapter]);

  const handleResetHome = useCallback(() => {
    setMobileMenuOpen(false);
    setActivePanel(null);
    setSelectedProject(null);
  }, []);

  const navbarTheme = computeNavbarTheme(activeChapter);

  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip hero-video-backdrop">
      {activeChapter !== 'about' && (
        <Navbar
          activeRoute={activeChapter}
          theme={navbarTheme}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          onSelectPanel={(panelId) => setActivePanel(panelId)}
          onNavigate={(nextRoute) => scrollToChapter(nextRoute, 'smooth')}
          onResetHome={handleResetHome}
        />
      )}

      <div className="journey-stack relative w-full">
        {/* Chapter 1: Home (Sticky Hero + Interactive Clay Scrub Backdrop) */}
        <section
          id="home"
          ref={(el) => {
            chapterRefs.current.home = el;
          }}
          aria-label="Home Hero"
          className="journey-chapter journey-chapter-sticky h-screen min-h-[620px] hero-video-backdrop"
          style={{ zIndex: CHAPTER_Z_INDEX.home }}
        >
          <div
            ref={(el) => {
              stageRefs.current.home = el;
            }}
            className="journey-chapter-stage relative w-full h-full overflow-hidden"
          >
            <ScrubBackgroundVideo />
            <HeroSection
              onSelectPanel={(panelId) => setActivePanel(panelId)}
              onOpenSelectedWork={() => scrollToChapter('projects', 'smooth')}
            />
          </div>
          <div
            ref={(el) => {
              scrimRefs.current.home = el;
            }}
            aria-hidden="true"
            className="journey-chapter-scrim bg-[#2a0402]"
          />
        </section>

        {/* Chapter 2: Projects (Sticky Horizontal Runway — scrolls through all 5 projects before advancing) */}
        <section
          id="projects"
          ref={(el) => {
            chapterRefs.current.projects = el;
          }}
          aria-label="Selected Work Projects"
          className="journey-chapter journey-chapter-sticky journey-chapter-overlap w-full"
          style={{ zIndex: CHAPTER_Z_INDEX.projects, height: '2880px' }}
        >
          <div className="journey-sticky-viewport sticky top-0 h-screen min-h-[620px] w-full overflow-hidden">
            <div
              ref={(el) => {
                stageRefs.current.projects = el;
              }}
              className="journey-chapter-stage relative w-full h-full"
            >
              <ProjectsBlendySlider
                embedded
                isActiveChapter={activeChapter === 'projects'}
                initialProjectId={initialProjectId}
                scrollProgressRef={projectsProgressRef}
                onRequestProjectScroll={scrollToProjectItem}
                onRequestContinueNext={() => scrollToChapter('experience', 'smooth')}
                onSelectProject={(project) => setSelectedProject(project)}
                onBackHome={() => scrollToChapter('home', 'smooth')}
              />
            </div>
            <div
              ref={(el) => {
                scrimRefs.current.projects = el;
              }}
              aria-hidden="true"
              className="journey-chapter-scrim bg-[#1b0302]"
            />
          </div>
        </section>

        {/* Chapter 3: Experience (Sticky Side-by-Side Horizontal Book Shelf Runway across 12 volumes) */}
        <section
          id="experience"
          ref={(el) => {
            chapterRefs.current.experience = el;
          }}
          aria-label="Experience Archive"
          className="journey-chapter journey-chapter-sticky journey-chapter-overlap w-full bg-[#ECE8E0]"
          style={{ zIndex: CHAPTER_Z_INDEX.experience, height: '3870px' }}
        >
          <div className="journey-sticky-viewport sticky top-0 h-screen min-h-[680px] w-full overflow-hidden">
            <div
              ref={(el) => {
                stageRefs.current.experience = el;
              }}
              className="journey-chapter-stage relative w-full h-full"
            >
              <ExperienceArchivePage
                embedded
                isActiveChapter={activeChapter === 'experience'}
                scrollProgressRef={experienceProgressRef}
                onRequestChapterScroll={scrollToExperienceChapter}
                onRequestContinueNext={() => scrollToChapter('skills', 'smooth')}
                onRequestPrevSection={() => scrollToProjectItem(PORTFOLIO_PROJECTS.length - 1)}
                onBackHome={() => scrollToChapter('home', 'smooth')}
              />
            </div>
            <div
              ref={(el) => {
                scrimRefs.current.experience = el;
              }}
              aria-hidden="true"
              className="journey-chapter-scrim bg-[#382d1f]"
            />
          </div>
        </section>

        {/* Chapter 4: Technical Skills + 1.5x Faster Infinite Marquee */}
        <section
          id="skills"
          ref={(el) => {
            chapterRefs.current.skills = el;
          }}
          aria-label="Skills and Capabilities"
          className="journey-chapter journey-chapter-sticky journey-chapter-overlap min-h-screen bg-[#9f120a]"
          style={{ zIndex: CHAPTER_Z_INDEX.skills }}
        >
          <div
            ref={(el) => {
              stageRefs.current.skills = el;
            }}
            className="journey-chapter-stage relative w-full"
          >
            <PortfolioSection />
          </div>
          <div
            ref={(el) => {
              scrimRefs.current.skills = el;
            }}
            aria-hidden="true"
            className="journey-chapter-scrim bg-[#2a0402]"
          />
        </section>

        {/* Chapter 5: About Me (Restored Background Video + Kinetic Hero + Moved Collaboration & Bio + Pillars) */}
        <section
          id="about"
          ref={(el) => {
            chapterRefs.current.about = el;
          }}
          aria-label="About Sumit Raghuvanshi"
          className="journey-chapter journey-chapter-overlap relative min-h-screen bg-[#122638]"
          style={{ zIndex: CHAPTER_Z_INDEX.about }}
        >
          <div
            ref={(el) => {
              stageRefs.current.about = el;
            }}
            className="journey-chapter-stage relative w-full"
          >
            <AboutMeadowSection
              embedded
              onOpenContact={() => setActivePanel('contact')}
              onOpenExperience={() => scrollToChapter('experience', 'smooth')}
              onBackHome={() => scrollToChapter('home', 'smooth')}
            />
          </div>
        </section>
      </div>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <AgencyPanelModal
        panelId={activePanel}
        onClose={() => setActivePanel(null)}
        onSwitchPanel={(panelId) => setActivePanel(panelId)}
      />
    </div>
  );
}
