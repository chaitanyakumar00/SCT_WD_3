import React from 'react';
import { ArrowLeft, Star, Sparkles, Trophy, Skull } from 'lucide-react';
import { audio } from '../utils/audio';
import { AIDifficulty } from '../types';

interface DifficultySelectionProps {
  onSelectDifficulty: (difficulty: AIDifficulty) => void;
  onBack: () => void;
}

interface DifficultyOption {
  id: AIDifficulty;
  title: string;
  subtitle: string;
  stars: number;
  badge: string;
  desc: string;
  challenge: string;
  colorClass: string;
  glowClass: string;
}

const DIFFICULTIES: DifficultyOption[] = [
  {
    id: 'easy',
    title: 'Easy',
    subtitle: 'Friendly Bot',
    stars: 1,
    badge: 'TRAINEE',
    desc: 'Still learning the board coordinates. Very forgiving.',
    challenge: '10% Challenge',
    colorClass: 'border-emerald-500/30 hover:border-emerald-400 text-emerald-400 bg-emerald-500/5',
    glowClass: 'hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]'
  },
  {
    id: 'medium',
    title: 'Medium',
    subtitle: 'Smart Bot',
    stars: 2,
    badge: 'SCOUT',
    desc: 'Watches for basic line alignments. Plays center moves.',
    challenge: '45% Challenge',
    colorClass: 'border-blue-500/30 hover:border-blue-400 text-blue-400 bg-blue-500/5',
    glowClass: 'hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]'
  },
  {
    id: 'hard',
    title: 'Hard',
    subtitle: 'Master Bot',
    stars: 3,
    badge: 'TACTICIAN',
    desc: 'Highly aggressive. Capitalizes on double threats immediately.',
    challenge: '80% Challenge',
    colorClass: 'border-amber-500/30 hover:border-amber-400 text-amber-400 bg-amber-500/5',
    glowClass: 'hover:shadow-[0_0_15px_rgba(245,158,11,0.2)]'
  },
  {
    id: 'impossible',
    title: 'Impossible',
    subtitle: 'Boss Battle',
    stars: 5,
    badge: 'BOSS LEVEL',
    desc: 'Mathematical Minimax engine. Guaranteed to win or draw.',
    challenge: '100% CHALLENGE',
    colorClass: 'border-red-500/45 hover:border-red-400 text-red-500 bg-red-500/5',
    glowClass: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-border-pulse'
  }
];

export const DifficultySelection: React.FC<DifficultySelectionProps> = ({ onSelectDifficulty, onBack }) => {

  const handleSelect = (diff: AIDifficulty) => {
    audio.playClick();
    onSelectDifficulty(diff);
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
        <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">SELECT DIFFICULTY</span>
        <div className="w-10 h-10 opacity-0" />
      </div>

      <div className="text-center mb-4">
        <h2 className="text-3xl font-black tracking-tight leading-tight flex items-center justify-center gap-2">
          BOT MATRIX <Trophy className="w-6 h-6 text-yellow-400 fill-yellow-400 animate-bounce" style={{ animationDuration: '3s' }} />
        </h2>
        <p className="text-xs text-stone-300 font-sans mt-0.5">Calibrate the cybernetic parameters of your opponent.</p>
      </div>

      {/* Difficulty Stack */}
      <div className="flex flex-col gap-3.5 w-full my-auto">
        {DIFFICULTIES.map((diff) => (
          <button
            key={diff.id}
            onClick={() => handleSelect(diff.id)}
            className={`group relative w-full rounded-2xl border-2 p-3.5 flex items-center gap-4 text-left transition-all hover:-translate-y-1 duration-300 cursor-pointer overflow-hidden ${diff.colorClass} ${diff.glowClass}`}
          >
            {/* Visual Icon (Mascot face representation) */}
            <div className="w-12 h-12 rounded-xl bg-black/35 border border-white/15 flex items-center justify-center shrink-0 p-1">
              <svg viewBox="0 0 40 40" className="w-full h-full" fill="none">
                {/* Robot Head */}
                <rect x="8" y="12" width="24" height="20" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <rect x="11" y="15" width="18" height="11" rx="4" fill="#0f172a" />
                {diff.id === 'easy' && (
                  <g>
                    <circle cx="15" cy="20" r="2.2" fill="#10b981" />
                    <circle cx="25" cy="20" r="2.2" fill="#10b981" />
                    <path d="M17 26 Q20 28 23 26" stroke="#10b981" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                )}
                {diff.id === 'medium' && (
                  <g>
                    <ellipse cx="15" cy="20" rx="3" ry="1.5" fill="#3b82f6" />
                    <ellipse cx="25" cy="20" rx="3" ry="1.5" fill="#3b82f6" />
                    <line x1="17" y1="26" x2="23" y2="26" stroke="#3b82f6" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                )}
                {diff.id === 'hard' && (
                  <g>
                    <polygon points="13,22 17,19 17,23" fill="#f59e0b" />
                    <polygon points="27,22 23,19 23,23" fill="#f59e0b" />
                    <line x1="16" y1="26" x2="24" y2="26" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                )}
                {diff.id === 'impossible' && (
                  <g>
                    <circle cx="15" cy="20" r="1.5" fill="#ef4444" />
                    <circle cx="25" cy="20" r="1.5" fill="#ef4444" />
                    <path d="M12 18 Q20 12 28 18" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                    <line x1="15" y1="26" x2="25" y2="26" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                )}
              </svg>
            </div>

            <div className="flex-1 flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black text-stone-100 group-hover:text-white">{diff.title}</span>
                  <span className="text-[9px] font-extrabold tracking-wider bg-black/40 px-1.5 py-0.5 rounded border border-white/5 uppercase">
                    {diff.badge}
                  </span>
                </div>
                {/* Challenge stat */}
                <span className="text-[10px] font-mono font-bold uppercase opacity-80">{diff.challenge}</span>
              </div>

              {/* Description */}
              <span className="text-[11px] text-stone-300 font-sans leading-relaxed block pr-4">
                {diff.desc}
              </span>

              {/* Stars rating */}
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < diff.stars
                        ? diff.id === 'impossible'
                          ? 'text-red-500 fill-red-500 animate-pulse'
                          : 'text-yellow-400 fill-yellow-400'
                        : 'text-stone-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {diff.id === 'impossible' && (
              <Skull className="absolute right-3 bottom-3 w-5 h-5 text-red-500/25 group-hover:text-red-500/55 group-hover:scale-110 transition-all" />
            )}
          </button>
        ))}
      </div>

      {/* Tip Banner */}
      <div className="w-full bg-red-500/10 border border-red-500/15 rounded-2xl p-3 text-center mt-4">
        <span className="text-[10px] font-mono tracking-wider text-red-400 font-extrabold uppercase block">BOSS NOTICE</span>
        <span className="text-[11px] text-stone-300 font-sans mt-0.5 block">
          Boss Battle employs an unbroken minimax state search. It never makes errors. Play perfectly to claim a Draw!
        </span>
      </div>

    </div>
  );
};
