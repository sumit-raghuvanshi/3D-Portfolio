import { ArrowDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACTION_PILLS, type AgencyPanelId } from '../data/agencyContent';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { useTypewriter } from '../hooks/useTypewriter';

const HERO_PROMPT_TEXT =
  'Glad you stopped in. Good taste tends to find us. Now, what are we building?';
const CONTACT_EMAIL = PORTFOLIO_PROFILE.email;

interface HeroSectionProps {
  onSelectPanel: (panelId: AgencyPanelId) => void;
  onOpenSelectedWork: () => void;
}

export function HeroSection({ onSelectPanel, onOpenSelectedWork }: HeroSectionProps) {
  const { displayed, done } = useTypewriter(HERO_PROMPT_TEXT, 38, 600);
  const [introVisible, setIntroVisible] = useState(false);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const introTimer = setTimeout(() => {
      setIntroVisible(true);
    }, 80);
    const pillsTimer = setTimeout(() => {
      setPillsVisible(true);
    }, 400);
    return () => {
      clearTimeout(introTimer);
      clearTimeout(pillsTimer);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = CONTACT_EMAIL;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <main className="hero-mobile-viewport viewport-height relative z-[1] flex flex-col justify-end pb-14 sm:pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden">
      <h1 className="sr-only">
        Sumit Raghuvanshi — Engineering Portfolio &amp; Systems Showcase
      </h1>
      <div className="hero-mobile-copy max-w-xl relative z-10">
        {/* 1. Blurred intro label */}
        <p
          aria-hidden="true"
          className="hero-mobile-intro pointer-events-none select-none mb-5 sm:mb-6"
          style={{
            lineHeight: 1.3,
            fontWeight: 400,
            color: '#fff',
            filter: 'blur(4px)',
            opacity: introVisible ? 1 : 0,
            transform: introVisible ? 'translateY(0)' : 'translateY(8px)',
            transition:
              'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          Sumit Raghuvanshi
          <br />
          Engineering Portfolio &amp; Systems Showcase
        </p>

        {/* 2. Typewriter text */}
        <p
          aria-label={HERO_PROMPT_TEXT}
          className="hero-mobile-prompt text-white mb-5 sm:mb-6 drop-shadow-[0_1px_12px_rgba(0,0,0,0.28)]"
          style={{
            lineHeight: 1.35,
            fontWeight: 400,
            minHeight: '54px',
            opacity: introVisible ? 1 : 0,
            transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {displayed}
          {!done && (
            <span
              aria-hidden="true"
              className="inline-block w-[2px] h-[1.1em] bg-white align-middle ml-[2px] animate-blink"
            />
          )}
        </p>

        {/* 3. Action pill buttons */}
        <div
          className="hero-mobile-pills flex flex-wrap gap-y-1"
          style={{
            opacity: pillsVisible ? 1 : 0,
            transform: pillsVisible ? 'translateY(0)' : 'translateY(8px)',
            transition:
              'opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1), transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {ACTION_PILLS.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => onSelectPanel(pill.id)}
              className={`hero-mobile-pill inline-flex items-center justify-center rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap transition-colors duration-250 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                pill.id === 'pitch'
                  ? 'hero-mobile-pill-primary'
                  : 'hero-mobile-pill-secondary'
              }`}
            >
              {pill.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${CONTACT_EMAIL}`}
            className="hero-mobile-email hero-mobile-pill-secondary inline-flex items-center justify-center gap-2 sm:gap-3 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-250 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <span>
              {copied ? 'Copied: ' : 'Reach us: '}
              <span className="underline underline-offset-1">{CONTACT_EMAIL}</span>
            </span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
              <path d="M8 4V2.5A1 1 0 0 0 7 1.5H2.5A1 1 0 0 0 1.5 2.5V7A1 1 0 0 0 2.5 8H4" />
            </svg>
          </button>
        </div>

        <span className="sr-only" aria-live="polite">
          {copied ? `Copied ${CONTACT_EMAIL} to clipboard` : ''}
        </span>
      </div>

      <a
        href="#projects"
        onClick={(e) => {
          e.preventDefault();
          onOpenSelectedWork();
        }}
        aria-label="Scroll to Selected Work projects"
        className="hero-mobile-scroll absolute bottom-4 right-5 sm:bottom-8 sm:right-8 z-10 inline-flex items-center gap-2 text-[12px] sm:text-[13px] tracking-[0.06em] normal-case text-white/80 hover:text-white transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
        style={{
          opacity: pillsVisible ? 1 : 0,
          transform: pillsVisible ? 'translateY(0)' : 'translateY(6px)',
          transition:
            'opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1), transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <span>Selected Work · Scroll</span>
        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
      </a>
    </main>
  );
}
