import { LevelConfig, LevelObjective, EscapeRoute, RoomType, ObjectiveCategory } from '../types';

/**
 * Deterministic Pseudo-Random Number Generator (Mulberry32)
 */
export class PRNG {
  private s: number;

  constructor(seed: number) {
    this.s = seed | 0;
  }

  public next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  public range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  public int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  public choice<T>(arr: readonly T[]): T {
    return arr[this.int(0, arr.length - 1)];
  }
}

const WING_NAMES = [
  'Maharaja North Wing',
  'Imperial Zenana Courtyard',
  'Subterranean Vault Gallery',
  'Royal Library Colonnade',
  'Ancient Diwan-i-Khas Hall',
  'Forgotten Chhatri Terrace',
  'East Bastion Catacombs',
  'South Pavilion of Shadows',
  'Moonlit Jharokha Corridor',
  'Astrology Observatory Deck',
  'Underground Cistern Crypt',
  'West Bell Tower Vault',
  'Maharani Sanctuary Chambers',
  'Ancestral Reliquary Hall',
  'Royal Treasury Depths',
];

const FLOOR_LEVELS = [
  'Basement Cistern Level -2',
  'Subterranean Vault Level -1',
  'Ground Palace Floor',
  'Grand Gallery Mezzanine',
  'Royal Quarters Floor 2',
  'High Bastion Terrace Floor 3',
  'Astronomy Tower Summit',
];

const ATMOSPHERIC_EVENTS = [
  'Eerie cold draft whistling through jaali screens',
  'Distant claw scratching across sandstone slabs',
  'Flickering oil lamps casting trembling shadows',
  'Strange whispered Sanskrit chants echoing from the walls',
  'Sudden temperature drop near the central colonnade',
  'Ancient grandfather clock chiming an impossible hour',
  'Heavy wooden chamber door slamming in the distance',
  'Unexplained footsteps pacing on the floor above',
  'Dust spirals swirling without any visible breeze',
  'Blood-red moonlight piercing cracked jharokha windows',
  'Faint crying from the abandoned subterranean cistern',
  'Spectral incense scent lingering in the cold air',
];

