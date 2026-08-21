import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CharacterGender,
  CHARACTERS,
  AVATAR_PRESETS,
  AvatarPreset,
  PlayerProfile,
} from '../types';
import {
  Check,
  ArrowRight,
  Sparkles,
  Upload,
  User,
  Dices,
  Shield,
  Camera,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { horrorAudio } from '../scene/audio';

interface CharacterSelectScreenProps {
  initialProfile?: PlayerProfile;
  isFirstTime?: boolean;
  onSaveProfileAndStart: (profile: PlayerProfile) => void;
  onCancel?: () => void;
}

const NAME_SUGGESTIONS: Record<CharacterGender, string[]> = {
  female: ['Ava', 'Maya', 'Priya', 'Ananya', 'Zara', 'Diya', 'Kavya', 'Elena'],
  male: ['Avan', 'Karan', 'Rohan', 'Arjun', 'Vikram', 'Dev', 'Alex', 'Kabir'],
};

export function CharacterSelectScreen({
  initialProfile,
  isFirstTime = false,
  onSaveProfileAndStart,
  onCancel,
}: CharacterSelectScreenProps) {
  const [gender, setGender] = useState<CharacterGender>(
    initialProfile?.gender || 'female'
  );
  const [playerName, setPlayerName] = useState<string>(
    initialProfile?.name || (initialProfile?.gender === 'male' ? 'Avan' : 'Ava')
  );
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string>(
    initialProfile?.avatarUrl ||
      (initialProfile?.gender === 'male'
        ? '/src/assets/images/male_character_new_1787301710834.jpg'
        : '/src/assets/images/female_character_new_1787301693039.jpg')
  );
  const [isCustomUpload, setIsCustomUpload] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle Gender Toggle
  const handleGenderSelect = (selectedGender: CharacterGender) => {
    horrorAudio.init();
    horrorAudio.playDistantWoodCreak();
    setGender(selectedGender);

    // If current avatar is a default preset and not a custom upload, switch default avatar
    if (!isCustomUpload) {
      const defaultPreset = AVATAR_PRESETS.find((p) => p.gender === selectedGender);
      if (defaultPreset) {
        setSelectedAvatarUrl(defaultPreset.imageUrl);
      }
    }

    // If name is still default Ava/Avan, switch to matching default name
    if (playerName === 'Ava' && selectedGender === 'male') {
      setPlayerName('Avan');
    } else if (playerName === 'Avan' && selectedGender === 'female') {
      setPlayerName('Ava');
    }
  };

  // Pick Preset Avatar
  const handleSelectPreset = (preset: AvatarPreset) => {
    horrorAudio.init();
    horrorAudio.playDistantWoodCreak();
    setSelectedAvatarUrl(preset.imageUrl);
    setIsCustomUpload(false);
    setUploadError(null);
  };

  // Custom Photo File Upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size should be under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        horrorAudio.init();
        horrorAudio.playTalismanAura();
        setSelectedAvatarUrl(event.target.result as string);
        setIsCustomUpload(true);
        setUploadError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Randomize Name
  const handleRandomizeName = () => {
    horrorAudio.init();
    const list = NAME_SUGGESTIONS[gender];
    const filtered = list.filter((n) => n !== playerName);
    const random = filtered[Math.floor(Math.random() * filtered.length)] || list[0];
    setPlayerName(random);
  };

  // Final Confirmation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerName.trim() || (gender === 'male' ? 'Avan' : 'Ava');
    horrorAudio.init();
    horrorAudio.playSupernaturalEntranceCreak();

    onSaveProfileAndStart({
      name: cleanName,
      gender,
      avatarUrl: selectedAvatarUrl,
      role: gender === 'male' ? 'Occult Historian & Scout' : 'Lead Field Investigator',
    });
  };

  const currentRole =
    gender === 'male' ? 'Occult Historian & Scout' : 'Lead Field Investigator';

  return (
    <div
      id="character-creation-screen"
      className="relative w-full h-full min-h-screen bg-[#040508] text-slate-100 flex flex-col justify-between overflow-y-auto overflow-x-hidden font-sans select-none"
    >
      {/* Background Gothic Atmosphere */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020305] via-[#07090f] to-[#020305] pointer-events-none" />
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />

      {/* Occult background sigil */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] aspect-square rounded-full border border-amber-500/10 opacity-25 pointer-events-none flex items-center justify-center">
        <div className="w-[360px] aspect-square rounded-full border border-amber-500/10" />
      </div>

      {/* HEADER */}
      <header className="relative z-10 pt-6 sm:pt-8 pb-3 text-center px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold tracking-widest uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          {isFirstTime ? 'NEW INVESTIGATOR PROFILE REGISTRATION' : 'INVESTIGATOR IDENTITY & AVATAR'}
        </div>

        <motion.h1
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-2xl sm:text-4xl md:text-5xl font-serif font-black tracking-wider text-slate-100 uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]"
        >
          CREATE YOUR CHARACTER
        </motion.h1>

        <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto mt-1">
          Set your investigator name, select your gender, and choose your avatar photo to begin exploring the 1000 levels of the Haunted Palace.
        </p>
      </header>

      {/* MAIN PROFILE CUSTOMIZATION GRID */}
      <main className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-4 flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start"
        >
          {/* LEFT / CENTER: Configuration Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-5 bg-slate-950/80 border border-slate-800/90 rounded-3xl p-5 sm:p-6 backdrop-blur-md shadow-2xl">
            {/* 1. CHARACTER NAME INPUT */}
            <div>
              <label
                htmlFor="input-investigator-name"
                className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  Character Name
                </span>
                <span className="text-[10px] text-slate-400 lowercase font-normal">
                  (appears in HUD & investigation logs)
                </span>
              </label>

              <div className="relative flex items-center gap-2">
                <input
                  id="input-investigator-name"
                  type="text"
                  maxLength={24}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border-2 border-slate-700 text-slate-100 placeholder-slate-500 font-bold text-sm sm:text-base focus:border-amber-400 focus:outline-none transition-colors shadow-inner"
                  required
                />

                {/* Randomize Dice Button */}
                <button
                  type="button"
                  id="btn-randomize-name"
                  onClick={handleRandomizeName}
                  title="Randomize Name"
                  className="px-3.5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-700 hover:border-amber-400/60 shadow-md transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                >
                  <Dices className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Preset Name Chips */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[10px] text-slate-500 font-semibold uppercase">
                  Suggestions:
                </span>
                {NAME_SUGGESTIONS[gender].slice(0, 5).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setPlayerName(sug)}
                    className={`text-[11px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                      playerName === sug
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/60 font-bold'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. GENDER SELECTION (GIRL / BOY) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                Select Gender
              </label>

              <div className="grid grid-cols-2 gap-3">
                {/* GIRL Option */}
                <button
                  type="button"
                  id="btn-select-gender-female"
                  onClick={() => handleGenderSelect('female')}
                  className={`relative p-3.5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between cursor-pointer ${
                    gender === 'female'
                      ? 'bg-gradient-to-r from-amber-950/50 to-slate-900 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                      : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-left">
                    <div className="text-sm font-serif font-black tracking-widest uppercase text-slate-100">
                      GIRL
                    </div>
                    <div className="text-[10px] text-slate-400">Lead Field Investigator</div>
                  </div>

                  {gender === 'female' ? (
                    <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-slate-700" />
                  )}
                </button>

                {/* BOY Option */}
                <button
                  type="button"
                  id="btn-select-gender-male"
                  onClick={() => handleGenderSelect('male')}
                  className={`relative p-3.5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between cursor-pointer ${
                    gender === 'male'
                      ? 'bg-gradient-to-r from-amber-950/50 to-slate-900 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                      : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-left">
                    <div className="text-sm font-serif font-black tracking-widest uppercase text-slate-100">
                      BOY
                    </div>
                    <div className="text-[10px] text-slate-400">Occult Historian & Scout</div>
                  </div>

                  {gender === 'male' ? (
                    <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-slate-700" />
                  )}
                </button>
              </div>
            </div>

            {/* 3. AVATAR / PHOTO SELECTION GALLERY */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  Choose Character Avatar Photo
                </label>

                {/* Upload Photo Button */}
                <button
                  type="button"
                  id="btn-trigger-upload-photo"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/10 border border-amber-400/30 hover:bg-amber-400/20 transition-all cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Your Photo</span>
                </button>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="avatar-file-upload-input"
              />

              {uploadError && (
                <div className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 p-2 rounded-xl mb-2">
                  {uploadError}
                </div>
              )}

              {/* Avatar Presets Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AVATAR_PRESETS.map((preset) => {
                  const isSelected = selectedAvatarUrl === preset.imageUrl;

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      id={`btn-preset-avatar-${preset.id}`}
                      onClick={() => handleSelectPreset(preset)}
                      className={`group relative flex flex-col items-center p-1.5 rounded-2xl border-2 transition-all duration-200 cursor-pointer overflow-hidden ${
                        isSelected
                          ? 'border-amber-400 bg-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.3)] scale-[1.02]'
                          : 'border-slate-800 hover:border-slate-600 bg-slate-950/60'
                      }`}
                    >
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-black mb-1.5">
                        <img
                          src={preset.imageUrl}
                          alt={preset.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {isSelected && (
                          <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-xs py-0.5 text-center">
                          <span className="text-[9px] font-bold text-slate-200">
                            {preset.name}
                          </span>
                        </div>
                      </div>
                      <span className="text-[9px] text-slate-400 truncate w-full text-center">
                        {preset.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Uploaded Avatar Indicator */}
              {isCustomUpload && (
                <div className="mt-2.5 flex items-center justify-between p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span className="font-semibold">Custom Photo Avatar Active</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const def = AVATAR_PRESETS.find((p) => p.gender === gender);
                      if (def) setSelectedAvatarUrl(def.imageUrl);
                      setIsCustomUpload(false);
                    }}
                    className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Reset to Default
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Live Field Clearance ID Badge Preview (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              Live Investigator ID Badge Preview
            </div>

            {/* Gothic ID Badge Container */}
            <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-amber-400/70 p-5 shadow-[0_0_40px_rgba(245,158,11,0.25)] relative overflow-hidden">
              {/* Badge Lanyard / Metallic Clip decoration */}
              <div className="w-16 h-3 bg-amber-400/80 mx-auto rounded-b-md shadow-md mb-3" />

              {/* Header on Badge */}
              <div className="text-center pb-3 border-b border-slate-800">
                <div className="text-[9px] font-black tracking-[0.25em] text-amber-400 uppercase">
                  SUPERNATURAL EXPLORATION DIVISION
                </div>
                <div className="text-[11px] font-bold text-slate-300">
                  ANCIENT HAVELI CLEARANCE PASS
                </div>
              </div>

              {/* Photo & Identity Section */}
              <div className="my-4 flex flex-col items-center text-center">
                {/* Photo Frame */}
                <div className="relative w-32 h-36 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-2xl bg-black mb-3">
                  <img
                    src={selectedAvatarUrl}
                    alt={playerName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-black/70 backdrop-blur-xs py-0.5 text-[9px] font-mono font-bold text-amber-300">
                    ID #{gender === 'female' ? 'INV-F802' : 'INV-M804'}
                  </div>
                </div>

                {/* Character Name */}
                <h3 className="text-xl sm:text-2xl font-serif font-black uppercase text-slate-100 tracking-wider">
                  {playerName.trim() || (gender === 'male' ? 'Avan' : 'Ava')}
                </h3>

                {/* Gender & Role Badge */}
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold uppercase">
                    {gender === 'female' ? 'GIRL' : 'BOY'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {currentRole}
                  </span>
                </div>
              </div>

              {/* Tactical Equipment Specs */}
              <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 space-y-1.5 text-left text-[11px]">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500 uppercase font-semibold">Assigned Gear:</span>
                  <span className="text-amber-300 font-bold">Tactical Light & EVP</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500 uppercase font-semibold">Initial Keys:</span>
                  <span className="text-emerald-400 font-bold">3 Forgiveness Keys</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500 uppercase font-semibold">Expedition:</span>
                  <span className="text-slate-200">1000 Palace Levels</span>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM SUBMIT BUTTON */}
          <div className="lg:col-span-12 pt-2">
            <button
              type="submit"
              id="btn-confirm-character-profile"
              className="w-full py-4 px-8 rounded-2xl font-extrabold text-base sm:text-lg tracking-widest uppercase text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 shadow-[0_0_35px_rgba(245,158,11,0.5)] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
            >
              <span>CONFIRM & ENTER INVESTIGATION</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </button>

            {onCancel && (
              <button
                type="button"
                id="btn-cancel-character-profile"
                onClick={onCancel}
                className="w-full mt-2 py-2 text-xs text-slate-400 hover:text-slate-200 font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Back to Main Menu
              </button>
            )}
          </div>
        </form>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 py-3 text-center text-xs text-slate-500 border-t border-slate-900">
        Your custom investigator name and chosen photo are saved across all 1000 procedural levels.
      </footer>
    </div>
  );
}
