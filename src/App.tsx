import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FEATURED_GAME,
  GAMES,
  GENRE_SECTIONS,
  HERO_IMAGE,
  TRENDING_GAMES,
} from './data/games';
import { FilterCategory, GameCategory, GameItem, SortOption } from './types/gaming';
import { Navbar } from './components/Navbar';
import { GameCard } from './components/GameCard';
import { GenreSection } from './components/GenreSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GameDetailModal } from './components/GameDetailModal';
import { ArcadeModal } from './components/ArcadeModal';
import { OpeningAuthGate } from './components/OpeningAuthGate';
import { sound } from './utils/sound';

const FAVORITES_KEY = 'dani-gaming-favorites-v1';
const SCORES_KEY = 'dani-gaming-highscores-v1';

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'All', label: 'All Games' },
  { value: 'Action', label: 'Action' },
  { value: 'Adventure', label: 'Adventure' },
  { value: 'Horror', label: 'Horror' },
  { value: 'Racing', label: 'Racing' },
  { value: 'Shooting', label: 'Shooting' },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [selectedDetail, setSelectedDetail] = useState<GameItem | null>(null);
  const [playingGame, setPlayingGame] = useState<GameItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<string>('home');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);

  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore storage errors
    }
    return new Set<string>();
  });

  const [highScores, setHighScores] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(SCORES_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(SCORES_KEY, JSON.stringify(highScores));
    } catch {
      // ignore
    }
  }, [highScores]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const modalOpen = Boolean(selectedDetail || playingGame);
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedDetail, playingGame]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const handleAuthenticated = useCallback(
    (email: string) => {
      setUserEmail(email);
      setActiveView('home');
      setJustUnlocked(true);
      showToast(`Welcome to DANI GAMING CENTER, ${email}`);
    },
    [showToast]
  );

  const handleSignOut = useCallback(() => {
    setUserEmail(null);
    setActiveView('home');
    setJustUnlocked(false);
    setPlayingGame(null);
    setSelectedDetail(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    setActiveView(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleFavorite = useCallback((gameId: string) => {
    sound.click();
    setFavorites((prev) => {
      const next = new Set(prev);
      const target = GAMES.find((g) => g.id === gameId);
      if (next.has(gameId)) {
        next.delete(gameId);
        if (target) showToast(`Removed ${target.title} from saved games`);
      } else {
        next.add(gameId);
        if (target) showToast(`Saved ${target.title}`);
      }
      return next;
    });
  }, [showToast]);

  const handleHighScore = useCallback((gameId: string, score: number) => {
    setHighScores((prev) => {
      if ((prev[gameId] || 0) >= score) return prev;
      return { ...prev, [gameId]: score };
    });
  }, []);

  const handlePlay = useCallback((game: GameItem) => {
    sound.click();
    setPlayingGame(game);
  }, []);

  const handleExploreGenre = useCallback(
    (category: GameCategory) => {
      setActiveCategory(category);
      setOnlySaved(false);
      setSearchQuery('');
      handleNavigate('all-games');
    },
    [handleNavigate]
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('All');
    setOnlySaved(false);
    setSortBy('featured');
  }, []);

  const handleSocialClick = useCallback(
    (message: string) => {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        const handlePart = message.split(': ')[1] || '';
        if (handlePart) {
          navigator.clipboard.writeText(handlePart).catch(() => {});
        }
      }
      showToast(message);
    },
    [showToast]
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = GAMES.filter((game) => {
      if (activeCategory !== 'All' && game.category !== activeCategory) return false;
      if (onlySaved && !favorites.has(game.id)) return false;
      if (q) {
        const haystack = `${game.title} ${game.category} ${game.shortDescription} ${game.modeLabel}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'players') return b.playersCount - a.playersCount;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || Number(Boolean(b.trending)) - Number(Boolean(a.trending));
    });

    return list;
  }, [activeCategory, favorites, onlySaved, searchQuery, sortBy]);

  const secondaryTrending = useMemo(
    () => TRENDING_GAMES.filter((g) => g.id !== FEATURED_GAME.id).slice(0, 3),
    []
  );

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F4F6]">
      {!userEmail && (
        <OpeningAuthGate onAuthenticated={handleAuthenticated} />
      )}

      {userEmail && (
        <div className={justUnlocked ? 'animate-hero-unlock' : ''}>
          <Navbar
            activeView={activeView}
            onPlayNow={() => handlePlay(FEATURED_GAME)}
            onNavigate={handleNavigate}
          />

          <main>
        {/* ===== 1. HOME — PURE FULL-SCREEN BACKGROUND & BRAND NAME ONLY ===== */}
        {activeView === 'home' && (
          <section
            id="home"
            aria-label="Home"
            className="relative flex min-h-screen w-full items-center justify-center overflow-hidden pt-[68px]"
          >
            <img
              src={HERO_IMAGE}
              alt="DANI GAMING CENTER arena background"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A]/80 via-[#08080A]/35 to-[#08080A]/65" />

            <div className="animate-auth-enter relative z-10 px-6 text-center">
              <h1
                className="font-display font-extrabold tracking-[0.08em] text-white text-balance drop-shadow-[0_8px_32px_rgba(0,0,0,0.85)]"
                style={{ fontSize: 'clamp(3rem, 8vw, 6.2rem)' }}
              >
                DANI <span className="text-[#E50914] text-glow-red">GAMING</span> CENTER
              </h1>
            </div>
          </section>
        )}

        {/* ===== FEATURED & ALL GAMES VIEW (opened when user clicks All Games) ===== */}
        {activeView === 'all-games' && (
          <div className="animate-hero-unlock pt-[68px]">
            <section className="bg-[#0A0A0E] py-14 sm:py-16">
              <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#FF3B47]">Spotlight</p>
                    <h2 className="mt-1 font-display text-3xl font-extrabold tracking-wide text-white sm:text-4xl">
                      Featured & Trending
                    </h2>
                  </div>
                  <p className="text-sm text-zinc-400">
                    Handpicked highlights drawing the most action right now.
                  </p>
                </div>

                <div className="space-y-6">
                  <GameCard
                    game={FEATURED_GAME}
                    isFavorite={favorites.has(FEATURED_GAME.id)}
                    onPlay={handlePlay}
                    onViewDetails={setSelectedDetail}
                    onToggleFavorite={handleToggleFavorite}
                    featuredWide
                  />

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {secondaryTrending.map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        isFavorite={favorites.has(game.id)}
                        onPlay={handlePlay}
                        onViewDetails={setSelectedDetail}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>

        {/* ===== 2. ALL GAMES (SEARCH & FILTERS) ===== */}
        <section
          id="all-games"
          className="border-t border-white/10 bg-[#08080A] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-[#FF3B47]">Full Library</p>
                <h2 className="mt-1 font-display text-3xl font-extrabold tracking-wide text-white sm:text-4xl">
                  All Games
                </h2>
              </div>
              <p className="text-sm text-zinc-400">
                Showing{' '}
                <span className="font-mono tabular-nums text-white">{filteredGames.length}</span>{' '}
                of{' '}
                <span className="font-mono tabular-nums text-white">{GAMES.length}</span> titles
              </p>
            </div>

            {/* Search & filter bar */}
            <div className="mt-8 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#111115] p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search games by title, genre, or mode..."
                    aria-label="Search games"
                    className="w-full rounded-lg border border-white/10 bg-[#0A0A0D] py-2.5 pl-10 pr-10 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Sort selector + Saved toggle */}
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0A0A0D] px-3 py-2 text-xs text-zinc-400">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3B47]" />
                    <label htmlFor="sort-games" className="sr-only">
                      Sort games
                    </label>
                    <select
                      id="sort-games"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
                    >
                      <option value="featured" className="bg-[#121216]">Featured</option>
                      <option value="rating" className="bg-[#121216]">Highest Rated</option>
                      <option value="players" className="bg-[#121216]">Most Played</option>
                      <option value="title" className="bg-[#121216]">Title A–Z</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnlySaved((prev) => !prev)}
                    aria-pressed={onlySaved}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      onlySaved
                        ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                        : 'border-white/10 bg-[#0A0A0D] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${onlySaved ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
                    Saved ({favorites.size})
                  </button>
                </div>
              </div>

              {/* Category filter buttons */}
              <div className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                {FILTER_OPTIONS.map((opt) => {
                  const active = activeCategory === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setActiveCategory(opt.value)}
                      aria-pressed={active}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.4)]'
                          : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results grid or empty state */}
            {filteredGames.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite={favorites.has(game.id)}
                    onPlay={handlePlay}
                    onViewDetails={setSelectedDetail}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#111115] px-6 py-16 text-center">
                <p className="font-display text-2xl font-bold text-white">
                  No matching games found
                </p>
                <p className="mt-2 max-w-md text-sm text-zinc-400">
                  {onlySaved
                    ? 'You have not saved any games matching this filter yet. Click the heart icon on any card to bookmark it.'
                    : 'Try another keyword or clear your active category filter to explore the full library.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#FF1E2B] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </section>

          </div>
        )}

        {/* ===== 3–7. DEDICATED GENRE VIEWS ===== */}
        {GENRE_SECTIONS.filter((g) => g.sectionId === activeView).map((genre, idx) => (
          <div key={genre.sectionId} className="animate-hero-unlock pt-[68px]">
            <GenreSection
              genre={genre}
              index={idx}
              games={GAMES.filter((g) => g.category === genre.category)}
              favorites={favorites}
              onPlay={handlePlay}
              onViewDetails={setSelectedDetail}
              onToggleFavorite={handleToggleFavorite}
              onExploreGenre={handleExploreGenre}
            />
          </div>
        ))}

        {/* ===== 8. ABOUT US VIEW ===== */}
        {activeView === 'about-us' && (
          <div className="animate-hero-unlock pt-[68px]">
            <AboutSection />
          </div>
        )}

        {/* ===== 9. CONTACT US VIEW ===== */}
        {activeView === 'contact-us' && (
          <div className="animate-hero-unlock pt-[68px]">
            <ContactSection onNotify={showToast} />
          </div>
        )}
      </main>

          <Footer
            onNavigate={handleNavigate}
            onSocialClick={handleSocialClick}
            userEmail={userEmail}
            onSignOut={handleSignOut}
          />

          {/* Modals */}
          <GameDetailModal
            game={selectedDetail}
            highScore={selectedDetail ? highScores[selectedDetail.id] || 0 : 0}
            isFavorite={selectedDetail ? favorites.has(selectedDetail.id) : false}
            onClose={() => setSelectedDetail(null)}
            onPlay={handlePlay}
            onToggleFavorite={handleToggleFavorite}
          />

          <ArcadeModal
            game={playingGame}
            highScore={playingGame ? highScores[playingGame.id] || 0 : 0}
            onClose={() => setPlayingGame(null)}
            onHighScore={handleHighScore}
          />
        </div>
      )}

      {/* Subtle Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#E50914]/50 bg-[#14141A]/95 px-4 py-2.5 text-xs font-medium text-white shadow-xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
