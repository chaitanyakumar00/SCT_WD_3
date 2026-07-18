import React, { useState } from 'react';
import { ArrowLeft, Play, Sparkles, User, Sword } from 'lucide-react';
import { audio } from '../utils/audio';
import { GameMode } from '../types';

interface PlayerDetailsFormProps {
  mode: GameMode;
  onConfirm: (p1Name: string, p1Avatar: string, p2Name?: string, p2Avatar?: string) => void;
  onBack: () => void;
}

const AVAILABLE_AVATARS = [
  { id: 'druid', emoji: '🌲', label: 'Druid' },
  { id: 'mage', emoji: '🔮', label: 'Mage' },
  { id: 'knight', emoji: '🛡️', label: 'Knight' },
  { id: 'goblin', emoji: '👺', label: 'Goblin' },
  { id: 'dragon', emoji: '🐉', label: 'Dragon' },
  { id: 'fairy', emoji: '🧚', label: 'Fairy' },
];

export const PlayerDetailsForm: React.FC<PlayerDetailsFormProps> = ({ mode, onConfirm, onBack }) => {
  const [p1Name, setP1Name] = useState('Player 1');
  const [p1Avatar, setP1Avatar] = useState(AVAILABLE_AVATARS[0].emoji);
  
  const [p2Name, setP2Name] = useState('Player 2');
  const [p2Avatar, setP2Avatar] = useState(AVAILABLE_AVATARS[2].emoji);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!p1Name.trim()) return;
    if (mode === 'PVP' && !p2Name.trim()) return;
    
    audio.playClick();
    onConfirm(p1Name.trim(), p1Avatar, mode === 'PVP' ? p2Name.trim() : undefined, mode === 'PVP' ? p2Avatar : undefined);
  };

  const handleAvatarSelect = (player: 1 | 2, emoji: string) => {
    audio.playClick();
    if (player === 1) {
      setP1Avatar(emoji);
    } else {
      setP2Avatar(emoji);
    }
  };

  const handleBack = () => {
    audio.playSwoosh();
    onBack();
  };

  return (
    <div className="flex flex-col items-center justify-between w-full h-full min-h-[500px] max-w-md mx-auto py-8 px-6 text-white z-10 relative animate-fade-in">
      
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <button
          onClick={handleBack}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-stone-200 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">PLAYER PROFILES</span>
        <div className="w-10 h-10 opacity-0" />
      </div>

      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6 my-auto">
        
        {/* Player 1 Section */}
        <div className="rounded-2xl bg-slate-900/40 border border-white/10 p-5 shadow-lg flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono tracking-wider uppercase text-emerald-400 font-bold">PLAYER 1 (Symbol: X)</span>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Battle Name</label>
            <div className="relative">
              <input
                type="text"
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value)}
                maxLength={15}
                required
                className="w-full bg-black/40 border-2 border-white/10 rounded-xl px-4 py-3 text-stone-100 font-sans focus:outline-none focus:border-emerald-400 transition-all text-sm pl-10"
                placeholder="Enter name..."
              />
              <User className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-500" />
            </div>
          </div>

          {/* Avatar select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Select Character</label>
            <div className="grid grid-cols-6 gap-2">
              {AVAILABLE_AVATARS.map((av) => (
                <button
                  key={`p1-${av.id}`}
                  type="button"
                  onClick={() => handleAvatarSelect(1, av.emoji)}
                  className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border-2 transition-all active:scale-90 cursor-pointer ${
                    p1Avatar === av.emoji
                      ? 'bg-emerald-400/20 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] scale-105'
                      : 'bg-black/20 border-white/5 hover:border-white/20'
                  }`}
                  title={av.label}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Player 2 Section (Only in PVP) */}
        {mode === 'PVP' ? (
          <div className="rounded-2xl bg-slate-900/40 border border-white/10 p-5 shadow-lg flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs font-mono tracking-wider uppercase text-amber-400 font-bold">PLAYER 2 (Symbol: O)</span>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Battle Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  maxLength={15}
                  required
                  className="w-full bg-black/40 border-2 border-white/10 rounded-xl px-4 py-3 text-stone-100 font-sans focus:outline-none focus:border-amber-400 transition-all text-sm pl-10"
                  placeholder="Enter name..."
                />
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-500" />
              </div>
            </div>

            {/* Avatar select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Select Character</label>
              <div className="grid grid-cols-6 gap-2">
                {AVAILABLE_AVATARS.map((av) => (
                  <button
                    key={`p2-${av.id}`}
                    type="button"
                    onClick={() => handleAvatarSelect(2, av.emoji)}
                    className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border-2 transition-all active:scale-90 cursor-pointer ${
                      p2Avatar === av.emoji
                        ? 'bg-amber-400/20 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)] scale-105'
                        : 'bg-black/20 border-white/5 hover:border-white/20'
                    }`}
                    title={av.label}
                  >
                    {av.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Small tip in AI mode */
          <div className="rounded-xl bg-white/5 border border-white/5 p-4 text-center">
            <span className="text-xs text-stone-300 font-sans">
              You will be matched against a simulated artificial robot intelligence. Customize difficulty on the next screen.
            </span>
          </div>
        )}

        {/* Action button */}
        <button
          type="submit"
          className="group relative w-full py-3.5 px-6 rounded-xl font-bold text-slate-900 bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 border-b-4 border-emerald-600 active:translate-y-0.5 active:border-b-2 shadow-lg transition-all text-base cursor-pointer overflow-hidden mt-2"
        >
          <span className="flex items-center justify-center gap-2">
            {mode === 'PVP' ? 'PREPARE MATCH' : 'SELECT DIFFICULTY'} 
            <Sword className="w-4 h-4 text-slate-900" />
          </span>
        </button>
      </form>
    </div>
  );
};
