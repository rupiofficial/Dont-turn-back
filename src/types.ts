export type CharacterGender = 'female' | 'male';

export interface InvestigatorCharacter {
  id: CharacterGender;
  name: string;
  role: string;
  buttonLabel: string;
  tagline: string;
  image: string;
  gear: string[];
  bio: string;
}

export interface PlayerProfile {
  name: string;
  gender: CharacterGender;
  avatarUrl: string;
  role?: string;
}

export interface AvatarPreset {
  id: string;
  name: string;
  gender: CharacterGender;
  title: string;
  imageUrl: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'female_tactical',
    name: 'Ava',
    gender: 'female',
    title: 'Lead Field Operative',
    imageUrl: '/src/assets/images/female_character_new_1787301693039.jpg',
  },
  {
    id: 'male_rugged',
    name: 'Avan',
    gender: 'male',
    title: 'Occult Historian',
    imageUrl: '/src/assets/images/male_character_new_1787301710834.jpg',
  },
  {
    id: 'female_scholar',
    name: 'Maya',
    gender: 'female',
    title: 'Mystic Archeologist',
    imageUrl: '/src/assets/images/female_investigator_1787297951404.jpg',
  },
  {
    id: 'male_scout',
    name: 'Karan',
    gender: 'male',
    title: 'Midnight Scout',
    imageUrl: '/src/assets/images/male_investigator_1787297977609.jpg',
  },
];

export const CHARACTERS: Record<CharacterGender, InvestigatorCharacter> = {
  female: {
    id: 'female',
    name: 'Ava',
    role: 'Lead Field Investigator',
    buttonLabel: 'GIRL',
    tagline: 'Paranormal Researcher & Tech Specialist',
    image: '/src/assets/images/female_character_new_1787301693039.jpg',
    gear: ['High-Output LED Tactical Flashlight', 'Urban Field Gear Backpack', 'Digital EVP Recorder'],
    bio: 'Equipped with modern tactical gear, flashlight, and backpack, ready to explore the haunting palace depths.',
  },
  male: {
    id: 'male',
    name: 'Avan',
    role: 'Occult Historian & Field Scout',
    buttonLabel: 'BOY',
    tagline: 'Ancient Relics & Structural Scout',
    image: '/src/assets/images/male_character_new_1787301710834.jpg',
    gear: ['Heavy-Duty Tactical Flashlight', 'Rugged Explorer Backpack', 'Dog Tag & Spatial Map'],
    bio: 'Equipped with heavy field utility gear, flashlight, and backpack, specialized in navigating forgotten corridors.',
  },
};

export type RoomType =
  | 'entrance_hall'
  | 'grand_staircase'
  | 'royal_library'
  | 'throne_room'
  | 'dining_hall'
  | 'ballroom'
  | 'royal_bedroom'
  | 'catacombs'
  | 'underground_vault'
  | 'ritual_sanctuary'
  | 'courtyard_garden'
  | 'astronomy_tower'
  | 'attic_storage'
  | 'secret_gallery'
  | 'forgotten_crypt';

export type ObjectiveCategory =
  | 'ancient_key'
  | 'hidden_diary'
  | 'missing_photograph'
  | 'secret_letter'
  | 'royal_seal'
  | 'hidden_map'
  | 'antique_clock'
  | 'mysterious_relic'
  | 'occult_amulet'
  | 'golden_chalice'
  | 'astrolabe_piece'
  | 'lost_journal'
  | 'secret_code_scroll'
  | 'sacred_dagger'
  | 'cursed_mirror_shard'
  | 'grand_palace_seal';

export interface LevelObjective {
  id: string;
  category: ObjectiveCategory;
  title: string;
  description: string;
  hint: string;
  roomType: RoomType;
  targetPosition: [number, number, number];
  propType: 'altar' | 'chest' | 'pedestal' | 'desk' | 'bookshelf' | 'alcove' | 'coffer';
  itemName: string;
  itemIcon: string;
}

export interface EscapeRoute {
  title: string;
  roomType: RoomType;
  position: [number, number, number];
  escapeType: 'palace_gate' | 'secret_passage' | 'courtyard_portal' | 'crypt_stairway' | 'iron_door';
}

export interface LevelConfig {
  levelNumber: number;
  seed: number;
  title: string;
  wingName: string;
  floorLevel: string;
  difficultyTier: number; // 1 to 8
  ghostSpeed: number;
  ghostSearchRadius: number;
  ghostAggression: number; // 0 to 1
  ghostBehaviorName: string;
  fogDensity: number;
  ambientColor: number;
  roomTypes: RoomType[];
  objective: LevelObjective;
  escapeRoute: EscapeRoute;
  atmosphericEvent: string;
  isBossLevel: boolean;
}

export type DefenseToolType =
  | 'spirit_flashlight'
  | 'spirit_detector'
  | 'protection_talisman'
  | 'holy_light'
  | 'barrier_orb'
  | 'spirit_bell';

