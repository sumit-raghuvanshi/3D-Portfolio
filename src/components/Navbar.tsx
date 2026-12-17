import { Fragment, useEffect, useState } from 'react';
import { NAV_ITEMS, type AgencyPanelId } from '../data/agencyContent';
import { getRoutePathname, type AppRoute } from '../utils/navigation';

interface NavbarProps {
  activeRoute: AppRoute;
  theme?: 'crimson' | 'paper' | 'obsidian';
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onSelectPanel: (panelId: AgencyPanelId) => void;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onResetHome: () => void;
}

export function Navbar({
  activeRoute,
  theme = 'crimson',
  mobileMenuOpen,
  onToggleMobileMenu,
  onSelectPanel,
  onNavigate,
  onResetHome,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: 'projects' | 'experience' | 'skills' | 'about') => {
    if (mobileMenuOpen) {
      onToggleMobileMenu();
    }
    onNavigate(id, id);
  };

  const handleContactClick = () => {
    if (mobileMenuOpen) {
      onToggleMobileMenu();
    }
    onSelectPanel('contact');
  };

  const isNavItemActive = (id: 'projects' | 'experience' | 'skills' | 'about') => {
    return activeRoute === id;
  };

  const getItemHref = (id: 'projects' | 'experience' | 'skills' | 'about') => {
    return getRoutePathname(id);
  };

  const isPaper = theme === 'paper' && !mobileMenuOpen;
  const isObsidian = theme === 'obsidian' && !mobileMenuOpen;

  return (
    <>
      <header
        data-testid="site-navbar"
        data-theme={isPaper ? 'paper' : isObsidian ? 'obsidian' : 'crimson'}
        className={`fixed top-0 left-0 right-0 z-50 w-full px-5 sm:px-8 py-4 sm:py-5 flex justify-between items-center transition-colors duration-150 ${
          isPaper
            ? 'bg-[#ECE8E0]/88 text-[#141414] backdrop-blur-md border-b border-black/10'
            : isObsidian
            ? 'bg-[#0B0F19]/88 text-white backdrop-blur-md border-b border-white/15'
            : scrolled || activeRoute !== 'home'
            ? 'bg-[#7a0d07]/82 text-white backdrop-blur-md border-b border-white/15'
            : 'text-white'
        }`}
      >
        {/* Logo (left) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onResetHome();
            onNavigate('home', 'top');
          }}
          className={`group flex items-center gap-2.5 sm:gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 ${
            isPaper ? 'focus-visible:outline-[#1F3FB0]' : 'focus-visible:outline-white'
          }`}
        >
          <span
            className={`text-[19px] sm:text-[23px] lg:text-[25px] tracking-tight whitespace-nowrap ${
              isPaper ? 'text-[#141414]' : 'text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)]'
            }`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Sumit Raghuvanshi
          </span>
          <span
            aria-hidden="true"
            className={`inline-block text-[22px] sm:text-[26px] lg:text-[28px] select-none leading-none transition-transform duration-500 ease-out group-hover:rotate-45 ${
              isPaper ? 'text-[#1F3FB0]' : 'text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)]'
            }`}
            style={{ letterSpacing: '-0.02em' }}
          >
            {'\u2733\uFE0E'}
          </span>
        </a>

        {/* Desktop nav links (center, hidden below md) */}
        <nav
          aria-label="Primary"
          className={`hidden md:flex flex-row items-center gap-3.5 px-5 py-1.5 rounded-full backdrop-blur-md text-[15px] lg:text-[17px] ${
            isPaper
              ? 'border border-black/12 bg-black/[0.04] text-[#141414]'
              : 'border border-white/15 bg-white/[0.06] text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)]'
          }`}
        >
          {NAV_ITEMS.map((item, index) => {
            const active = isNavItemActive(item.id);
            return (
              <Fragment key={item.id}>
                <a
                  href={getItemHref(item.id)}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`transition-opacity duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    isPaper
                      ? `focus-visible:outline-[#1F3FB0] ${
                          active
                            ? 'text-[#1F3FB0] font-semibold underline underline-offset-4'
                            : 'text-[#141414]/72 hover:text-[#141414]'
                        }`
                      : `focus-visible:outline-white ${
                          active ? 'text-white underline underline-offset-4' : 'text-white/80 hover:text-white'
                        }`
                  }`}
                >
                  {item.label}
                </a>
                {index < NAV_ITEMS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`select-none ${isPaper ? 'text-black/25' : 'text-white/35'}`}
                  >
                    ·
                  </span>
                )}
              </Fragment>
            );
          })}
        </nav>

        {/* Desktop CTA (right, hidden below md) */}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            handleContactClick();
          }}
          className={`hidden md:inline-flex items-center px-4 py-1.5 rounded-full text-[15px] lg:text-[16px] transition-all duration-300 ease-out whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 ${
            isPaper
              ? 'border border-[#1F3FB0]/45 text-[#1F3FB0] hover:bg-[#1F3FB0] hover:text-white focus-visible:outline-[#1F3FB0]'
              : 'border border-white/35 text-white hover:bg-white hover:text-black drop-shadow-[0_1px_8px_rgba(0,0,0,0.2)] focus-visible:outline-white'
          }`}
        >
          Get in touch
        </a>

        {/* Mobile hamburger (visible below md) */}
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden relative z-10 flex flex-col justify-center items-center gap-[5px] w-11 h-11 -mr-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          <span
            className={`block w-6 h-[2px] transition-all duration-300 ease-out ${
              isPaper ? 'bg-[#141414]' : 'bg-white'
            } ${mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`}
          />
          <span
            className={`block w-6 h-[2px] transition-all duration-300 ease-out ${
              isPaper ? 'bg-[#141414]' : 'bg-white'
            } ${mobileMenuOpen ? 'opacity-0' : ''}`}
          />
          <span
            className={`block w-6 h-[2px] transition-all duration-300 ease-out ${
              isPaper ? 'bg-[#141414]' : 'bg-white'
            } ${mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}
          />
        </button>
      </header>

      {/* Mobile overlay (z-index: 49, just beneath header toggle) */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-[49] bg-[#6e0b05]/94 backdrop-blur-md flex flex-col justify-center items-start px-8 gap-8 md:hidden transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ pointerEvents: mobileMenuOpen ? 'auto' : 'none' }}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col items-start gap-8">
          <a
            href="/"
            tabIndex={mobileMenuOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              if (mobileMenuOpen) {
                onToggleMobileMenu();
              }
              onNavigate('home', 'top');
            }}
            className="text-[32px] font-medium text-white hover:opacity-65 transition-opacity duration-300 ease-out"
          >
            Home
          </a>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={getItemHref(item.id)}
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
              className="text-[32px] font-medium text-white hover:opacity-65 transition-opacity duration-300 ease-out"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            tabIndex={mobileMenuOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleContactClick();
            }}
            className="text-[32px] font-medium text-white underline underline-offset-4 hover:opacity-65 transition-opacity duration-300 ease-out"
          >
            Get in touch
          </a>
        </nav>
      </div>
    </>
  );
}
