import type { CSSProperties } from 'react';
import { getAllSkills, PORTFOLIO_PROFILE, SKILL_GROUPS } from '../data/portfolioData';

const ALL_SKILLS = getAllSkills();
const MARQUEE_SPLIT_INDEX = Math.ceil(ALL_SKILLS.length / 2);
const SKILL_MARQUEE_ROWS = [
  { id: 'row-forward', items: ALL_SKILLS.slice(0, MARQUEE_SPLIT_INDEX), reverse: false },
  { id: 'row-reverse', items: ALL_SKILLS.slice(MARQUEE_SPLIT_INDEX), reverse: true },
] as const;

export function PortfolioSection() {
  return (
    <div
      id="portfolio"
      data-testid="skills-section"
      aria-label="Skills and Technical Capabilities"
      className="relative w-full min-h-screen bg-gradient-to-b from-[#9f120a] via-[#8f1008] to-[#740b05] text-white flex flex-col justify-center"
    >
      <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 md:px-10 pt-24 sm:pt-28 pb-16 sm:pb-20 space-y-10 sm:space-y-12">
        {/* Clean Skills Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="text-[12px] tracking-[0.2em] uppercase text-white/80 font-medium">
              03 · Skills
            </div>
            <h2
              className="skills-heading-whip text-[34px] sm:text-[46px] lg:text-[52px] tracking-tight font-medium text-white leading-[1.06] drop-shadow-[0_2px_14px_rgba(64,6,3,0.28)]"
              style={{ fontFamily: 'var(--font-heading)', textWrap: 'balance' }}
            >
              Core Engineering &amp; 3D Stack
            </h2>
          </div>
          <p className="text-[13.5px] sm:text-[14.5px] text-white/78 max-w-md leading-relaxed">
            Spanning backend APIs, cloud &amp; ITIL infrastructure, distributed data &amp; grounded RAG
            systems, and real-time 3D craft.
          </p>
        </div>

        {/* Clean 4-Domain Technical Skills Grid */}
        <div
          aria-label="Technical skill domains"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pt-6 border-t border-white/20"
        >
          {SKILL_GROUPS.map((group, idx) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  className="text-[14px] font-semibold text-white tracking-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {group.label}
                </h3>
                <span className="text-[11px] tabular-nums text-white/60">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-white/82">
                {group.items.join(' · ')}
              </p>
            </div>
          ))}
        </div>

        {/* Verified Engineering Proof Strip */}
        <div
          aria-label="Key engineering metrics"
          className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-white/20"
        >
          {PORTFOLIO_PROFILE.metrics.map((metric) => (
            <div key={metric.label} className="space-y-1">
              <div
                className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-white tabular-nums"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {metric.value}
              </div>
              <div className="text-[12.5px] font-medium text-white/90">{metric.label}</div>
              <div className="text-[11.5px] text-white/68">{metric.detail}</div>
            </div>
          ))}
        </div>

        {/* Smooth 1.5x Faster Infinite Skills Text Marquee */}
        <div
          aria-label="Core skills marquee"
          data-testid="about-skills-marquee"
          className="about-skills-marquee-wrap pt-2"
        >
          <div className="about-skills-marquee-viewport space-y-2">
            {SKILL_MARQUEE_ROWS.map((row) => (
              <div
                key={row.id}
                className={`about-skills-marquee-track ${row.reverse ? 'is-reverse' : ''}`}
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    aria-hidden={copyIdx === 1}
                    className="about-skills-marquee-group"
                  >
                    {row.items.map((skill, skillIdx) => (
                      <span key={`${row.id}-${copyIdx}-${skill}`} className="about-skills-marquee-item">
                        <span
                          className="about-skills-marquee-text"
                          style={
                            {
                              '--whip-delay': `${(skillIdx % 8) * -0.72}s`,
                            } as CSSProperties
                          }
                        >
                          {skill}
                        </span>
                        <span aria-hidden="true" className="about-skills-marquee-sep">
                          /
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
