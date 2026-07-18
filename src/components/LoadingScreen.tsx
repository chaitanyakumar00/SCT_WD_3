import React, { useEffect, useState } from 'react';
import { Mascot } from './Mascot';
import { AIDifficulty, GameMode } from '../types';

interface LoadingScreenProps {
  mode: GameMode;
  difficulty?: AIDifficulty;
  onComplete: () => void;
}

const TIPS = [
  "Corner moves maximize your branching configurations in early turns.",
  "Always inspect double-threat intersections. Block them before they solidify!",
  "Press HINT during combat to view the AI's top predicted vector.",
  "Earning Achievements triggers XP multipliers and gold coins.",
  "Minimax calculations evaluate 362,880 total move possibilities."
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ mode, difficulty, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Preparing match arena...");
  const [tip, setTip] = useState(TIPS[0]);

  useEffect(() => {
    // Select random tip
    setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);

    // Progress bar ticking
    const totalDuration = 1100; // slightly over 1s for visual flow
    const intervalTime = 20;
    const increment = 100 / (totalDuration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, intervalTime);

    // Status transitions
    const statusTimers = [
      setTimeout(() => setStatusText("Loading fantasy environments..."), 250),
      setTimeout(() => setStatusText(mode === 'AI' ? "Calibrating cybernetic nodes..." : "Syncing local control grids..."), 500),
      setTimeout(() => setStatusText("Initializing grid overlays..."), 750),
      setTimeout(() => onComplete(), totalDuration + 150)
    ];

    return () => {
      clearInterval(timer);
      statusTimers.forEach(clearTimeout);
    };
  }, [mode, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[500px] max-w-md mx-auto py-8 px-6 text-white z-10 relative animate-fade-in">
      
      {/* Animated robot mascot */}
      <Mascot state="thinking" difficulty={difficulty} className="w-40 h-40" />

      {/* Title */}
      <h3 className="text-2xl font-black mt-6 tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-white to-stone-400 font-sans uppercase">
        PREPARING MATCH
      </h3>
      
      {/* Current detailed activity */}
      <p className="text-xs font-mono text-emerald-400 animate-pulse mt-1 tracking-wider uppercase font-bold">
        {statusText}
      </p>

      {/* Progress container */}
      <div className="w-full mt-8 flex flex-col items-center gap-2">
        <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5 shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 via-lime-400 to-emerald-400 rounded-full transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="w-full flex justify-between px-1">
          <span className="text-[10px] font-mono tracking-wider text-stone-400 uppercase font-bold">LOADING ARENA</span>
          <span className="text-[10px] font-mono tracking-wider text-emerald-400 font-bold">{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Tip Panel at Bottom */}
      <div className="absolute bottom-8 left-6 right-6 bg-white/5 border border-white/10 rounded-2xl p-4 shadow-md text-center">
        <span className="text-[10px] font-mono tracking-[0.2em] text-amber-300 font-extrabold uppercase block mb-1">
          TACTICAL BRIEFING
        </span>
        <p className="text-xs text-stone-300 leading-relaxed font-sans">
          "{tip}"
        </p>
      </div>

    </div>
  );
};
