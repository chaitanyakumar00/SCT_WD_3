import React from 'react';
import { X, Calendar, Clock, Sword, Award, FileSpreadsheet, Download, Trash2, ArrowRight } from 'lucide-react';
import { audio } from '../utils/audio';
import { PlayerStats, MatchRecord } from '../types';

interface StatsPanelProps {
  stats: PlayerStats;
  matchHistory: MatchRecord[];
  onReplayMatch: (match: MatchRecord) => void;
  onDeleteMatch: (id: string) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  stats,
  matchHistory,
  onReplayMatch,
  onDeleteMatch,
  onClearHistory,
  onClose,
}) => {

  const handleAction = (action: () => void) => {
    audio.playClick();
    action();
  };

  // Export JSON Utility
  const handleExportJSON = () => {
    audio.playClick();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(matchHistory, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "tic_tac_toe_match_history.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export CSV Utility
  const handleExportCSV = () => {
    audio.playClick();
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Winner,Mode,Difficulty,Moves,DurationSeconds,Date\n";

    matchHistory.forEach((match) => {
      csvContent += `${match.id},${match.winner},${match.mode},${match.difficulty || ''},${match.moves},${match.duration},${match.date}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", "tic_tac_toe_match_history.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const winRatio = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
  const avgDuration = stats.gamesPlayed > 0 ? Math.round(stats.totalDuration / stats.gamesPlayed) : 0;

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex items-center justify-center p-4 text-white animate-fade-in overflow-hidden">
      <div className="w-full max-w-sm h-full max-h-[580px] bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-sm font-mono tracking-wider text-emerald-400 font-bold uppercase">PLAYER BATTLE RECORD</span>
          <button
            onClick={() => { audio.playSwoosh(); onClose(); }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
          
          {/* PROFILE SUMMARY STATS */}
          <div className="bg-black/30 rounded-xl p-3 border border-white/5 grid grid-cols-2 gap-2.5">
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-stone-400 uppercase block">Games Played</span>
              <span className="text-base font-sans font-black text-stone-100">{stats.gamesPlayed}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-emerald-400 uppercase block">Total Victories</span>
              <span className="text-base font-sans font-black text-emerald-300">{stats.wins}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-red-400 uppercase block">Total Defeats</span>
              <span className="text-base font-sans font-black text-red-300">{stats.losses}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-amber-400 uppercase block">Win Ratio</span>
              <span className="text-base font-sans font-black text-amber-300">{winRatio}%</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-purple-400 uppercase block">Active Streak</span>
              <span className="text-base font-sans font-black text-purple-300">{stats.currentStreak} wins</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5">
              <span className="text-[9px] font-mono tracking-wider text-yellow-400 uppercase block">Best Streak</span>
              <span className="text-base font-sans font-black text-yellow-300">{stats.bestStreak} wins</span>
            </div>
            <div className="p-2 rounded-lg bg-white/2 border border-white/5 col-span-2 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-mono tracking-wider text-stone-400 uppercase">Avg Combat Length</span>
                <span className="text-xs font-sans font-black text-stone-100 block">{avgDuration} seconds</span>
              </div>
              <Clock className="w-5 h-5 text-stone-500" />
            </div>
          </div>

          {/* CHRONOLOGY HISTORY LIST */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-stone-400">Combat Chronology</span>
              {matchHistory.length > 0 && (
                <button
                  onClick={() => handleAction(onClearHistory)}
                  className="text-[9px] text-red-400 hover:text-red-300 underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  Clear History
                </button>
              )}
            </div>

            {matchHistory.length === 0 ? (
              <div className="bg-black/20 rounded-xl p-6 text-center border border-white/5">
                <span className="text-xs text-stone-400">No battle records cataloged yet. Complete matches to build history!</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {matchHistory.map((match) => (
                  <div key={match.id} className="bg-black/20 rounded-xl p-2.5 border border-white/5 flex items-center justify-between gap-3 text-left">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-stone-100 truncate">Vs {match.player2}</span>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          match.winner === 'Draw'
                            ? 'bg-stone-500/10 text-stone-400'
                            : match.winnerSymbol === 'X'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-red-500/10 text-red-400'
                        }`}>
                          {match.winner === 'Draw' ? 'DRAW' : match.winner === match.player1 ? 'WIN' : 'LOSS'}
                        </span>
                      </div>
                      
                      {/* Meta elements */}
                      <div className="flex items-center gap-2 text-[10px] text-stone-400 mt-1">
                        <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {match.duration}s</span>
                        <span className="flex items-center gap-0.5"><Sword className="w-3 h-3" /> {match.moves} turns</span>
                        {match.difficulty && <span className="uppercase text-[8px] tracking-tight bg-slate-800 px-1 py-0.2 rounded font-bold text-stone-300">{match.difficulty}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Replay */}
                      <button
                        onClick={() => handleAction(() => onReplayMatch(match))}
                        className="py-1 px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/10 text-emerald-400 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                        title="Replay move sequence"
                      >
                        REPLAY
                      </button>
                      
                      {/* Delete item */}
                      <button
                        onClick={() => handleAction(() => onDeleteMatch(match.id))}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Action Bottom Row Bar */}
        {matchHistory.length > 0 && (
          <div className="grid grid-cols-2 gap-3.5 border-t border-white/5 pt-3">
            <button
              onClick={handleExportJSON}
              className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold font-sans flex items-center justify-center gap-1.5 cursor-pointer border border-white/5"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" /> Export JSON
            </button>

            <button
              onClick={handleExportCSV}
              className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold font-sans flex items-center justify-center gap-1.5 cursor-pointer border border-white/5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