const OBJECTIVE_TEMPLATES: {
  category: ObjectiveCategory;
  titles: string[];
  itemNames: string[];
  hints: string[];
  props: ('altar' | 'chest' | 'pedestal' | 'desk' | 'bookshelf' | 'alcove' | 'coffer')[];
  rooms: RoomType[];
}[] = [
  {
    category: 'royal_seal',
    titles: ['Imperial Sun Seal', 'Lost Dynasty Crest', 'Maharaja Gold Emblem', 'Coronation Wax Seal'],
    itemNames: ['Engraved Gold Seal', 'Sun Dynastic Emblem', 'Carved Ivory Royal Crest', 'Brass Imperial Stamp'],
    hints: [
      'Look atop the velvet throne dais or carved stone pedestal in the hall',
      'Check the royal chamber study desk near the carved arch',
      'Resting upon an ancient mahogany dais behind the velvet drapes',
    ],
    props: ['pedestal', 'altar', 'desk'],
    rooms: ['throne_room', 'royal_library', 'entrance_hall', 'royal_bedroom'],
  },
  {
    category: 'ancient_key',
    titles: ['Chamber Master Key', 'Iron Catacomb Key', 'Gilded Vault Key', 'Rune-Carved Key'],
    itemNames: ['Heavy Iron Skeleton Key', 'Rune-Carved Brass Key', 'Gilded Royal Key', 'Cistern Iron Key'],
    hints: [
      'Gleaming inside an ornate antique coffer on the table',
      'Placed upon an elevated stone shrine along the corridor',
      'Hidden within the carved stone alcove beside the arched pillar',
    ],
    props: ['chest', 'alcove', 'desk', 'coffer'],
    rooms: ['entrance_hall', 'catacombs', 'underground_vault', 'royal_library'],
  },
  {
    category: 'hidden_diary',
    titles: ['Last Princess Journal', 'Astrologer Forbidden Log', 'Archivist Memoirs', 'Court Physician Diary'],
    itemNames: ['Leatherbound Diary', 'Tattered Parchment Journal', 'Embossed Velvet Folio', 'Bound Palm-Leaf Manuscript'],
    hints: [
      'Resting on the dust-covered writing desk near the bookshelf',
      'Tucked on the lower shelf of the grand palace library',
      'Found atop the ornate carved study table in the quiet alcove',
    ],
    props: ['desk', 'bookshelf', 'pedestal'],
    rooms: ['royal_library', 'royal_bedroom', 'attic_storage', 'dining_hall'],
  },
  {
    category: 'missing_photograph',
    titles: ['1924 Royal Family Portrait', 'Eerie Ball Photograph', 'Faded Coronation Plate', 'Sepia Ghost Photograph'],
    itemNames: ['Framed Sepia Portrait', 'Silver-Plated Daguerreotype', 'Faded Monochrome Photo', 'Gilded Miniature Frame'],
    hints: [
      'Resting near the cracked mirror in the royal quarters',
      'Placed on the antique mahogany side table under dim lantern light',
      'Set upon the display pedestal at the center of the gallery',
    ],
    props: ['pedestal', 'desk', 'alcove'],
    rooms: ['royal_bedroom', 'ballroom', 'entrance_hall', 'dining_hall'],
  },
  {
    category: 'mysterious_relic',
    titles: ['Ancient Astrolabe Core', 'Occult Star Figurine', 'Obsidian Ritual Idol', 'Gilded Lotus Relic'],
    itemNames: ['Brass Astrolabe Core', 'Carved Obsidian Idol', 'Filigree Golden Lotus', 'Engraved Celestial Sphere'],
    hints: [
      'Hovering with faint supernatural energy on the ritual altar',
      'Enshrined on the elevated stone dais between marble pillars',
      'Locked inside an iron coffer atop the stone pedestal',
    ],
    props: ['altar', 'pedestal', 'chest'],
    rooms: ['ritual_sanctuary', 'astronomy_tower', 'underground_vault', 'throne_room'],
  },
  {
    category: 'secret_letter',
    titles: ['Royal Succession Parchment', 'Whispered Betrayal Note', 'Sealed Diplomatic Missive', 'Last Will of the King'],
    itemNames: ['Wax-Sealed Parchment', 'Folded Vellum Letter', 'Crimson Ribbon Document', 'Sanskrit Cipher Scroll'],
    hints: [
      'Laying upon the reading desk beside the flickering candle',
      'Tucked inside the carved wooden archive box on the pedestal',
      'Found atop the antique library lectern',
    ],
    props: ['desk', 'bookshelf', 'coffer'],
    rooms: ['royal_library', 'dining_hall', 'entrance_hall', 'royal_bedroom'],
  },
  {
    category: 'antique_clock',
    titles: ['Midnight Astronomical Clock', 'Brass Pendulum Chronometer', 'Moon Phase Timepiece', 'Gilded Sun Clock'],
    itemNames: ['Ornate Brass Chronometer', 'Engraved Moon Timepiece', 'Enamel Pocket Watch', 'Mahogany Mantle Clock'],
    hints: [
      'Ticking faintly on the mantlepiece shelf along the east wall',
      'Displayed proudly atop the central marble pedestal',
      'Sitting on the banquet room sideboard',
    ],
    props: ['pedestal', 'desk', 'alcove'],
    rooms: ['dining_hall', 'ballroom', 'entrance_hall', 'royal_library'],
  },
  {
    category: 'occult_amulet',
    titles: ['Talisman of the Eclipse', 'Serpent Eye Amulet', 'Silver Chandi Talisman', 'Ward of the Moon'],
    itemNames: ['Silver Gem Amulet', 'Carved Jade Talisman', 'Ruby-Eyed Serpent Medallion', 'Bronze Protection Warding'],
    hints: [
      'Gleaming faintly in the sacred alcove surrounded by candles',
      'Placed on the blood-stone altar at the center of the chamber',
      'Found within the ornate sandalwood coffer on the pedestal',
    ],
    props: ['altar', 'alcove', 'chest'],
    rooms: ['ritual_sanctuary', 'forgotten_crypt', 'catacombs', 'astronomy_tower'],
  },
];

/**
 * Generate fully deterministic configuration for any level from 1 to 1000.
 */
