import React, { useState } from 'react';
import { X, Volume2, VolumeX, Music, ShieldAlert, Sparkles, Paintbrush, RotateCcw } from 'lucide-react';
import { audio } from '../utils/audio';
import { GameSettings, GameTheme } from '../types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleToggleSound = () => {
    const updated = !settings.sound;
    audio.playClick();
    onUpdateSettings({ ...settings, sound: updated });
    audio.setSoundEnabled(updated);
  };

  const handleToggleMusic = () => {
    const updated = !settings.music;
    audio.playClick();
    onUpdateSettings({ ...settings, music: updated });
    audio.setMusicEnabled(updated);
  };

  const handleThemeChange = (theme: GameTheme) => {
    audio.playClick();
    onUpdateSettings({ ...settings, theme });
  };

  const handleResetAction = () => {
    audio.playClick();
    if (confirmReset) {
      onResetProgress();
      setConfirmReset(false);
      onClose();
    } else {
      setConfirmReset(true);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex items-center justify-center p-6 text-white animate-fade-in">
      <div className="w-full max-w-sm bg-slate-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col gap-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">GAME SETTINGS</span>
          <button
            onClick={() => { audio.playSwoosh(); onClose(); }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Setting Controls Stack */}
        <div className="flex flex-col gap-4">
          
          {/* Sounds */}
          <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5">
            <div className="flex items-center gap-2.5 text-stone-200">
              {settings.sound ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-red-400" />}
              <span className="text-xs font-sans font-bold">Sound Effects</span>
            </div>
            <button
              onClick={handleToggleSound}
              className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                settings.sound ? 'bg-emerald-400' : 'bg-stone-700'
              }`}
            >
              <div
                className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ease-in-out ${
                  settings.sound ? 'translate-x-4.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Music */}
          <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5">
            <div className="flex items-center gap-2.5 text-stone-200">
              <Music className={`w-4 h-4 ${settings.music ? 'text-emerald-400' : 'text-red-400'}`} />
              <span className="text-xs font-sans font-bold">Ambience Loop</span>
            </div>
            <button
              onClick={handleToggleMusic}
              className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                settings.music ? 'bg-emerald-400' : 'bg-stone-700'
              }`}
            >
              <div
                className={`bg-slate-900 w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ease-in-out ${
                  settings.music ? 'translate-x-4.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Theme Palette */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-stone-200">
              <Paintbrush className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Environment Theme</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {(['forest', 'dark', 'light'] as GameTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeChange(t)}
                  className={`py-2 px-3 rounded-xl border font-sans text-[11px] font-bold tracking-wider capitalize transition-all cursor-pointer ${
                    settings.theme === t
                      ? t === 'forest'
                        ? 'bg-emerald-500/10 border-emerald-400 text-emerald-300'
                        : t === 'dark'
                          ? 'bg-purple-500/10 border-purple-400 text-purple-300'
                          : 'bg-amber-500/10 border-amber-400 text-amber-300'
                      : 'bg-black/20 border-white/5 hover:border-white/15'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Dangerous Operations */}
          <div className="flex flex-col gap-1.5 border-t border-white/5 pt-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-red-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" /> DANGER ZONE
            </span>
            
            <button
              onClick={handleResetAction}
              className={`w-full py-2 px-4 rounded-xl font-bold font-sans text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                confirmReset
                  ? 'bg-red-500 border-red-400 text-slate-900 shadow-lg animate-pulse'
                  : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              {confirmReset ? 'SURE? CLICK TO CONFIRM RESET' : 'RESET ALL PLAYER PROGRESS'}
            </button>
            {confirmReset && (
              <button
                onClick={() => setConfirmReset(false)}
                className="text-[10px] text-stone-400 hover:text-white underline mt-1 block text-center"
              >
                Cancel Reset
              </button>
            )}
          </div>

        </div>

        {/* Strategy Footer */}
        <div className="w-full bg-white/5 rounded-xl p-2.5 text-center flex items-center justify-center gap-1 border border-white/5">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
          <span className="text-[10px] text-stone-400 font-sans">
            Crafted with high-fidelity Web Audio & Canvas nodes.
          </span>
        </div>

      </div>
    </div>
  );
};
