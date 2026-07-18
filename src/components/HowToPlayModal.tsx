import React from 'react';
import { X, Sword, Shield, Award, Play } from 'lucide-react';
import { audio } from '../utils/audio';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex items-center justify-center p-4 text-white animate-fade-in overflow-hidden">
      <div className="w-full max-w-sm h-full max-h-[580px] bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">HOW TO CONQUER</span>
          <button
            onClick={() => { audio.playSwoosh(); onClose(); }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 text-left font-sans">
          
          {/* Rules Section */}
          <div className="flex flex-col gap-1">
            <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Sword className="w-4 h-4" /> Core Directives
            </h4>
            <p className="text-[11px] text-stone-300 leading-relaxed pl-5 mt-0.5">
              Align 3 matching symbols (either <span className="text-blue-400 font-black">X</span> or <span className="text-amber-400 font-black">O</span>) horizontally, vertically, or diagonally across the 3x3 combat grid to secure an immediate victory.
            </p>
          </div>

          {/* Controls Section */}
          <div className="flex flex-col gap-1">
            <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Shield className="w-4 h-4" /> Navigation Control Codes
            </h4>
            <div className="pl-5 mt-0.5 flex flex-col gap-1.5 text-[11px] text-stone-300 leading-relaxed">
              <p>
                <strong>Mouse / Touch:</strong> Simply hover and tap cells to draw your pieces.
              </p>
              <p>
                <strong>Keyboard Support:</strong> Navigate cells using your keyboard's <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-white/5 text-[9px]">Arrow Keys</kbd> or <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-white/5 text-[9px]">WASD</kbd>. Place pieces using the <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-white/5 text-[9px]">Spacebar</kbd> or <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-white/5 text-[9px]">Enter Key</kbd>.
              </p>
            </div>
          </div>

          {/* Strategy Tips Section */}
          <div className="flex flex-col gap-1">
            <h4 className="text-xs font-bold text-purple-400 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Award className="w-4 h-4" /> Battle Strategies
            </h4>
            <ul className="pl-5 list-disc flex flex-col gap-1 text-[11px] text-stone-300 leading-relaxed">
              <li>
                <strong>Center Priority:</strong> Claiming the center coordinate (index 5) locks down early block parameters.
              </li>
              <li>
                <strong>Forks (Double Threats):</strong> Create situations where you have two separate winning alignments available simultaneously. This ensures the AI can only block one, securing your win!
              </li>
              <li>
                <strong>Boss Combat:</strong> Boss Battle (Impossible) uses minimax search nodes. It plays flawlessly. Strive to corner it and secure a draw!
              </li>
            </ul>
          </div>

        </div>

        {/* Action Button */}
        <button
          onClick={() => { audio.playClick(); onClose(); }}
          className="w-full py-2.5 px-4 rounded-xl font-bold bg-gradient-to-r from-emerald-400 to-lime-400 text-slate-900 border-b-4 border-emerald-600 active:translate-y-0.5 transition-all text-xs cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-slate-900" /> ENTER THE BATTLE
        </button>

      </div>
    </div>
  );
};
