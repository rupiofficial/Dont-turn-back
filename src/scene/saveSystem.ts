import { CharacterGender, GameSaveData, GameSettings } from '../types';

const SAVE_KEY = 'haunted_palace_save_v1';
const SETTINGS_KEY = 'haunted_palace_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  sfxVolume: 0.9,
  musicVolume: 0.7,
  mouseSensitivity: 1.0,
  fogQuality: 'high',
  fov: 70,
  invertY: false,
};

export const DEFAULT_SAVE_DATA: GameSaveData = {
  version: 1,
  currentLevel: 1,
  completedLevels: 0,
  selectedCharacter: 'female',
  playerName: 'Ava',
  playerAvatarUrl: '/src/assets/images/female_character_new_1787301693039.jpg',
  forgivenessKeys: 3,
  totalPlayTimeSeconds: 0,
  lastPlayedTimestamp: Date.now(),
  hasCompletedFirstTimeSetup: false,
};

export class SaveSystem {
  public static loadGame(): GameSaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GameSaveData;
      return {
        ...DEFAULT_SAVE_DATA,
        ...parsed,
        playerName: parsed.playerName || (parsed.selectedCharacter === 'male' ? 'Avan' : 'Ava'),
        playerAvatarUrl:
          parsed.playerAvatarUrl ||
          (parsed.selectedCharacter === 'male'
            ? '/src/assets/images/male_character_new_1787301710834.jpg'
            : '/src/assets/images/female_character_new_1787301693039.jpg'),
        forgivenessKeys: typeof parsed.forgivenessKeys === 'number' ? parsed.forgivenessKeys : 3,
      };
    } catch {
      return null;
    }
  }

  public static saveGame(data: Partial<GameSaveData>): GameSaveData {
    try {
      const current = this.loadGame() || DEFAULT_SAVE_DATA;
      const updated: GameSaveData = {
        ...current,
        ...data,
        lastPlayedTimestamp: Date.now(),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(updated));
      return updated;
    } catch {
      return DEFAULT_SAVE_DATA;
    }
  }

  public static updateProfile(profile: {
    name: string;
    gender: CharacterGender;
    avatarUrl: string;
  }): GameSaveData {
    return this.saveGame({
      playerName: profile.name.trim() || (profile.gender === 'male' ? 'Avan' : 'Ava'),
      selectedCharacter: profile.gender,
      playerAvatarUrl: profile.avatarUrl,
      hasCompletedFirstTimeSetup: true,
    });
  }

  public static updateLevelProgress(level: number, completedCount: number): GameSaveData {
    return this.saveGame({
      currentLevel: Math.max(1, Math.min(1000, level)),
      completedLevels: Math.max(0, completedCount),
    });
  }

  public static updateForgivenessKeys(keys: number): GameSaveData {
    return this.saveGame({
      forgivenessKeys: Math.max(0, Math.min(3, keys)),
    });
  }

  public static updateCharacter(character: CharacterGender): GameSaveData {
    return this.saveGame({
      selectedCharacter: character,
    });
  }

  public static resetProgress(): GameSaveData {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    return DEFAULT_SAVE_DATA;
  }

  public static loadSettings(): GameSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(raw),
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  public static saveSettings(settings: Partial<GameSettings>): GameSettings {
    try {
      const current = this.loadSettings();
      const updated: GameSettings = {
        ...current,
        ...settings,
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
}
