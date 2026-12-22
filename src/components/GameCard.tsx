import { Heart, Play } from 'lucide-react';
import { GameItem } from '../types/gaming';
import { GameImage } from './GameImage';

interface GameCardProps {
  game: GameItem;
  isFavorite: boolean;
  onPlay: (game: GameItem) => void;
  onViewDetails: (game: GameItem) => void;
  onToggleFavorite: (gameId: string) => void;
  featuredWide?: boolean;
}

export function GameCard({
  game,
  isFavorite,
  onPlay,
  onViewDetails,
  onToggleFavorite,
  featuredWide = false,
}: GameCardProps) {
  return (
    <article
      className={`card-rim-glow group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121216] ${
        featuredWide ? 'lg:flex-row' : ''
      }`}
    >
      {/* Image container */}
      <div
        className={`relative overflow-hidden bg-[#0B0B0F] ${
          featuredWide
            ? 'aspect-[4/3] w-full lg:aspect-auto lg:w-[56%]'
            : 'aspect-[4/3] w-full'
        }`}
      >
        <GameImage
          game={game}
          className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121216]/90 via-transparent to-black/25" />

        {/* Favorite bookmark control */}
        <button
          type="button"
          onClick={() => onToggleFavorite(game.id)}
          aria-label={isFavorite ? `Remove ${game.title} from saved games` : `Save ${game.title}`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/55 text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#E50914] hover:text-white cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
        </button>
      </div>

      {/* Card body */}
      <div className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${featuredWide ? 'lg:p-8' : ''}`}>
        <div>
          <p className="text-xs font-medium text-zinc-400">
            <span className="text-[#FF3B47]">{game.category}</span>
            <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-zinc-300">{game.rating.toFixed(1)}</span>
            <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{game.playersLabel} Plays</span>
          </p>

          <h3
            className={`mt-2 font-display font-bold tracking-wide text-white transition-colors group-hover:text-[#FF3B47] ${
              featuredWide ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
          >
            {game.title}
          </h3>

          <p
            className={`mt-2 text-sm leading-relaxed text-zinc-400 ${
              featuredWide ? 'max-w-lg sm:text-[15px]' : 'line-clamp-2'
            }`}
          >
            {featuredWide ? game.fullDescription : game.shortDescription}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="glow-red-hover inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-xs font-semibold tracking-wide text-white whitespace-nowrap hover:bg-[#FF1E2B] sm:flex-none sm:px-5 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play Now
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(game)}
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-white/14 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:border-white/30 hover:bg-white/[0.07] hover:text-white sm:flex-none sm:px-5 cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
