import React, { useState } from 'react';
import { Volume2, VolumeX, Music, Settings, HelpCircle, Trophy, Award, Sparkles, Star, Flame } from 'lucide-react';
import { audio } from '../utils/audio';
import { GameSettings, PlayerStats, Achievement, DailyChallenge } from '../types';

interface MainMenuProps {
  settings: GameSettings;
  stats: PlayerStats;
  dailyChallenge: DailyChallenge | null;
  achievements: Achievement[];
  onStartGame: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenProfile: () => void;
  onOpenAchievements: () => void;
  onOpenDailyChallenge: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  settings,
  stats,
  dailyChallenge,
  achievements,
  onStartGame,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenProfile,
  onOpenAchievements,
  onOpenDailyChallenge,
  onToggleSound,
  onToggleMusic,
}) => {

  const completedAchievements = achievements.filter(a => a.completed).length;
  const [showStreakTooltip, setShowStreakTooltip] = useState(false);

  const handleButtonClick = (action: () => void) => {
    audio.playClick();
    action();
  };

  const handleStreakClick = () => {
    audio.playClick();
    setShowStreakTooltip(prev => !prev);
  };

  return (
    <div id="main-menu" className="flex flex-col items-center justify-between w-full h-full min-h-[550px] max-w-md mx-auto py-8 px-6 text-white z-10 relative">
      
      {/* Top Bar HUD / Level Indicator */}
      <div className="w-full flex items-center justify-between glass-panel p-3 animate-fade-in">
        <div className="flex items-center gap-3">
          {/* Level Icon with Streak Circle Wrapper */}
          <div 
            className="relative flex items-center justify-center w-14 h-14 cursor-pointer select-none group" 
            onClick={handleStreakClick}
            onMouseEnter={() => setShowStreakTooltip(true)}
            onMouseLeave={() => setShowStreakTooltip(false)}
          >
            {/* SVG Progress Circle */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 animate-circle-glow" viewBox="0 0 56 56">
              <defs>
                <linearGradient id="streakGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f97316" /> {/* orange-500 */}
                  <stop offset="50%" stopColor="#ef4444" /> {/* red-500 */}
                  <stop offset="100%" stopColor="#eab308" /> {/* yellow-500 */}
                </linearGradient>
              </defs>
              {/* Background circle track */}
              <circle
                cx="28"
                cy="28"
                r="22"
                className="stroke-white/10 fill-none"
                strokeWidth="3"
              />
              {/* Foreground progress circle */}
              <circle
                cx="28"
                cy="28"
                r="22"
                className="stroke-[url(#streakGrad)] fill-none transition-all duration-700 ease-out"
                strokeWidth="3"
                strokeDasharray={138.2}
                strokeDashoffset={138.2 - (Math.min(stats.currentStreak, 5) / 5) * 138.2}
                strokeLinecap="round"
              />
            </svg>
            
            {/* Level Icon */}
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 border border-yellow-300 shadow-inner z-10 transition-transform group-hover:scale-105 active:scale-95">
              <span className="text-xs font-black text-slate-900 font-sans">Lv.{stats.level || 1}</span>
            </div>
            
            {/* Fire flame indicator badge on the level icon itself to show current streak */}
            {stats.currentStreak > 0 && (
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-br from-orange-500 to-red-600 text-[9px] font-black font-sans text-white px-1.5 py-0.5 rounded-full border border-yellow-400/50 shadow-md flex items-center gap-0.5 z-20 animate-bounce" style={{ animationDuration: '2s' }}>
                <Flame className="w-2.5 h-2.5 text-yellow-300 fill-yellow-300 animate-fire-flicker" />
                <span>{stats.currentStreak}</span>
              </div>
            )}

            {/* Tooltip with 'fire' animation when clicked */}
            {showStreakTooltip && (
              <div className="absolute top-16 left-0 w-56 bg-slate-900/95 backdrop-blur-md border border-orange-500/30 rounded-2xl p-3 shadow-[0_10px_25px_rgba(239,68,68,0.25)] z-40 animate-tooltip-pop text-left" onClick={(e) => e.stopPropagation()}>
                {/* Tooltip small arrow pointing to the level icon */}
                <div className="absolute -top-1.5 left-6 w-3 h-3 bg-slate-900/95 rotate-45 border-t border-l border-orange-500/30" />
                
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30 shrink-0 animate-fire-flicker">
                    <Flame className="w-5 h-5 fill-orange-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-orange-400">Streak Unlocked</span>
                      {stats.currentStreak >= 3 && (
                        <span className="text-[9px] bg-red-500/20 text-red-400 px-1 py-0.2 rounded font-extrabold animate-pulse">HOT!</span>
                      )}
                    </div>
                    <span className="text-xs font-black font-sans text-stone-100 block mt-0.5">
                      {stats.currentStreak} Game {stats.currentStreak === 1 ? 'Streak' : 'Streak'}
                    </span>
                    <p className="text-[10px] text-stone-400 font-sans mt-1 leading-normal">
                      {stats.currentStreak === 0 
                        ? 'Win consecutive games to ignite the flame and secure extra coins!' 
                        : `Your flame is blazing! Complete ${5 - (stats.currentStreak % 5 || 5)} more wins to cycle the streak gauge!`}
                    </p>
                  </div>
                </div>

                {/* Bottom Stats Footer inside Tooltip */}
                <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[9px] font-mono font-bold text-stone-500">
                  <span>BEST STREAK: {stats.bestStreak || 0}</span>
                  <span className="text-orange-400 flex items-center gap-0.5">
                    <Flame className="w-3 h-3" /> STREAK GAUGE
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-amber-300">GOLDEN DRUID</span>
              <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            </div>
            {/* XP progress bar */}
            <div className="w-24 h-2 bg-black/40 rounded-full overflow-hidden mt-1 border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-lime-400 transition-all duration-500"
                style={{ width: `${(stats.xp % 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Coins indicator */}
        <div className="flex items-center gap-2 bg-black/25 px-3 py-1.5 rounded-xl border border-white/5">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-sm font-mono font-bold text-yellow-300">{stats.coins || 0}</span>
        </div>
      </div>

      {/* Main Brand Logo & Title Area */}
      <div className="flex flex-col items-center justify-center my-auto text-center gap-4 animate-fade-in">
        {/* Animated 3D Grid Logo */}
        <div className="relative w-24 h-24 flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-lime-500/20 rounded-3xl border border-emerald-400/30 shadow-[0_0_30px_rgba(16,185,129,0.2)] p-4 animate-bounce" style={{ animationDuration: '4s' }}>
          <div className="grid grid-cols-3 gap-2 w-full h-full">
            <div className="border-b-2 border-r-2 border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-400">X</div>
            <div className="border-b-2 border-r-2 border-emerald-400/40"></div>
            <div className="border-b-2 border-emerald-400/40 flex items-center justify-center text-xs font-bold text-amber-400">O</div>
            <div className="border-b-2 border-r-2 border-emerald-400/40"></div>
            <div className="border-b-2 border-r-2 border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-400">X</div>
            <div className="border-b-2 border-emerald-400/40"></div>
            <div className="border-r-2 border-emerald-400/40"></div>
            <div className="border-r-2 border-emerald-400/40 flex items-center justify-center text-xs font-bold text-amber-400">O</div>
            <div className="flex items-center justify-center text-xs font-bold text-emerald-400">X</div>
          </div>
          {/* Outer Ring Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-transparent blur-xl -z-10 rounded-3xl" />
        </div>

        <div>
          <h1 className="text-5xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white via-stone-200 to-stone-400 font-display display-text leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
            TIC TAC TOE
          </h1>
          <p className="text-xs font-mono tracking-[0.3em] text-emerald-400 mt-2 font-bold animate-pulse">
            THINK • PLAY • WIN
          </p>
        </div>
      </div>

      {/* Primary Actions Area */}
      <div className="w-full flex flex-col items-center gap-4 animate-fade-in mt-2">
        {/* Large 3D START GAME Button */}
        <button
          id="btn-start"
          onClick={() => handleButtonClick(onStartGame)}
          className="group relative w-full py-4.5 px-8 rounded-2xl font-bold font-sans text-xl tracking-wider text-slate-900 bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-400 border-b-6 border-emerald-700 shadow-[0_10px_20px_rgba(16,185,129,0.35)] hover:shadow-[0_15px_30px_rgba(16,185,129,0.5)] active:translate-y-1 active:border-b-2 transition-all overflow-hidden cursor-pointer"
        >
          {/* Hover flash sheen */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <span className="flex items-center justify-center gap-2">
            PLAY MATCH <Sparkles className="w-5 h-5 text-slate-900 fill-slate-900 group-hover:rotate-12 transition-transform" />
          </span>
        </button>

        {/* Bento Grid secondary tabs */}
        <div className="grid grid-cols-3 gap-3 w-full">
          <button
            id="btn-profile"
            onClick={() => handleButtonClick(onOpenProfile)}
            className="flex flex-col items-center justify-center gap-1.5 p-3 glass-panel hover:bg-white/10 tilt-card active:scale-95 transition-all cursor-pointer shadow-md"
            title="Profile & Stats"
          >
            <Trophy className="w-5 h-5 text-amber-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase font-display display-text text-stone-300">Stats</span>
          </button>

          <button
            id="btn-achievements"
            onClick={() => handleButtonClick(onOpenAchievements)}
            className="flex flex-col items-center justify-center gap-1.5 p-3 glass-panel hover:bg-white/10 tilt-card active:scale-95 transition-all cursor-pointer shadow-md relative"
            title="Achievements"
          >
            <Award className="w-5 h-5 text-emerald-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase font-display display-text text-stone-300">Awards</span>
            {achievements.some(a => !a.completed && a.progress >= a.target) && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-ping" />
            )}
          </button>

          <button
            id="btn-daily"
            onClick={() => handleButtonClick(onOpenDailyChallenge)}
            className="flex flex-col items-center justify-center gap-1.5 p-3 glass-panel hover:bg-white/10 tilt-card active:scale-95 transition-all cursor-pointer shadow-md relative"
            title="Daily Challenge"
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase font-display display-text text-stone-300">Daily</span>
            {dailyChallenge && !dailyChallenge.completed && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* Footer Settings Row */}
      <div className="w-full flex items-center justify-between mt-8 border-t border-white/10 pt-4 animate-fade-in">
        {/* Toggle Audio SFX */}
        <button
          onClick={() => handleButtonClick(onToggleSound)}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            settings.sound 
              ? 'bg-white/5 border-white/15 text-stone-200 hover:bg-white/10' 
              : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
          }`}
          title="Sound Effects"
        >
          {settings.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Toggle Music */}
        <button
          onClick={() => handleButtonClick(onToggleMusic)}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            settings.music 
              ? 'bg-white/5 border-white/15 text-stone-200 hover:bg-white/10' 
              : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
          }`}
          title="Music"
        >
          <Music className={`w-4 h-4 ${settings.music ? 'animate-pulse text-emerald-400' : ''}`} />
        </button>

        {/* Help / Guide */}
        <button
          onClick={() => handleButtonClick(onOpenHowToPlay)}
          className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-stone-200 transition-all cursor-pointer"
          title="How to Play"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Main Settings Modal Toggle */}
        <button
          onClick={() => handleButtonClick(onOpenSettings)}
          className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-stone-200 transition-all cursor-pointer"
          title="Game Settings"
        >
          <Settings className="w-4 h-4 hover:rotate-45 transition-transform" />
        </button>
      </div>

    </div>
  );
};
