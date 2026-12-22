export type GameCategory =
  | 'Action'
  | 'Adventure'
  | 'Horror'
  | 'Racing'
  | 'Shooting';

export type FilterCategory = 'All' | GameCategory;

export type PlayableMode = 'slash' | 'relic' | 'horror' | 'race' | 'shoot';

export type ArtworkVariant =
  | 'iron-striker'
  | 'ember-hollow'
  | 'hollow-signal'
  | 'night-circuit'
  | 'zero-corridor';

export type SortOption = 'featured' | 'rating' | 'players' | 'title';

export interface GameItem {
  id: string;
  title: string;
  category: GameCategory;
  shortDescription: string;
  fullDescription: string;
  image?: string;
  artworkVariant?: ArtworkVariant;
  featured?: boolean;
  trending?: boolean;
  rating: number;
  playersCount: number;
  playersLabel: string;
  releaseYear: string;
  difficulty: 'Standard' | 'Challenging' | 'Hardcore';
  modeLabel: string;
  playMode: PlayableMode;
  difficultyScale: number;
  accentTone: string;
  controls: { key: string; action: string }[];
  features: string[];
  objective: string;
}

export interface GenreInfo {
  category: GameCategory;
  sectionId: string;
  title: string;
  tagline: string;
  description: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  topic: string;
  message: string;
}
