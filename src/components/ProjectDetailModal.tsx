import { ArrowUpRight, X } from 'lucide-react';
import { useEffect } from 'react';
import type { MouseEvent } from 'react';
import type { PortfolioProject } from '../data/portfolioData';
import { PROJECT_MEDIA } from '../data/portfolioMedia';

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  const media = PROJECT_MEDIA[project.id];

  const handleCardClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const target = event.target;
    if (target instanceof Element && target.closest('a, button')) {
      return;
    }
    onClose();
  };

  const getModalAnimationClass = (id: string) => {
    switch (id) {
      case 'praman-rag':
        return 'modal-anim-praman';
      case 'sentinellake':
        return 'modal-anim-sentinel';
      case 'noc-pulse-sentinel':
        return 'modal-anim-noc';
      case 'neural-network-visualizer':
        return 'modal-anim-neural';
      case 'sangeet':
        return 'modal-anim-sangeet';
      default:
        return 'modal-anim-praman';
    }
  };

  const getModalOverlayAnimationClass = (id: string) => {
    switch (id) {
      case 'praman-rag':
        return 'modal-overlay-praman';
      case 'sentinellake':
        return 'modal-overlay-sentinel';
      case 'noc-pulse-sentinel':
        return 'modal-overlay-noc';
      case 'neural-network-visualizer':
        return 'modal-overlay-neural';
      case 'sangeet':
        return 'modal-overlay-sangeet';
      default:
        return 'modal-overlay-praman';
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#08111a]/82 backdrop-blur-md ${getModalOverlayAnimationClass(
        project.id
      )}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#111827]/96 text-white border border-white/20 rounded-2xl shadow-2xl ${getModalAnimationClass(
          project.id
        )}`}
        onClick={handleCardClick}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1e0402] border-b border-white/15">
          <img
            src={media.src}
            alt={media.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="project-modal-close absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="text-[12px] tracking-[0.14em] uppercase text-white/55 mb-2">
            {project.category} {'·'} {project.period} {'·'} {project.metric}
          </div>

          <h3
            id="project-modal-title"
            className="text-[28px] sm:text-[34px] font-medium tracking-tight leading-tight text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {project.title}
          </h3>
          <p className="text-[16px] text-white/75 mt-1 mb-5">{project.subtitle}</p>

          <p className="text-[15px] sm:text-[16px] leading-relaxed text-white/85 mb-6">
            {project.summary}
          </p>

          <div className="border-t border-white/10 pt-5 mb-6">
            <h4 className="text-[12px] uppercase tracking-[0.14em] text-white/50 mb-3">
              Engineering Highlights
            </h4>
            <ul className="space-y-2.5">
              {project.highlights.map((point) => (
                <li
                  key={point}
                  className="text-[14px] sm:text-[15px] leading-relaxed text-white/80 flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 w-1.5 h-1.5 shrink-0 bg-[#d9261c]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-5 mb-6">
            <h4 className="text-[12px] uppercase tracking-[0.14em] text-white/50 mb-2">
              Stack & Tooling
            </h4>
            <p className="text-[14px] text-white/75 leading-relaxed">
              {project.stack.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {project.links.map((link, index) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  index === 0
                    ? 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-[14px] font-medium hover:bg-white/85 transition-colors duration-200'
                    : 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-white text-[14px] hover:border-white hover:bg-white/10 transition-colors duration-200'
                }
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
