import { useEffect } from 'react';
import { X, Play, Heart, Trophy, Keyboard, Check } from 'lucide-react';
import { GameItem } from '../types/gaming';
import { GameImage } from './GameImage';

interface GameDetailModalProps {
  game: GameItem | null;
  highScore: number;
  isFavorite: boolean;
  onClose: () => void;
  onPlay: (game: GameItem) => void;
  onToggleFavorite: (gameId: string) => void;
}

export function GameDetailModal({
  game,
  highScore,
  isFavorite,
  onClose,
  onPlay,
  onToggleFavorite,
}: GameDetailModalProps) {
  useEffect(() => {
    if (!game) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.title} details`}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/10 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-[#E50914] cursor-pointer"
          aria-label="Close details"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Hero banner */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A0A0D]">
          <GameImage game={game} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111115] via-[#111115]/35 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#FF3B47]">
                {game.category}
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                {game.modeLabel}
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                {game.releaseYear}
              </p>
              <h2 className="mt-1 font-display text-4xl font-extrabold tracking-wide text-white sm:text-5xl">
                {game.title}
              </h2>
            </div>
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <span className="font-mono tabular-nums text-white">{game.rating.toFixed(1)} / 5</span>
              <span className="text-zinc-600" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{game.playersLabel} Plays</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-7 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPlay(game);
              }}
              className="glow-red glow-red-hover inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#FF1E2B] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Now
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(game.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-[#E50914]/60 bg-[#E50914]/15 text-white'
                  : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-white/30 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
              {isFavorite ? 'Saved' : 'Save Game'}
            </button>
            <div className="ml-auto flex items-center gap-2 text-xs text-zinc-400">
              <Trophy className="h-4 w-4 text-[#FF3B47]" />
              <span>Your Best</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-white">
                {highScore.toLocaleString()}
              </span>
            </div>
          </div>

          <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-300">
            {game.fullDescription}
          </p>

          <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-bold tracking-wide text-white">
                <Keyboard className="h-4 w-4 text-[#FF3B47]" />
                Controls
              </h3>
              <ul className="space-y-2.5">
                {game.controls.map((ctrl) => (
                  <li
                    key={ctrl.key}
                    className="flex items-center justify-between border-b border-white/6 pb-2 text-sm"
                  >
                    <span className="text-zinc-400">{ctrl.action}</span>
                    <span className="font-mono text-xs text-white">{ctrl.key}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-display text-xl font-bold tracking-wide text-white">
                Key Highlights
              </h3>
              <ul className="space-y-2.5">
                {game.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-4">
            <div>
              <p className="text-xs text-zinc-500">Genre</p>
              <p className="mt-0.5 font-medium text-white">{game.category}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Difficulty</p>
              <p className="mt-0.5 font-medium text-white">{game.difficulty}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Mode</p>
              <p className="mt-0.5 font-medium text-white">{game.modeLabel}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Format</p>
              <p className="mt-0.5 font-medium text-white">Instant Browser</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
