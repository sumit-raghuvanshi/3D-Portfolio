import { ArrowUpRight } from 'lucide-react';
import { type MouseEvent, useEffect, useState } from 'react';
import type { PortfolioProject } from '../data/portfolioData';
import { PROJECT_MEDIA } from '../data/portfolioMedia';
import {
  type CardTiltValues,
  computeCardTilt,
  formatCardTiltTransform,
  getCardStaggerDelayMs,
} from '../utils/cardTilt';

interface PortfolioCardProps {
  project: PortfolioProject;
  index: number;
  revealed: boolean;
  onSelectProject: (project: PortfolioProject) => void;
}

export function PortfolioCard({
  project,
  index,
  revealed,
  onSelectProject,
}: PortfolioCardProps) {
  const [tilt, setTilt] = useState<CardTiltValues | null>(null);
  const [hovered, setHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  const media = PROJECT_MEDIA[project.id];
  const primaryLink = project.links[0];
  const staggerDelay = getCardStaggerDelayMs(index);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setTilt(computeCardTilt(event.clientX, event.clientY, rect, 4.5, -5));
  };

  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt(null);
  };

  const cardTransform = prefersReducedMotion
    ? undefined
    : (formatCardTiltTransform(tilt) ??
      'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)');

  return (
    <article
      className={`h-full transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
        revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      }`}
      style={{
        transitionDelay: prefersReducedMotion || !revealed ? '0ms' : `${staggerDelay}ms`,
      }}
    >
      <div
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`group h-full flex flex-col p-4 sm:p-5 bg-[#0a0a0e] border border-white/10 will-change-transform transition-[transform,border-color,background-color,box-shadow] ease-out motion-reduce:transform-none ${
          hovered ? 'duration-200' : 'duration-500'
        } hover:border-white/25 hover:bg-[#0e0e14] hover:shadow-[0_24px_48px_-24px_rgba(225,45,34,0.35)]`}
        style={{
          transform: cardTransform,
        }}
      >
        <button
          type="button"
          onClick={() => onSelectProject(project)}
          aria-label={`Inspect ${project.title} project details`}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#111115] border border-white/10 mb-4 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          <img
            src={media.src}
            alt={media.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/[0.06] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out"
          />
        </button>

        <div className="text-[12px] tracking-[0.1em] uppercase text-white/55 mb-1.5">
          {project.category} {'·'} {project.period}
        </div>

        <h4
          className="text-[22px] tracking-tight font-medium text-white leading-snug"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <button
            type="button"
            onClick={() => onSelectProject(project)}
            className="text-left hover:text-white/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {project.title}
          </button>
        </h4>

        <p className="text-[14px] text-white/80 mt-0.5">{project.subtitle}</p>
        <p className="text-[12px] text-[#f0544a] mt-1">{project.metric}</p>

        <p className="text-[14px] leading-relaxed text-white/60 mt-3 line-clamp-3">
          {project.summary}
        </p>

        <p className="text-[12px] text-white/50 mt-4 leading-relaxed">
          {project.stack.join(' · ')}
        </p>

        <div className="flex items-center gap-5 mt-auto pt-4 border-t border-white/10 text-[13px]">
          <button
            type="button"
            onClick={() => onSelectProject(project)}
            className="text-white underline underline-offset-4 hover:text-white/75 transition-colors cursor-pointer"
          >
            Case Details
          </button>
          {primaryLink && (
            <a
              href={primaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/75 hover:text-white transition-colors"
            >
              <span>{primaryLink.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
