import { GameItem, GenreInfo } from '../types/gaming';
import heroGamingArena from '../assets/images/hero_gaming_arena_1797875448052.jpg';
import gameActionBlade from '../assets/images/game_action_blade_1797875448990.jpg';
import gameAdventureRuins from '../assets/images/game_adventure_ruins_1797875448094.jpg';
import gameHorrorCorridor from '../assets/images/game_horror_corridor_1797875449612.jpg';
import gameRacingApex from '../assets/images/game_racing_apex_1797875451275.jpg';
import gameShootingBreach from '../assets/images/game_shooting_breach_1797875449458.jpg';

export const HERO_IMAGE = heroGamingArena;

export const GENRE_SECTIONS: GenreInfo[] = [
  {
    category: 'Action',
    sectionId: 'action-games',
    title: 'Action Games',
    tagline: 'Reflex combat & blade mastery',
    description:
      'High-tempo arena encounters built around crisp timing, chain combos, and relentless wave pressure.',
  },
  {
    category: 'Adventure',
    sectionId: 'adventure-games',
    title: 'Adventure Games',
    tagline: 'Ancient vaults & perilous descents',
    description:
      'Step into volcanic ruins and forgotten chambers where movement precision keeps you alive.',
  },
  {
    category: 'Horror',
    sectionId: 'horror-games',
    title: 'Horror Games',
    tagline: 'Light discipline & pure tension',
    description:
      'Tight corridors, fading flashlight batteries, and unseen threats closing in from the dark.',
  },
  {
    category: 'Racing',
    sectionId: 'racing-games',
    title: 'Racing Games',
    tagline: 'Midnight speed & rain-slick drift',
    description:
      'Push matte-black machines past the redline through flooded circuits and sudden highway traffic.',
  },
  {
    category: 'Shooting',
    sectionId: 'shooting-games',
    title: 'Shooting Games',
    tagline: 'Laser precision & breach tactics',
    description:
      'Lock onto armored threats, manage every magazine carefully, and hold your line under fire.',
  },
];

