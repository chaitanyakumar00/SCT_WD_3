import React from 'react';
import { X, Award, CheckCircle2, Circle, Star, Sparkles } from 'lucide-react';
import { audio } from '../utils/audio';
import { Achievement } from '../types';

interface AchievementsPanelProps {
  achievements: Achievement[];
  onClaimReward: (achievementId: string) => void;
  onClose: () => void;
}

export const AchievementsPanel: React.FC<AchievementsPanelProps> = ({
  achievements,
  onClaimReward,
  onClose,
}) => {

  const handleClaim = (id: string, completed: boolean, progress: number, target: number) => {
    audio.playClick();
    if (progress >= target && !completed) {
      onClaimReward(id);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex items-center justify-center p-4 text-white animate-fade-in overflow-hidden">
      <div className="w-full max-w-sm h-full max-h-[580px] bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">PLAYER ACCOLA_DES</span>
          <button
            onClick={() => { audio.playSwoosh(); onClose(); }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List items container */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
          {achievements.map((ach) => {
            const isClaimable = ach.progress >= ach.target && !ach.completed;
            
            return (
              <div 
                key={ach.id} 
                className={`p-3 rounded-xl border flex flex-col gap-2 transition-all relative overflow-hidden ${
                  ach.completed 
                    ? 'bg-emerald-500/5 border-emerald-500/20' 
                    : isClaimable
                      ? 'bg-yellow-500/10 border-yellow-400 shadow-[0_0_12px_rgba(234,179,8,0.15)] animate-border-pulse'
                      : 'bg-black/20 border-white/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Icon container */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    ach.completed
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : isClaimable
                        ? 'bg-yellow-500/20 border-yellow-400 text-yellow-400'
                        : 'bg-slate-800 border-white/5 text-stone-500'
                  }`}>
                    {ach.completed ? <CheckCircle2 className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                  </div>

                  {/* Title details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-sans font-black text-stone-100 truncate">{ach.title}</span>
                      <span className="text-[10px] font-mono font-bold text-yellow-400 shrink-0 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-yellow-400" /> +{ach.rewardCoins}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-300 font-sans mt-0.5 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                {/* Progress bar container */}
                <div className="flex items-center justify-between gap-3 mt-1.5 border-t border-white/2 pt-2">
                  <div className="flex-1 flex flex-col gap-0.5">
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          ach.completed ? 'bg-emerald-400' : 'bg-yellow-400'
                        }`}
                        style={{ width: `${Math.min(100, (ach.progress / ach.target) * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] font-mono font-bold text-stone-400">
                      <span>PROGRESS</span>
                      <span>{ach.progress} / {ach.target}</span>
                    </div>
                  </div>

                  {/* Claim reward button */}
                  {isClaimable ? (
                    <button
                      onClick={() => handleClaim(ach.id, ach.completed, ach.progress, ach.target)}
                      className="py-1 px-3 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-sans font-black text-[9px] uppercase cursor-pointer animate-bounce"
                    >
                      CLAIM
                    </button>
                  ) : ach.completed ? (
                    <span className="text-[9px] font-mono font-extrabold tracking-wider text-emerald-400 uppercase">
                      CLAIMED
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono font-bold text-stone-500 uppercase">
                      LOCKED
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>

        {/* Footer tip */}
        <div className="w-full bg-white/5 rounded-xl p-2 text-center border border-white/5">
          <span className="text-[9px] text-stone-400 font-sans flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-400" /> Unlock challenges to earn levels & customize features.
          </span>
        </div>

      </div>
    </div>
  );
};
