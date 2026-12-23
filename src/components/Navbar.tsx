import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { GENRE_SECTIONS } from '../data/games';

interface NavbarProps {
  activeView: string;
  onPlayNow: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({ activeView, onPlayNow, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCategoriesOpen(false);
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleLink = (sectionId: string) => {
    setCategoriesOpen(false);
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/10 bg-[#08080A]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[#08080A]/85 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="font-display text-xl font-extrabold tracking-[0.06em] text-white whitespace-nowrap shrink-0 sm:text-2xl"
        >
          DANI <span className="text-[#E50914]">GAMING</span> CENTER
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-zinc-300 md:flex"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLink('home');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              activeView === 'home' ? 'text-[#FF3B47] font-semibold' : ''
            }`}
          >
            Home
          </a>
          <a
            href="#all-games"
            onClick={(e) => {
              e.preventDefault();
              handleLink('all-games');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              activeView === 'all-games' ? 'text-[#FF3B47] font-semibold' : ''
            }`}
          >
            All Games
          </a>

          {/* Categories dropdown exposing all 5 genre sections */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer ${
                GENRE_SECTIONS.some((g) => g.sectionId === activeView)
                  ? 'text-[#FF3B47] font-semibold'
                  : ''
              }`}
            >
              Categories
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  categoriesOpen ? 'rotate-180 text-[#E50914]' : ''
                }`}
              />
            </button>
            {categoriesOpen && (
              <div className="absolute left-0 top-full mt-3 w-52 overflow-hidden rounded-lg border border-white/10 bg-[#121216]/98 py-1.5 shadow-2xl backdrop-blur-md">
                {GENRE_SECTIONS.map((genre) => (
                  <a
                    key={genre.sectionId}
                    href={`#${genre.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(genre.sectionId);
                    }}
                    className={`block px-4 py-2 text-sm transition-colors hover:bg-[#E50914]/15 hover:text-white ${
                      activeView === genre.sectionId
                        ? 'bg-[#E50914]/15 text-[#FF3B47] font-medium'
                        : 'text-zinc-300'
                    }`}
                  >
                    {genre.title}
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="#about-us"
            onClick={(e) => {
              e.preventDefault();
              handleLink('about-us');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              activeView === 'about-us' ? 'text-[#FF3B47] font-semibold' : ''
            }`}
          >
            About
          </a>
          <a
            href="#contact-us"
            onClick={(e) => {
              e.preventDefault();
              handleLink('contact-us');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              activeView === 'contact-us' ? 'text-[#FF3B47] font-semibold' : ''
            }`}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Primary CTA (+ mobile menu toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlayNow}
            className="glow-red glow-red-hover hidden rounded-lg bg-[#E50914] px-5 py-2 text-xs font-semibold tracking-wide text-white whitespace-nowrap shrink-0 hover:bg-[#FF1E2B] sm:inline-flex cursor-pointer"
          >
            Play Now
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white md:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer listing every section */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0B0F]/98 px-5 pb-6 pt-4 backdrop-blur-lg md:hidden">
          <nav aria-label="Mobile" className="flex flex-col space-y-1">
            {[
              { id: 'home', label: 'Home' },
              { id: 'all-games', label: 'All Games' },
              ...GENRE_SECTIONS.map((g) => ({ id: g.sectionId, label: g.title })),
              { id: 'about-us', label: 'About Us' },
              { id: 'contact-us', label: 'Contact Us' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.id);
                }}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/6 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onPlayNow();
            }}
            className="glow-red mt-4 w-full rounded-lg bg-[#E50914] px-5 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            Play Now
          </button>
        </div>
      )}
    </header>
  );
}
