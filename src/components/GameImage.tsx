import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import { GameItem } from '../types/gaming';
import { SteelbookArtwork } from './SteelbookArtwork';

interface GameImageProps {
  game: GameItem;
  className?: string;
}

export function GameImage({ game, className = '' }: GameImageProps) {
  const [failed, setFailed] = useState(false);

  if (game.artworkVariant) {
    return (
      <div className={`relative overflow-hidden bg-[#111116] ${className}`}>
        <SteelbookArtwork variant={game.artworkVariant} title={game.title} />
      </div>
    );
  }

  if (failed || !game.image) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#1C0B0D] via-[#121216] to-[#0A0A0D] text-center ${className}`}
      >
        <Gamepad2 className="mb-2 h-8 w-8 text-[#E50914]/80" aria-hidden="true" />
        <span className="font-display text-lg font-bold tracking-wide text-white/90">
          {game.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={game.image}
      alt={`${game.title} — ${game.category} game artwork`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
