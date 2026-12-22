import { ArrowRight } from 'lucide-react';
import { GameItem, GenreInfo } from '../types/gaming';
import { GameCard } from './GameCard';

interface GenreSectionProps {
  genre: GenreInfo;
  index: number;
  games: GameItem[];
  favorites: Set<string>;
  onPlay: (game: GameItem) => void;
  onViewDetails: (game: GameItem) => void;
  onToggleFavorite: (gameId: string) => void;
  onExploreGenre: (category: GenreInfo['category']) => void;
}

export function GenreSection({
  genre,
  index,
  games,
  favorites,
  onPlay,
  onViewDetails,
  onToggleFavorite,
  onExploreGenre,
}: GenreSectionProps) {
  const isAlternate = index % 2 === 1;
  const flagship = games[0];
  const companion = games[1];

  return (
    <section
      id={genre.sectionId}
      className={`border-t border-white/8 py-16 sm:py-20 ${
        isAlternate ? 'bg-[#0C0C10]' : 'bg-[#08080A]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section header */}
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#FF3B47]">
              0{index + 1}. {genre.tagline}
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-wide text-white sm:text-4xl">
              {genre.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              {genre.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onExploreGenre(genre.category)}
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-zinc-300 transition-colors hover:text-[#FF3B47] md:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            Filter in All Games
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Asymmetric editorial grid (flagship spans wider) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {flagship && (
            <div className={`lg:col-span-7 ${isAlternate ? 'lg:order-2' : 'lg:order-1'}`}>
              <GameCard
                game={flagship}
                isFavorite={favorites.has(flagship.id)}
                onPlay={onPlay}
                onViewDetails={onViewDetails}
                onToggleFavorite={onToggleFavorite}
              />
            </div>
          )}
          {companion && (
            <div className={`lg:col-span-5 ${isAlternate ? 'lg:order-1' : 'lg:order-2'}`}>
              <GameCard
                game={companion}
                isFavorite={favorites.has(companion.id)}
                onPlay={onPlay}
                onViewDetails={onViewDetails}
                onToggleFavorite={onToggleFavorite}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
