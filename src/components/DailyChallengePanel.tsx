import React from 'react';
import { X, Calendar, Sparkles, CheckCircle2, Award, Zap, Star } from 'lucide-react';
import { audio } from '../utils/audio';
import { DailyChallenge } from '../types';

interface DailyChallengePanelProps {
  challenge: DailyChallenge | null;
  onClaimReward: () => void;
  onClose: () => void;
}

export const DailyChallengePanel: React.FC<DailyChallengePanelProps> = ({
  challenge,
  onClaimReward,
  onClose,
}) => {

  const handleClaim = () => {
    audio.playClick();
    if (challenge && challenge.targetWins <= challenge.currentWins && !challenge.completed) {
      onClaimReward();
    }
  };

  const isClaimable = challenge && challenge.currentWins >= challenge.targetWins && !challenge.completed;

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex items-center justify-center p-4 text-white animate-fade-in overflow-hidden">
      <div className="w-full max-w-sm bg-slate-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col gap-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <span className="text-sm font-mono tracking-wider text-purple-400 font-bold uppercase flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} /> DAILY CHALLENGE
          </span>
          <button
            onClick={() => { audio.playSwoosh(); onClose(); }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {challenge ? (
          <div className="flex flex-col gap-4">
            
            {/* Challenge description card */}
            <div className="bg-gradient-to-br from-purple-500/10 to-emerald-500/5 border border-white/5 p-4 rounded-xl flex flex-col gap-3 relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-400 shrink-0">
                  <Zap className="w-5 h-5 fill-purple-400" />
                </div>
                <div>
                  <span className="text-[9px] font-mono tracking-widest text-purple-400 font-bold uppercase block">TODAY'S MISSION</span>
                  <p className="text-xs font-sans font-bold text-stone-100 leading-normal mt-0.5">
                    {challenge.description}
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="flex flex-col gap-1.5 border-t border-white/5 pt-3 mt-1">
                <div className="flex justify-between items-center text-[10px] font-mono font-bold text-stone-400">
                  <span>PROGRESS STATUS</span>
                  <span className="text-stone-200">{challenge.currentWins} / {challenge.targetWins}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 rounded-full transition-all duration-300"
                    style={{ width: `${(challenge.currentWins / challenge.targetWins) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Rewards */}
            <div className="flex flex-col gap-2 bg-black/20 p-3.5 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-stone-400 uppercase">Mission Rewards</span>
              <div className="grid grid-cols-2 gap-3 mt-1">
                <div className="flex items-center gap-2 bg-white/2 p-2 rounded-lg border border-white/5">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 animate-pulse" />
                  <span className="text-xs font-sans font-black text-stone-100">+{challenge.rewardCoins} Coins</span>
                </div>
                <div className="flex items-center gap-2 bg-white/2 p-2 rounded-lg border border-white/5">
                  <Award className="w-4 h-4 text-purple-400 fill-purple-400" />
                  <span className="text-xs font-sans font-black text-stone-100">+{challenge.rewardXP} XP</span>
                </div>
              </div>
            </div>

            {/* Action button */}
            {isClaimable ? (
              <button
                onClick={handleClaim}
                className="w-full py-3.5 px-6 rounded-xl font-sans font-black text-slate-900 bg-gradient-to-r from-yellow-400 to-amber-400 border-b-4 border-amber-600 active:translate-y-0.5 shadow-lg text-xs tracking-wider uppercase cursor-pointer animate-bounce"
              >
                CLAIM MISSION REWARDS
              </button>
            ) : challenge.completed ? (
              <div className="w-full py-3 px-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-sans font-bold text-xs flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> CHALLENGE COMPLETED & CLAIMED
              </div>
            ) : (
              <div className="w-full py-3 px-6 rounded-xl bg-white/5 border border-white/5 text-stone-400 font-sans font-semibold text-xs text-center">
                Complete the challenge requirements to unlock rewards.
              </div>
            )}

          </div>
        ) : (
          <div className="text-center p-6 bg-black/20 rounded-xl border border-white/5">
            <span className="text-xs text-stone-400">Loading daily challenge telemetry...</span>
          </div>
        )}

      </div>
    </div>
  );
};