export function generateLevelConfig(levelNumber: number): LevelConfig {
  const clampedLevel = Math.max(1, Math.min(1000, levelNumber));
  // Deterministic seed
  const seed = clampedLevel * 10007 + 314159;
  const prng = new PRNG(seed);

  // Determine difficulty tier (1 to 8)
  let difficultyTier = 1;
  let ghostSpeed = 3.5;
  let ghostSearchRadius = 14;
  let ghostAggression = 0.25;
  let ghostBehaviorName = 'Slow Lurker (Cautious Stalk)';

  if (clampedLevel <= 50) {
    difficultyTier = 1;
    ghostSpeed = 3.8 + (clampedLevel / 50) * 0.5;
    ghostSearchRadius = 16;
    ghostAggression = 0.3;
    ghostBehaviorName = 'Slow Investigation & Simple Pursuit';
  } else if (clampedLevel <= 150) {
    difficultyTier = 2;
    ghostSpeed = 4.4 + ((clampedLevel - 50) / 100) * 0.6;
    ghostSearchRadius = 20;
    ghostAggression = 0.45;
    ghostBehaviorName = 'Rapid Search & Scent Tracking';
  } else if (clampedLevel <= 300) {
    difficultyTier = 3;
    ghostSpeed = 5.0 + ((clampedLevel - 150) / 150) * 0.7;
    ghostSearchRadius = 24;
    ghostAggression = 0.6;
    ghostBehaviorName = 'Intelligent Colonnade Pathfinding';
  } else if (clampedLevel <= 500) {
    difficultyTier = 4;
    ghostSpeed = 5.8 + ((clampedLevel - 300) / 200) * 0.8;
    ghostSearchRadius = 28;
    ghostAggression = 0.72;
    ghostBehaviorName = 'Unpredictable Ambush & Multi-Hall Patrol';
  } else if (clampedLevel <= 700) {
    difficultyTier = 5;
    ghostSpeed = 6.6 + ((clampedLevel - 500) / 200) * 0.8;
    ghostSearchRadius = 32;
    ghostAggression = 0.82;
    ghostBehaviorName = 'Coordinated Multi-Route Prowler';
  } else if (clampedLevel <= 850) {
    difficultyTier = 6;
    ghostSpeed = 7.4 + ((clampedLevel - 700) / 150) * 0.8;
    ghostSearchRadius = 36;
    ghostAggression = 0.9;
    ghostBehaviorName = 'Deep Palace Apex Predator';
  } else if (clampedLevel < 1000) {
    difficultyTier = 7;
    ghostSpeed = 8.2 + ((clampedLevel - 850) / 149) * 0.8;
    ghostSearchRadius = 40;
    ghostAggression = 0.95;
    ghostBehaviorName = 'Relentless Spectral Stalker';
  } else {
    // LEVEL 1000 SPECIAL FINALE
    difficultyTier = 8;
    ghostSpeed = 9.0;
    ghostSearchRadius = 45;
    ghostAggression = 1.0;
    ghostBehaviorName = 'Ancient Demonic Lord of the Palace (Final Boss)';
  }

  const wingName = prng.choice(WING_NAMES);
  const floorLevel = prng.choice(FLOOR_LEVELS);
  const atmosphericEvent = prng.choice(ATMOSPHERIC_EVENTS);

  // Generate Objective
  const isBossLevel = clampedLevel === 1000;
  let objective: LevelObjective;

  if (isBossLevel) {
    objective = {
      id: 'obj_level_1000_grand_seal',
      category: 'grand_palace_seal',
      title: 'The Sovereign Soul Crest of the Dynasty',
      description: 'Discover the final forbidden royal seal locked inside the Ancient Throne Sanctuary to dispel the supernatural curse.',
      hint: 'Resting on the highest golden dais between the burning ceremonial braziers at the heart of the Grand Throne Hall.',
      roomType: 'throne_room',
      targetPosition: [0, 1.4, -28],
      propType: 'altar',
      itemName: 'Sovereign Dynasty Sun Crest',
      itemIcon: 'Crown',
    };
  } else {
    const template = prng.choice(OBJECTIVE_TEMPLATES);
    const objTitle = prng.choice(template.titles);
    const itemName = prng.choice(template.itemNames);
    const hint = prng.choice(template.hints);
    const propType = prng.choice(template.props);
    const roomType = prng.choice(template.rooms);

    // Procedural target position inside palace zones
    // X between -16 and 16, Z between -36 and -8
    const posX = prng.choice([-14, -10, -6, 0, 6, 10, 14]) + (prng.next() - 0.5) * 2;
    const posZ = prng.choice([-32, -26, -20, -14, -8]) + (prng.next() - 0.5) * 2;

    objective = {
      id: `obj_lvl_${clampedLevel}_${template.category}`,
      category: template.category,
      title: objTitle,
      description: `Investigate the ${wingName} to locate the ${itemName}.`,
      hint,
      roomType,
      targetPosition: [posX, 0.95, posZ],
      propType,
      itemName,
      itemIcon: 'Search',
    };
  }

  // Escape Route Generation (Opposite or distinct wing from objective)
  const escapeX = objective.targetPosition[0] > 0 ? prng.range(-14, -6) : prng.range(6, 14);
  const escapeZ = objective.targetPosition[2] < -20 ? prng.range(4, 12) : prng.range(-34, -24);

  const escapeTypes: ('palace_gate' | 'secret_passage' | 'courtyard_portal' | 'crypt_stairway' | 'iron_door')[] = [
    'palace_gate',
    'secret_passage',
    'courtyard_portal',
    'crypt_stairway',
  ];

  const escapeRoute: EscapeRoute = {
    title: isBossLevel ? 'Sanctuary Grand Extraction Arch' : 'Courtyard Extraction Gate',
    roomType: 'courtyard_garden',
    position: [escapeX, 0.2, escapeZ],
    escapeType: prng.choice(escapeTypes),
  };

  // Environmental lighting parameters based on level
  const fogDensity = 0.015 + (difficultyTier / 8) * 0.008;
  const ambientColors = [0x0a101b, 0x0c0d16, 0x120e0a, 0x081214, 0x140a0e];
  const ambientColor = prng.choice(ambientColors);

  const roomTypes: RoomType[] = [
    'entrance_hall',
    'grand_staircase',
    'royal_library',
    'throne_room',
    'catacombs',
    'courtyard_garden',
  ];

  return {
    levelNumber: clampedLevel,
    seed,
    title: isBossLevel ? 'LEVEL 1000 — THE ULTIMATE PALACE MYSTERY' : `LEVEL ${clampedLevel} / 1000`,
    wingName,
    floorLevel,
    difficultyTier,
    ghostSpeed,
    ghostSearchRadius,
    ghostAggression,
    ghostBehaviorName,
    fogDensity,
    ambientColor,
    roomTypes,
    objective,
    escapeRoute,
    atmosphericEvent,
    isBossLevel,
  };
}
