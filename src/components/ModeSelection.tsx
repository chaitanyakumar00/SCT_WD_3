import React from 'react';
import { ArrowLeft, User, Users, Cpu, ShieldAlert, Sparkles } from 'lucide-react';
import { audio } from '../utils/audio';
import { GameMode } from '../types';

interface ModeSelectionProps {
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelectMode, onBack }) => {
  
  const handleSelect = (mode: GameMode) => {
    audio.playClick();
    onSelectMode(mode);
  };

  const handleBack = () => {
    audio.playSwoosh();
    onBack();
  };

  return (
    <div className="flex flex-col items-center justify-between w-full h-full min-h-[500px] max-w-md mx-auto py-8 px-6 text-white z-10 relative animate-fade-in">
      
      {/* Header Back Row */}
      <div className="w-full flex items-center justify-between mb-6">
        <button
          onClick={handleBack}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-stone-200 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">SELECT MODE</span>
        <div className="w-10 h-10 opacity-0" /> {/* Spacer */}
      </div>

      {/* Main Title description */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-black tracking-tight leading-tight">CHOOSE CHALLENGE</h2>
        <p className="text-xs text-stone-300 mt-1 font-sans">Pick your battle arena and claim your glory.</p>
      </div>

      {/* Mode Cards Grid */}
      <div className="flex flex-col gap-5 w-full my-auto">
        
        {/* Card 1: Player vs AI */}
        <button
          onClick={() => handleSelect('AI')}
          className="group relative w-full rounded-2xl bg-slate-900/40 hover:bg-slate-900/60 border-2 border-white/10 hover:border-emerald-400/50 shadow-lg hover:shadow-[0_0_25px_rgba(16,185,129,0.25)] p-5 flex items-center gap-5 text-left transition-all hover:-translate-y-1.5 duration-300 cursor-pointer overflow-hidden"
        >
          {/* Subtle inner glowing aura */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Large custom SVG illustration */}
          <div className="w-20 h-20 shrink-0 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-400/30 flex items-center justify-center p-3 group-hover:scale-105 transition-transform duration-300 relative">
            <svg viewBox="0 0 40 40" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="16" fill="rgba(16,185,129,0.15)" />
              {/* Robot vector shape */}
              <rect x="11" y="16" width="18" height="15" rx="5" stroke="#34d399" strokeWidth="2" />
              <line x1="20" y1="16" x2="20" y2="10" stroke="#34d399" strokeWidth="2" />
              <circle cx="20" cy="9" r="2.5" fill="#10b981" />
              <circle cx="16" cy="22" r="1.5" fill="#34d399" />
              <circle cx="24" cy="22" r="1.5" fill="#34d399" />
              <path d="M17 27 Q20 30 23 27" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <Cpu className="absolute bottom-1 right-1 w-4 h-4 text-emerald-400" />
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold text-stone-100 group-hover:text-emerald-300 transition-colors">PLAYER vs AI</span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            </div>
            <span className="text-xs text-stone-300 font-sans leading-relaxed">
              Test your tactical boundaries against adaptive simulated robot minds.
            </span>
          </div>
        </button>

        {/* Card 2: Player vs Player */}
        <button
          onClick={() => handleSelect('PVP')}
          className="group relative w-full rounded-2xl bg-slate-900/40 hover:bg-slate-900/60 border-2 border-white/10 hover:border-amber-400/50 shadow-lg hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] p-5 flex items-center gap-5 text-left transition-all hover:-translate-y-1.5 duration-300 cursor-pointer overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="w-20 h-20 shrink-0 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-400/30 flex items-center justify-center p-3 group-hover:scale-105 transition-transform duration-300 relative">
            <svg viewBox="0 0 40 40" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="16" fill="rgba(245,158,11,0.15)" />
              {/* Double player icons */}
              <circle cx="15" cy="16" r="4" stroke="#fbbf24" strokeWidth="2" />
              <path d="M8 28 C8 24, 11 22, 15 22 C17 22, 18.5 22.5, 19.5 23.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              
              <circle cx="25" cy="16" r="4" stroke="#f59e0b" strokeWidth="2" />
              <path d="M32 28 C32 24, 29 22, 25 22 C23.5 22, 22.2 22.4, 21.3 23" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <Users className="absolute bottom-1 right-1 w-4 h-4 text-amber-400" />
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold text-stone-100 group-hover:text-amber-300 transition-colors">PLAYER vs PLAYER</span>
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <span className="text-xs text-stone-300 font-sans leading-relaxed">
              Challenge a friend locally on the same device. Standard battlefield arena.
            </span>
          </div>
        </button>

      </div>

      {/* Tip Banner at Bottom */}
      <div className="w-full bg-white/5 border border-white/5 rounded-2xl p-3 text-center mt-6">
        <span className="text-[10px] font-mono tracking-wider text-emerald-400 font-bold uppercase block">PRO TIP</span>
        <span className="text-[11px] text-stone-400 font-sans mt-0.5 block">
          Beating the Boss AI awards you +100 Coins and major Level XP!
        </span>
      </div>

    </div>
  );
};
