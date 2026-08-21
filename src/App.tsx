import React, { useState, useEffect } from 'react';
import { CharacterGender, GameSaveData, GameSettings, PlayerProfile } from './types';
import { MainMenu } from './components/MainMenu';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { PalaceGameCanvas } from './components/PalaceGameCanvas';
import { SettingsModal } from './components/SettingsModal';
import { SaveSystem } from './scene/saveSystem';

export type AppScreen = 'menu' | 'character_select' | 'playing';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('menu');
  const [saveData, setSaveData] = useState<GameSaveData | null>(null);
  const [settings, setSettings] = useState<GameSettings>(() => SaveSystem.loadSettings());
  const [showSettings, setShowSettings] = useState(false);

  // Active Session parameters & Player Profile
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>({
    name: 'Ava',
    gender: 'female',
    avatarUrl: '/src/assets/images/female_character_new_1787301693039.jpg',
  });
  const [startLevel, setStartLevel] = useState<number>(1);
  const [startKeys, setStartKeys] = useState<number>(3);

  // Load initial saved progress on boot & check for first-time onboarding
  useEffect(() => {
    const loaded = SaveSystem.loadGame();
    if (loaded) {
      setSaveData(loaded);
      const profile: PlayerProfile = {
        name: loaded.playerName || (loaded.selectedCharacter === 'male' ? 'Avan' : 'Ava'),
        gender: loaded.selectedCharacter || 'female',
        avatarUrl:
          loaded.playerAvatarUrl ||
          (loaded.selectedCharacter === 'male'
            ? '/src/assets/images/male_character_new_1787301710834.jpg'
            : '/src/assets/images/female_character_new_1787301693039.jpg'),
      };
      setPlayerProfile(profile);

      // If user has not completed first-time character registration, open character creation directly
      if (!loaded.hasCompletedFirstTimeSetup) {
        setCurrentScreen('character_select');
      }
    } else {
      // Very first time launching
      setCurrentScreen('character_select');
    }
  }, []);

  const handleStartNewGame = () => {
    // Navigate to character creation/selection to customize Name, Gender & Avatar before starting
    setCurrentScreen('character_select');
  };

  const handleContinueGame = () => {
    const saved = SaveSystem.loadGame();
    if (saved) {
      const profile: PlayerProfile = {
        name: saved.playerName || (saved.selectedCharacter === 'male' ? 'Avan' : 'Ava'),
        gender: saved.selectedCharacter || 'female',
        avatarUrl:
          saved.playerAvatarUrl ||
          (saved.selectedCharacter === 'male'
            ? '/src/assets/images/male_character_new_1787301710834.jpg'
            : '/src/assets/images/female_character_new_1787301693039.jpg'),
      };
      setPlayerProfile(profile);
      setStartLevel(saved.currentLevel || 1);
      setStartKeys(typeof saved.forgivenessKeys === 'number' ? saved.forgivenessKeys : 3);
      setCurrentScreen('playing');
    } else {
      setCurrentScreen('character_select');
    }
  };

  const handleProfileSaveAndStart = (newProfile: PlayerProfile) => {
    // Save updated player profile to localStorage
    const updatedSave = SaveSystem.updateProfile({
      name: newProfile.name,
      gender: newProfile.gender,
      avatarUrl: newProfile.avatarUrl,
    });

    setPlayerProfile(newProfile);
    setSaveData(updatedSave);

    // If starting a fresh new game, start at Level 1 with 3 keys
    setStartLevel(1);
    setStartKeys(3);
    SaveSystem.saveGame({
      currentLevel: 1,
      forgivenessKeys: 3,
      selectedCharacter: newProfile.gender,
      playerName: newProfile.name,
      playerAvatarUrl: newProfile.avatarUrl,
    });

    setCurrentScreen('playing');
  };

  const handleExitToMenu = () => {
    const latest = SaveSystem.loadGame();
    setSaveData(latest);
    if (latest) {
      setPlayerProfile({
        name: latest.playerName || (latest.selectedCharacter === 'male' ? 'Avan' : 'Ava'),
        gender: latest.selectedCharacter || 'female',
        avatarUrl:
          latest.playerAvatarUrl ||
          (latest.selectedCharacter === 'male'
            ? '/src/assets/images/male_character_new_1787301710834.jpg'
            : '/src/assets/images/female_character_new_1787301693039.jpg'),
      });
    }
    setCurrentScreen('menu');
  };

  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    const updated = SaveSystem.saveSettings(newSettings);
    setSettings(updated);
  };

  const handleResetProgress = () => {
    SaveSystem.resetProgress();
    setSaveData(null);
    setStartLevel(1);
    setStartKeys(3);
    setShowSettings(false);
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#05070c] text-slate-100 font-sans select-none">
      {currentScreen === 'menu' && (
        <MainMenu
          saveData={saveData}
          onStartNewGame={handleStartNewGame}
          onContinueGame={handleContinueGame}
          onOpenCharacterSelect={() => setCurrentScreen('character_select')}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {currentScreen === 'character_select' && (
        <CharacterSelectScreen
          initialProfile={playerProfile}
          isFirstTime={!saveData?.hasCompletedFirstTimeSetup}
          onSaveProfileAndStart={handleProfileSaveAndStart}
          onCancel={saveData?.hasCompletedFirstTimeSetup ? () => setCurrentScreen('menu') : undefined}
        />
      )}

      {currentScreen === 'playing' && (
        <PalaceGameCanvas
          playerProfile={playerProfile}
          playerGender={playerProfile.gender}
          initialLevel={startLevel}
          initialKeys={startKeys}
          settings={settings}
          onExitToMenu={handleExitToMenu}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