export const GAMES: GameItem[] = [
  {
    id: 'crimson-blade',
    title: 'Crimson Blade',
    category: 'Action',
    shortDescription:
      'Defend the rain-drenched rooftop arena by slicing incoming assault drones and chaining strike combos.',
    fullDescription:
      'Perched high above a storm-lit skyline, Crimson Blade drops you into an unforgiving survival clash. Move swiftly across the obsidian deck, slash hostile crimson drones before they breach your perimeter, and trigger sweeping dash strikes to keep your combo multiplier soaring.',
    image: gameActionBlade,
    featured: true,
    trending: true,
    rating: 4.9,
    playersCount: 142000,
    playersLabel: '142K',
    releaseYear: '2026',
    difficulty: 'Challenging',
    modeLabel: 'Arena Survival',
    playMode: 'slash',
    difficultyScale: 1,
    accentTone: '#E50914',
    controls: [
      { key: 'WASD / Arrows', action: 'Move Striker' },
      { key: 'Click / Space', action: 'Energy Slash' },
      { key: 'Shift', action: 'Quick Dash' },
    ],
    features: [
      'Dynamic combo multiplier with spark physics',
      'Escalating drone wave speed and flanking patterns',
      'Synthesized blade impact audio feedback',
    ],
    objective: 'Eliminate drones before they impact your core and chase your highest combo score.',
  },
  {
    id: 'redline-apex',
    title: 'Redline Apex',
    category: 'Racing',
    shortDescription:
      'Tear through a flooded midnight switchback at lethal speeds, threading traffic and hitting nitro strips.',
    fullDescription:
      'Rain hammers the tarmac as you strap into an aerodynamic matte-black hypercar. Slide cleanly between dark asphalt lanes, dodge heavy blockade rigs and cruisers, collect glowing crimson boost chevrons, and drive your speed indicator deeper into the redline.',
    image: gameRacingApex,
    featured: false,
    trending: true,
    rating: 4.8,
    playersCount: 118500,
    playersLabel: '118K',
    releaseYear: '2026',
    difficulty: 'Standard',
    modeLabel: 'Endless Highway',
    playMode: 'race',
    difficultyScale: 1,
    accentTone: '#FF2A3B',
    controls: [
      { key: 'A / D or Left / Right', action: 'Switch Lanes' },
      { key: 'W / Up / Space', action: 'Nitro Surge' },
      { key: 'Touch / Click Sides', action: 'Steer Left or Right' },
    ],
    features: [
      'Four-lane wet highway with rain streak parallax',
      'Speed ramp scaling with glowing taillight trails',
      'Boost strips that multiply distance points',
    ],
    objective: 'Cover as much distance as possible without colliding with oncoming highway obstacles.',
  },
  {
    id: 'vector-breach',
    title: 'Vector Breach',
    category: 'Shooting',
    shortDescription:
      'Clear a dark steel bunker with laser-sighted precision shots, armored drone takedowns, and crisp reloads.',
    fullDescription:
      'Visibility is low inside the underground foundry. Track tactical targets emerging from drifting smoke, land critical center-core shots for double points, watch your magazine count carefully, and slam in a fresh mag before the next wave closes the gap.',
    image: gameShootingBreach,
    featured: false,
    trending: true,
    rating: 4.9,
    playersCount: 129400,
    playersLabel: '129K',
    releaseYear: '2026',
    difficulty: 'Hardcore',
    modeLabel: 'Tactical Range',
    playMode: 'shoot',
    difficultyScale: 1,
    accentTone: '#E50914',
    controls: [
      { key: 'Mouse / Touch', action: 'Aim Laser Sight' },
      { key: 'Left Click / Tap', action: 'Fire Weapon' },
      { key: 'R', action: 'Reload Magazine' },
    ],
    features: [
      'Center-mass critical hit multiplier system',
      'Ten-round magazine pacing with quick reload',
      'Armored heavy targets requiring dual strikes',
    ],
    objective: 'Neutralize incoming tactical threats before they charge and drain your armor integrity.',
  },
  {
    id: 'obsidian-gate',
    title: 'Obsidian Gate',
    category: 'Adventure',
    shortDescription:
      'Venture past colossal basalt ruins to harvest crimson relics while outrunning collapsing magma traps.',
    fullDescription:
      'Beneath the ash clouds sits an ancient temple etched with molten cracks. Guide your lantern-bearer across treacherous chamber floors, gather glowing obsidian relics to unlock deeper descents, and slip past surging magma fissures and falling stone pillars.',
    image: gameAdventureRuins,
    featured: false,
    trending: true,
    rating: 4.8,
    playersCount: 94200,
    playersLabel: '94K',
    releaseYear: '2025',
    difficulty: 'Standard',
    modeLabel: 'Relic Descent',
    playMode: 'relic',
    difficultyScale: 1,
    accentTone: '#D91A22',
    controls: [
      { key: 'WASD / Arrows', action: 'Explore Chamber' },
      { key: 'Shift / Space', action: 'Quick Roll' },
      { key: 'Mouse Drag / Touch', action: 'Guide Lantern' },
    ],
    features: [
      'Chamber progression that increases treasure value',
      'Telegraphed basalt drops and ember sweepers',
      'Warm dynamic lantern halo illumination',
    ],
    objective: 'Collect glowing crimson relics across rising chamber depths without taking fatal hits.',
  },
  {
    id: 'black-ward',
    title: 'Black Ward',
    category: 'Horror',
    shortDescription:
      'Sweep a narrow beam through suffocating darkness to spot and banish approaching corridor phantoms.',
    fullDescription:
      'The emergency beacon flickered out minutes ago. Standing alone inside a flooded concrete ward, your lone flashlight cone is the only thing pushing back what moves in the fog. Shine the beam directly on lurking shadows to burn them away while preserving battery life.',
    image: gameHorrorCorridor,
    featured: false,
    trending: false,
    rating: 4.7,
    playersCount: 81600,
    playersLabel: '81K',
    releaseYear: '2026',
    difficulty: 'Hardcore',
    modeLabel: 'Light Survival',
    playMode: 'horror',
    difficultyScale: 1,
    accentTone: '#C8101A',
    controls: [
      { key: 'Mouse / Touch', action: 'Sweep Flashlight' },
      { key: 'Hold Beam', action: 'Banish Shadow' },
      { key: 'Space / Click', action: 'Emergency Pulse' },
    ],
    features: [
      'Real-time darkness masking with volumetric cone',
      'Audio heartbeat tension as phantoms draw near',
      'Emergency flare pulse with recharge window',
    ],
    objective: 'Spot and banish entities before they cross the corridor threshold into reach.',
  },
  {
    id: 'iron-striker',
    title: 'Iron Striker',
    category: 'Action',
    shortDescription:
      'Steelbook overdrive edition with accelerated enemy swarms, tighter parry arcs, and higher score caps.',
    fullDescription:
      'Built for veteran arena fighters who find standard pace too forgiving. Iron Striker cranks enemy speed up immediately, rewarding fearless dashes right through crimson shockwaves and unbroken slash streaks.',
    artworkVariant: 'iron-striker',
    rating: 4.6,
    playersCount: 62300,
    playersLabel: '62K',
    releaseYear: '2025',
    difficulty: 'Hardcore',
    modeLabel: 'Overdrive Arena',
    playMode: 'slash',
    difficultyScale: 1.32,
    accentTone: '#B80C15',
    controls: [
      { key: 'WASD / Arrows', action: 'Move Striker' },
      { key: 'Click / Space', action: 'Energy Slash' },
      { key: 'Shift', action: 'Quick Dash' },
    ],
    features: [
      'Higher starting pace and aggressive wave spawns',
      'Steeper combo bonus payouts for rapid kills',
      'Minimalist steelbook crimson grid aesthetic',
    ],
    objective: 'Outlast accelerated strike waves and shatter your previous arena high score.',
  },
  {
    id: 'ember-hollow',
    title: 'Ember Hollow',
    category: 'Adventure',
    shortDescription:
      'A harsher volcanic expedition where relics spawn faster and stone tremors rarely leave a safe lane.',
    fullDescription:
      'Venture deeper beneath the basalt shelf in Ember Hollow. Lava bursts strike with shorter warning windows, demanding constant awareness as you weave between crumbling columns for rare crimson shards.',
    artworkVariant: 'ember-hollow',
    rating: 4.7,
    playersCount: 54800,
    playersLabel: '54K',
    releaseYear: '2025',
    difficulty: 'Challenging',
    modeLabel: 'Expedition Challenge',
    playMode: 'relic',
    difficultyScale: 1.28,
    accentTone: '#DC2626',
    controls: [
      { key: 'WASD / Arrows', action: 'Explore Chamber' },
      { key: 'Shift / Space', action: 'Quick Roll' },
      { key: 'Mouse Drag / Touch', action: 'Guide Lantern' },
    ],
    features: [
      'Dense relic spawns with heightened tremor tempo',
      'Crisp roll invulnerability timing window',
      'Topographic obsidian contour artwork',
    ],
    objective: 'Gather rare hollow shards while dodging accelerated volcanic cave-ins.',
  },
  {
    id: 'hollow-signal',
    title: 'Hollow Signal',
    category: 'Horror',
    shortDescription:
      'An amplified darkroom challenge featuring tighter sightlines and relentlessly faster shadow stalkers.',
    fullDescription:
      'Deep beneath the ward, the interference intensifies. Your light cone narrows slightly while static pulses distort the outer perimeter—keep your hand steady and react instantly to every distant silhouette.',
    artworkVariant: 'hollow-signal',
    rating: 4.6,
    playersCount: 48900,
    playersLabel: '48K',
    releaseYear: '2026',
    difficulty: 'Hardcore',
    modeLabel: 'Nightmare Frequency',
    playMode: 'horror',
    difficultyScale: 1.3,
    accentTone: '#991B1B',
    controls: [
      { key: 'Mouse / Touch', action: 'Sweep Flashlight' },
      { key: 'Hold Beam', action: 'Banish Shadow' },
      { key: 'Space / Click', action: 'Emergency Pulse' },
    ],
    features: [
      'Faster approaching anomalies from wide angles',
      'Tighter flashlight arc for heightened suspense',
      'Acoustic static waveform styling',
    ],
    objective: 'Maintain perimeter control against fast shadow surges before your defense fails.',
  },
  {
    id: 'night-circuit',
    title: 'Night Circuit',
    category: 'Racing',
    shortDescription:
      'Sprint an unforgiving expressway loop where razor-thin lane merges separate clean runs from wrecks.',
    fullDescription:
      'Strip away the mountain mist and focus on raw telemetry speed. Night Circuit elevates traffic velocity immediately so every lane shift demands surgical commitment through glowing crimson gates.',
    artworkVariant: 'night-circuit',
    rating: 4.7,
    playersCount: 73100,
    playersLabel: '73K',
    releaseYear: '2025',
    difficulty: 'Challenging',
    modeLabel: 'Time Attack Sprint',
    playMode: 'race',
    difficultyScale: 1.28,
    accentTone: '#EF4444',
    controls: [
      { key: 'A / D or Left / Right', action: 'Switch Lanes' },
      { key: 'W / Up / Space', action: 'Nitro Surge' },
      { key: 'Touch / Click Sides', action: 'Steer Left or Right' },
    ],
    features: [
      'Elevated starting velocity and tighter traffic gaps',
      'High-reward nitro lane chaining',
      'Precision circuit telemetry artwork',
    ],
    objective: 'Hold maximum velocity across dense midnight traffic waves.',
  },
  {
    id: 'zero-corridor',
    title: 'Zero Corridor',
    category: 'Shooting',
    shortDescription:
      'Close-quarters precision drill with rapid hostile pop-ups, brisk armor pacing, and tight reload margins.',
    fullDescription:
      'Designed for pure aim sharpness. Zero Corridor accelerates every target window inside the bunker, pushing your mouse tracking, snap shots, and reload discipline to peak form.',
    artworkVariant: 'zero-corridor',
    rating: 4.8,
    playersCount: 68400,
    playersLabel: '68K',
    releaseYear: '2026',
    difficulty: 'Hardcore',
    modeLabel: 'Precision Drill',
    playMode: 'shoot',
    difficultyScale: 1.3,
    accentTone: '#E50914',
    controls: [
      { key: 'Mouse / Touch', action: 'Aim Laser Sight' },
      { key: 'Left Click / Tap', action: 'Fire Weapon' },
      { key: 'R', action: 'Reload Magazine' },
    ],
    features: [
      'Rapid breach spawns with elevated headshot rewards',
      'Aggressive drone charge timings',
      'Tactical crosshair reticle artwork',
    ],
    objective: 'Clear every armored drone before the corridor perimeter collapses.',
  },
];

export const FEATURED_GAME = GAMES[0];
export const TRENDING_GAMES = GAMES.filter((g) => g.trending);