export interface DefenseToolInfo {
  id: DefenseToolType;
  name: string;
  shortLabel: string;
  description: string;
  unlockedAtLevel: number;
  hotkey: string;
  maxCooldown: number; // in seconds (0 if charge-only)
  maxCharges: number;  // per level (-1 if unlimited with cooldown)
  duration: number;    // active duration in seconds
  iconName: string;
  colorHex: string;
}

export interface DefenseToolRuntimeState {
  id: DefenseToolType;
  isUnlocked: boolean;
  currentCooldown: number;
  remainingCharges: number;
  isActive: boolean;
  activeDurationRemaining: number;
}

export const DEFENSE_TOOLS_CATALOG: Record<DefenseToolType, DefenseToolInfo> = {
  spirit_flashlight: {
    id: 'spirit_flashlight',
    name: 'Spirit Flashlight',
    shortLabel: 'FLASHLIGHT',
    description: 'Emits a supernatural stasis beam that temporarily stuns the ghost in place.',
    unlockedAtLevel: 1,
    hotkey: '1',
    maxCooldown: 14,
    maxCharges: -1,
    duration: 4.5,
    iconName: 'Zap',
    colorHex: '#38bdf8',
  },
  spirit_detector: {
    id: 'spirit_detector',
    name: 'Spirit Detector',
    shortLabel: 'DETECTOR',
    description: 'Warns when the ghost is nearby and displays the approximate relative direction.',
    unlockedAtLevel: 1,
    hotkey: '2',
    maxCooldown: 0,
    maxCharges: -1,
    duration: 0,
    iconName: 'Radar',
    colorHex: '#10b981',
  },
  protection_talisman: {
    id: 'protection_talisman',
    name: 'Protection Talisman',
    shortLabel: 'TALISMAN',
    description: 'Creates a celestial protective aura, causing the ghost to lose your trail for a short time.',
    unlockedAtLevel: 51,
    hotkey: '3',
    maxCooldown: 8,
    maxCharges: 2,
    duration: 6.5,
    iconName: 'Shield',
    colorHex: '#f59e0b',
  },
  holy_light: {
    id: 'holy_light',
    name: 'Holy Light',
    shortLabel: 'HOLY LIGHT',
    description: 'Creates a bright consecrated burst of light that repels and pushes the ghost backward.',
    unlockedAtLevel: 151,
    hotkey: '4',
    maxCooldown: 18,
    maxCharges: -1,
    duration: 2.5,
    iconName: 'Sun',
    colorHex: '#e0e7ff',
  },
  barrier_orb: {
    id: 'barrier_orb',
    name: 'Barrier Orb',
    shortLabel: 'BARRIER',
    description: 'Erects an impassable supernatural barrier ring around you that the ghost cannot cross.',
    unlockedAtLevel: 301,
    hotkey: '5',
    maxCooldown: 22,
    maxCharges: 2,
    duration: 7.0,
    iconName: 'CircleDot',
    colorHex: '#818cf8',
  },
  spirit_bell: {
    id: 'spirit_bell',
    name: 'Spirit Bell',
    shortLabel: 'BELL',
    description: 'Produces a resonant occult chime that creates a decoy acoustic echo, confusing the ghost.',
    unlockedAtLevel: 501,
    hotkey: '6',
    maxCooldown: 10,
    maxCharges: 2,
    duration: 6.0,
    iconName: 'Bell',
    colorHex: '#fbbf24',
  },
};

/**
 * Returns the list of unlocked defense tool IDs for a given level
 */
export function getUnlockedToolsForLevel(levelNumber: number): DefenseToolType[] {
  if (levelNumber >= 1000) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
      'holy_light',
      'barrier_orb',
      'spirit_bell',
    ];
  }
  if (levelNumber >= 701) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
      'holy_light',
      'barrier_orb',
      'spirit_bell',
    ];
  }
  if (levelNumber >= 501) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
      'holy_light',
      'barrier_orb',
      'spirit_bell',
    ];
  }
  if (levelNumber >= 301) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
      'holy_light',
      'barrier_orb',
    ];
  }
  if (levelNumber >= 151) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
      'holy_light',
    ];
  }
  if (levelNumber >= 51) {
    return [
      'spirit_flashlight',
      'spirit_detector',
      'protection_talisman',
    ];
  }
  return ['spirit_flashlight', 'spirit_detector'];
}

export interface GameSaveData {
  version: number;
  currentLevel: number;
  completedLevels: number;
  selectedCharacter: CharacterGender;
  playerName: string;
  playerAvatarUrl: string;
  forgivenessKeys: number;
  totalPlayTimeSeconds: number;
  lastPlayedTimestamp: number;
  hasCompletedFirstTimeSetup?: boolean;
}

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  mouseSensitivity: number;
  fogQuality: 'low' | 'medium' | 'high';
  fov: number;
  invertY: boolean;
}
