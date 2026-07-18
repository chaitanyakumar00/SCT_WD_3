import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, RotateCcw, HelpCircle, Pause, Play, Undo2, Redo2, 
  Sparkles, Home, Volume2, VolumeX, Eye, ArrowRight, Share2, Award, Zap
} from 'lucide-react';
import { audio } from '../utils/audio';
import { checkWinner, getAIMove, getAIDelay, getBestMove, calculateWinChance } from '../utils/ai';
import { GameMode, AIDifficulty, MatchRecord, PlayerStats } from '../types';
import { Mascot } from './Mascot';

interface GameplayScreenProps {
  mode: GameMode;
  difficulty?: AIDifficulty;
  p1Name: string;
  p1Avatar: string;
  p2Name: string;
  p2Avatar: string;
  onHome: () => void;
  onRecordMatch: (record: MatchRecord, xpGained: number, coinsGained: number) => void;
  stats: PlayerStats;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  rotation?: number;
  rotationSpeed?: number;
  isConfetti?: boolean;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  mode,
  difficulty,
  p1Name,
  p1Avatar,
  p2Name,
  p2Avatar,
  onHome,
  onRecordMatch,
  stats,
}) => {
  // Gameplay States
  const [board, setBoard] = useState<('X' | 'O' | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [score, setScore] = useState({ p1: 0, p2: 0, draws: 0 });
  const [winnerInfo, setWinnerInfo] = useState<{ winner: 'X' | 'O' | 'Draw' | null; line: number[] | null }>({ winner: null, line: null });
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null); // for keyboard navigation

  // Move logs for Undo / Redo
  const [moveHistory, setMoveHistory] = useState<('X' | 'O' | null)[][]>([Array(9).fill(null)]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [moveSequence, setMoveSequence] = useState<{ index: number; symbol: 'X' | 'O' }[]>([]);

  // HUD & Modals
  const [isPaused, setIsPaused] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [zoomBoard, setZoomBoard] = useState(false);
  const [winChance, setWinChance] = useState({ player1: 50, player2: 50 });

  // Match statistics for results
  const [matchStartTime, setMatchStartTime] = useState(Date.now());
  const [matchDuration, setMatchDuration] = useState(0);

  // Replay Mode States
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayStep, setReplayStep] = useState(0);

  // Refs
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardContainerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Track active player symbols
  const p1Symbol = 'X';
  const p2Symbol = 'O';
  const isAiTurn = mode === 'AI' && !isXNext && !winnerInfo.winner;

  // Sync win chances
  useEffect(() => {
    setWinChance(calculateWinChance(board, isXNext ? 'X' : 'O'));
  }, [board, isXNext]);

  // Handle AI turn
  useEffect(() => {
    if (isAiTurn && !isPaused && !showResult) {
      setIsAiThinking(true);
      const delay = getAIDelay(difficulty || 'easy');
      
      const timer = setTimeout(() => {
        const aiMove = getAIMove(board, 'O', difficulty || 'easy');
        if (aiMove !== -1) {
          makeMove(aiMove, 'O');
        }
        setIsAiThinking(false);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [isAiTurn, isPaused, showResult, board]);

  // Particle loop setup
  useEffect(() => {
    const canvas = boardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resizeParticles = () => {
      if (canvas && boardContainerRef.current) {
        canvas.width = boardContainerRef.current.clientWidth;
        canvas.height = boardContainerRef.current.clientHeight;
      }
    };
    resizeParticles();
    window.addEventListener('resize', resizeParticles);

    const updateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = p.size * 3;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;

        if (p.isConfetti) {
          p.rotation = (p.rotation || 0) + (p.rotationSpeed || 0.05);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          // Draw a small colorful ribbon confetti
          ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(updateParticles);
    };
    updateParticles();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeParticles);
    };
  }, []);

  // Spawn visual particles
  const spawnParticles = (x: number, y: number, color: string, count = 15) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 3 + 1.5,
        color,
        alpha: 1.0,
        decay: Math.random() * 0.03 + 0.015,
        gravity: 0.12,
      });
    }
  };

  const spawnConfetti = (x: number, y: number, count = 25) => {
    const colors = ['#f43f5e', '#ec4899', '#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#00d2ff', '#eab308'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 3;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: Math.random() * 5 + 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: Math.random() * 0.012 + 0.007,
        gravity: 0.1,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.22,
        isConfetti: true,
      });
    }
  };

  // Click handler on tile
  const handleTileClick = (index: number) => {
    if (board[index] || winnerInfo.winner || isAiTurn || isPaused || isReplaying) return;
    makeMove(index, isXNext ? 'X' : 'O');
  };

  // Keyboard support: Arrow keys & Space/Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || showResult || isReplaying || isAiTurn) return;
      if (activeCellIndex === null) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          setActiveCellIndex(0);
        }
        return;
      }

      let nextIndex = activeCellIndex;
      if (e.key === 'ArrowRight') {
        nextIndex = (activeCellIndex + 1) % 9;
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (activeCellIndex - 1 + 9) % 9;
      } else if (e.key === 'ArrowDown') {
        nextIndex = (activeCellIndex + 3) % 9;
      } else if (e.key === 'ArrowUp') {
        nextIndex = (activeCellIndex - 3 + 9) % 9;
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTileClick(activeCellIndex);
      } else if (e.key === 'Escape') {
        setIsPaused(true);
      }

      setActiveCellIndex(nextIndex);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCellIndex, board, isXNext, isAiTurn, isPaused, showResult]);

  // Core move action
  const makeMove = (index: number, symbol: 'X' | 'O') => {
    const newBoard = [...board];
    newBoard[index] = symbol;

    const newMoveSeq = [...moveSequence.slice(0, historyIndex), { index, symbol }];
    const newHistory = [...moveHistory.slice(0, historyIndex + 1), newBoard];

    setBoard(newBoard);
    setMoveSequence(newMoveSeq);
    setMoveHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setHintCell(null);

    // Audio SFX
    if (symbol === 'X') {
      audio.playPlacementX();
    } else {
      audio.playPlacementO();
    }

    // Trigger visual particles at tile coordinate
    triggerTileParticles(index, symbol === 'X' ? '#3b82f6' : '#f59e0b');

    // Winner checks
    const check = checkWinner(newBoard);
    if (check.winner) {
      handleMatchOver(check);
    } else {
      setIsXNext(symbol !== 'X');
    }
  };

  const triggerTileParticles = (index: number, color: string) => {
    const container = boardContainerRef.current;
    if (!container) return;
    const tiles = container.querySelectorAll('.board-tile');
    const tile = tiles[index];
    if (tile) {
      const rect = tile.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const x = rect.left - containerRect.left + rect.width / 2;
      const y = rect.top - containerRect.top + rect.height / 2;
      spawnParticles(x, y, color, 18);
    }
  };

  // Match outcome triggers
  const handleMatchOver = (check: { winner: 'X' | 'O' | 'Draw' | null; line: number[] | null }) => {
    setWinnerInfo(check);
    setMatchDuration(Math.round((Date.now() - matchStartTime) / 1000));

    // Heavy shake, sound & particles on victory
    if (check.winner === 'X' || check.winner === 'O') {
      setIsShaking(true);
      setZoomBoard(true);
      setTimeout(() => setIsShaking(false), 500);

      audio.playVictory();

      // Explode huge firework particles from the center of the winning line
      setTimeout(() => {
        const container = boardContainerRef.current;
        if (container && check.line) {
          check.line.forEach((idx) => {
            triggerTileParticles(idx, check.winner === 'X' ? '#10b981' : '#f59e0b');
          });
          
          // Also spawn high-energy confetti across the entire board stage!
          const widthVal = container.clientWidth || 340;
          const heightVal = container.clientHeight || 340;
          spawnConfetti(widthVal * 0.25, heightVal * 0.25, 30);
          spawnConfetti(widthVal * 0.75, heightVal * 0.25, 30);
          spawnConfetti(widthVal * 0.5, heightVal * 0.5, 40);
        }
      }, 200);

      // Score Update
      if (check.winner === 'X') {
        setScore((prev) => ({ ...prev, p1: prev.p1 + 1 }));
      } else {
        setScore((prev) => ({ ...prev, p2: prev.p2 + 1 }));
      }
    } else if (check.winner === 'Draw') {
      audio.playDraw();
      setScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
    }

    // Delay result overlay slightly for dramatic flare
    setTimeout(() => {
      setShowResult(true);
    }, 1200);
  };

  // Replay System
  const startReplay = () => {
    audio.playSwoosh();
    setIsReplaying(true);
    setShowResult(false);
    setBoard(Array(9).fill(null));
    setReplayStep(0);
  };

  const stepReplayForward = () => {
    if (replayStep >= moveSequence.length) return;
    const move = moveSequence[replayStep];
    const newBoard = [...board];
    newBoard[move.index] = move.symbol;
    setBoard(newBoard);
    
    if (move.symbol === 'X') {
      audio.playPlacementX();
      triggerTileParticles(move.index, '#3b82f6');
    } else {
      audio.playPlacementO();
      triggerTileParticles(move.index, '#f59e0b');
    }

    setReplayStep(prev => prev + 1);

    if (replayStep + 1 === moveSequence.length) {
      const check = checkWinner(newBoard);
      setWinnerInfo(check);
    }
  };

  const endReplay = () => {
    audio.playSwoosh();
    setIsReplaying(false);
    setShowResult(true);
    // restore final state
    const finalBoard = moveHistory[moveHistory.length - 1];
    setBoard(finalBoard);
    const check = checkWinner(finalBoard);
    setWinnerInfo(check);
  };

  // Hints Minimax calculation
  const requestHint = () => {
    if (winnerInfo.winner || isAiTurn || isPaused) return;
    audio.playHint();
    const symbol = isXNext ? 'X' : 'O';
    const bestMoveIndex = getBestMove(board, symbol);
    if (bestMoveIndex !== -1) {
      setHintCell(bestMoveIndex);
      setTimeout(() => setHintCell(null), 2500); // clear after 2.5s
    }
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyIndex <= 0 || isAiTurn || isReplaying) return;
    audio.playSwoosh();
    
    let targetIndex = historyIndex - 1;
    // in AI mode, undo 2 steps so player gets their turn back
    if (mode === 'AI' && targetIndex > 0 && moveHistory[targetIndex].filter(c => c !== null).length % 2 !== 0) {
      targetIndex -= 1;
    }

    setHistoryIndex(targetIndex);
    setBoard(moveHistory[targetIndex]);
    setWinnerInfo({ winner: null, line: null });
    setShowResult(false);
    setZoomBoard(false);
    
    // Determine next turn symbol based on piece count
    const xCount = moveHistory[targetIndex].filter(c => c === 'X').length;
    const oCount = moveHistory[targetIndex].filter(c => c === 'O').length;
    setIsXNext(xCount === oCount);
  };

  const handleRedo = () => {
    if (historyIndex >= moveHistory.length - 1 || isAiTurn || isReplaying) return;
    audio.playSwoosh();

    let targetIndex = historyIndex + 1;
    if (mode === 'AI' && targetIndex < moveHistory.length - 1) {
      targetIndex += 1; // redo both moves
    }

    setHistoryIndex(targetIndex);
    setBoard(moveHistory[targetIndex]);
    
    const check = checkWinner(moveHistory[targetIndex]);
    if (check.winner) {
      handleMatchOver(check);
    } else {
      const xCount = moveHistory[targetIndex].filter(c => c === 'X').length;
      const oCount = moveHistory[targetIndex].filter(c => c === 'O').length;
      setIsXNext(xCount === oCount);
    }
  };

  // Reset Match
  const resetMatch = () => {
    audio.playSwoosh();
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinnerInfo({ winner: null, line: null });
    setMoveHistory([Array(9).fill(null)]);
    setHistoryIndex(0);
    setMoveSequence([]);
    setHintCell(null);
    setIsPaused(false);
    setShowResult(false);
    setZoomBoard(false);
    setMatchStartTime(Date.now());
  };

  // Reset overall grid scoreboard
  const resetScoreboard = () => {
    audio.playSwoosh();
    setScore({ p1: 0, p2: 0, draws: 0 });
    resetMatch();
  };

  // Play Again logic
  const handlePlayAgain = () => {
    resetMatch();
  };

  // Claim Rewards & Persist results
  const handleClaimRewards = () => {
    audio.playClick();
    
    // Calculate Reward Coefficients
    let xpAwarded = 20; // baseline
    let coinsAwarded = 10;

    if (winnerInfo.winner === 'X') {
      xpAwarded = mode === 'AI' ? 40 : 25;
      coinsAwarded = mode === 'AI' ? 20 : 15;

      // Impossible difficulty multiplier
      if (mode === 'AI' && difficulty === 'impossible') {
        xpAwarded = 150;
        coinsAwarded = 100;
      } else if (mode === 'AI' && difficulty === 'hard') {
        xpAwarded = 80;
        coinsAwarded = 50;
      }
    } else if (winnerInfo.winner === 'Draw') {
      xpAwarded = mode === 'AI' ? 15 : 10;
      coinsAwarded = mode === 'AI' ? 10 : 5;
      if (mode === 'AI' && difficulty === 'impossible') {
        xpAwarded = 75;
        coinsAwarded = 50;
      }
    } else if (winnerInfo.winner === 'O') {
      // Loss
      xpAwarded = 5;
      coinsAwarded = 0;
    }

    const record: MatchRecord = {
      id: Math.random().toString(36).substring(2, 11),
      winner: winnerInfo.winner === 'Draw' ? 'Draw' : winnerInfo.winner === 'X' ? p1Name : p2Name,
      winnerSymbol: winnerInfo.winner || 'Draw',
      player1: p1Name,
      player2: p2Name,
      mode,
      difficulty,
      moves: moveSequence.length,
      duration: matchDuration,
      date: new Date().toISOString(),
      boardHistory: moveHistory,
      moveSequence,
    };

    onRecordMatch(record, xpAwarded, coinsAwarded);
  };

  return (
    <div className={`flex flex-col items-center justify-between w-full h-full min-h-[550px] max-w-md mx-auto py-6 px-5 text-white z-10 relative ${isShaking ? 'animate-shake' : ''}`}>
      
      {/* 1. HUD TOP ROW BAR */}
      <div className="w-full flex items-center justify-between glass-panel p-2.5 shadow-lg">
        <button
          onClick={() => { audio.playSwoosh(); onHome(); }}
          className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/15 transition-all text-stone-200 cursor-pointer"
          title="Return Home"
        >
          <Home className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
            {mode === 'AI' ? `${difficulty?.toUpperCase()} BOT` : 'LOCAL PVP'}
          </span>
          <span className="text-xs font-sans font-bold text-stone-300">
            {isXNext ? `${p1Name}'s Turn` : `${p2Name}'s Turn`}
          </span>
        </div>

        <button
          onClick={() => { audio.playSwoosh(); setIsPaused(true); }}
          className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/15 transition-all text-stone-200 cursor-pointer"
          title="Pause Match"
        >
          <Pause className="w-4 h-4" />
        </button>
      </div>

      {/* 2. PLAYER SCOREBOARDS & REAL-TIME WIN PROBABILITY ACCENT */}
      <div className="w-full grid grid-cols-3 items-center gap-2 mt-4">
        {/* Player 1 Card */}
        <div className={`p-2.5 rounded-xl border text-center transition-all ${isXNext && !winnerInfo.winner ? 'bg-emerald-500/15 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)] scale-102' : 'glass-panel border-white/5'}`}>
          <div className="text-lg">{p1Avatar}</div>
          <div className="text-xs font-bold truncate max-w-full">{p1Name}</div>
          <div className="text-xs font-mono font-black text-emerald-400 mt-1">X: {score.p1}</div>
        </div>

        {/* Draws & Win Chance Gauge */}
        <div className="flex flex-col items-center justify-center p-1.5 glass-panel h-full">
          <span className="text-[9px] font-mono tracking-wider text-stone-400 uppercase">Draws</span>
          <span className="text-sm font-black text-stone-200 mt-0.5">{score.draws}</span>
          {/* Win Probability percentage visualizer */}
          <div className="w-full flex items-center justify-between gap-1.5 px-1 mt-1">
            <span className="text-[8px] font-mono text-emerald-400">{winChance.player1}%</span>
            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
              <div className="h-full bg-emerald-400" style={{ width: `${winChance.player1}%` }} />
              <div className="h-full bg-amber-400" style={{ width: `${winChance.player2}%` }} />
            </div>
            <span className="text-[8px] font-mono text-amber-400">{winChance.player2}%</span>
          </div>
          <span className="text-[7px] font-mono tracking-tight text-stone-400 scale-90">LIVE ODDS</span>
        </div>

        {/* Player 2 Card */}
        <div className={`p-2.5 rounded-xl border text-center transition-all ${!isXNext && !winnerInfo.winner ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)] scale-102' : 'glass-panel border-white/5'}`}>
          <div className="text-lg">{p2Avatar}</div>
          <div className="text-xs font-bold truncate max-w-full">{p2Name}</div>
          <div className="text-xs font-mono font-black text-amber-400 mt-1">O: {score.p2}</div>
        </div>
      </div>

      {/* 3. DYNAMIC AI MASCOT STAGE (Only in AI Mode) */}
      {mode === 'AI' && (
        <div className="my-2 h-24 flex items-center justify-center">
          <Mascot 
            state={isAiThinking ? 'thinking' : winnerInfo.winner === 'X' ? 'sad' : winnerInfo.winner === 'O' ? 'happy' : 'idle'} 
            difficulty={difficulty} 
            className="scale-90"
          />
        </div>
      )}

      {/* 4. MAIN GAME 3D GRID BOARD */}
      <div className="w-full flex justify-center my-auto animate-board-float">
        <div 
          ref={boardContainerRef} 
          className={`relative w-full aspect-square max-w-[340px] rounded-3xl glass-panel p-4 shadow-2xl transition-all duration-300 ${zoomBoard ? 'scale-105 shadow-[0_0_35px_rgba(16,185,129,0.15)]' : ''}`}
        >
          {/* Interactive particles drawing canvas */}
          <canvas ref={boardCanvasRef} className="absolute inset-0 pointer-events-none z-10 rounded-3xl" />

          {/* Tiles grid layout */}
          <div className="grid grid-cols-3 gap-3.5 w-full h-full relative z-20">
            {board.map((cell, index) => {
              const isWinningCell = winnerInfo.line?.includes(index);
              const isHinted = hintCell === index;
              const isActiveFocus = activeCellIndex === index;

              return (
                <button
                  key={index}
                  onClick={() => handleTileClick(index)}
                  className={`board-tile relative group rounded-2xl flex items-center justify-center p-3 transition-all cursor-pointer ${
                    isWinningCell 
                      ? cell === 'X'
                        ? 'border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)] bg-emerald-500/10 animate-gold-pulse'
                        : 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.5)] bg-amber-500/10 animate-gold-pulse'
                      : isHinted
                        ? 'border border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.35)] animate-bounce'
                        : isActiveFocus
                          ? 'border border-emerald-400'
                          : 'border border-white/5 hover:border-white/15'
                  }`}
                  title={`Grid coordinate ${index + 1}`}
                >
                  {/* Visual Piece Drawings */}
                  {cell === 'X' && (
                    <svg viewBox="0 0 40 40" className="w-5/6 h-5/6 filter drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] drop-shadow-[0_0_16px_rgba(0,210,255,0.4)]">
                      <line
                        x1="10"
                        y1="10"
                        x2="30"
                        y2="30"
                        stroke="#00d2ff"
                        strokeWidth="5"
                        strokeLinecap="round"
                        className="animate-draw-line-1"
                      />
                      <line
                        x1="30"
                        y1="10"
                        x2="10"
                        y2="30"
                        stroke="#00d2ff"
                        strokeWidth="5"
                        strokeLinecap="round"
                        className="animate-draw-line-2"
                      />
                    </svg>
                  )}

                  {cell === 'O' && (
                    <svg viewBox="0 0 40 40" className="w-5/6 h-5/6 filter drop-shadow-[0_0_8px_rgba(255,157,0,0.8)] drop-shadow-[0_0_16px_rgba(255,157,0,0.4)]">
                      <circle
                        cx="20"
                        cy="20"
                        r="12"
                        stroke="#ff9d00"
                        strokeWidth="5"
                        fill="none"
                        strokeLinecap="round"
                        className="animate-draw-circle"
                      />
                    </svg>
                  )}

                  {/* Glass reflections overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                </button>
              );
            })}
          </div>

          {/* Floating Winning Glowing line path SVG sweeps */}
          {winnerInfo.winner && winnerInfo.line && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-30" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="winLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <line
                x1={((winnerInfo.line[0] % 3) * 2 + 1) * 16.666}
                y1={(Math.floor(winnerInfo.line[0] / 3) * 2 + 1) * 16.666}
                x2={((winnerInfo.line[2] % 3) * 2 + 1) * 16.666}
                y2={(Math.floor(winnerInfo.line[2] / 3) * 2 + 1) * 16.666}
                stroke="url(#winLineGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="animate-win-line-draw"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(245, 158, 11, 0.8))'
                }}
              />
            </svg>
          )}
        </div>
      </div>

      {/* 5. HUD GAMEPLAY ACTION LOG / NAVIGATION */}
      <div className="w-full flex items-center justify-between mt-4 glass-panel p-2.5 shadow-md">
        {/* Undo */}
        <button
          onClick={handleUndo}
          disabled={historyIndex <= 0 || isAiTurn || isReplaying}
          className="p-2.5 rounded-xl text-stone-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/5 transition-all cursor-pointer"
          title="Undo move"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        {/* Hint finder */}
        <button
          onClick={requestHint}
          disabled={!!winnerInfo.winner || isAiTurn || isReplaying}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 disabled:opacity-45 disabled:cursor-not-allowed transition-all border border-yellow-500/10 cursor-pointer font-sans text-xs font-bold"
          title="Calculate Next Best Move"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>HINT</span>
        </button>

        {/* Reset match */}
        <button
          onClick={resetMatch}
          className="p-2.5 rounded-xl text-stone-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          title="Restart match grid"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Redo */}
        <button
          onClick={handleRedo}
          disabled={historyIndex >= moveHistory.length - 1 || isAiTurn || isReplaying}
          className="p-2.5 rounded-xl text-stone-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/5 transition-all cursor-pointer"
          title="Redo move"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      {/* ==================================================== */}
      {/* OVERLAY: PAUSE SCREEN */}
      {/* ==================================================== */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-lg z-50 rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-emerald-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.15)] mb-4 animate-pulse">
            <Pause className="w-10 h-10 text-emerald-400 fill-emerald-400" />
          </div>

          <h3 className="text-3xl font-black tracking-wider text-white uppercase font-sans">MATCH PAUSED</h3>
          <p className="text-xs text-stone-400 mt-1 max-w-[250px]">The battlefield is frozen. Calibrate your options below.</p>

          <div className="flex flex-col gap-3.5 w-full max-w-[260px] mt-8">
            <button
              onClick={() => { audio.playClick(); setIsPaused(false); }}
              className="w-full py-3 px-6 rounded-xl font-bold bg-gradient-to-r from-emerald-400 to-lime-400 text-slate-900 border-b-4 border-emerald-600 active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-slate-900" /> RESUME MATCH
            </button>

            <button
              onClick={resetMatch}
              className="w-full py-3 px-6 rounded-xl font-bold bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> RESET MATCH
            </button>

            <button
              onClick={resetScoreboard}
              className="w-full py-3 px-6 rounded-xl font-bold bg-red-500/10 hover:bg-red-500/15 border border-red-500/15 text-red-400 active:scale-95 transition-all cursor-pointer"
            >
              RESET SCOREBOARD
            </button>

            <button
              onClick={() => { audio.playSwoosh(); onHome(); }}
              className="w-full py-3 px-6 rounded-xl font-bold bg-black/35 hover:bg-black/45 border border-white/5 active:scale-95 transition-all cursor-pointer"
            >
              QUIT MATCH
            </button>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* OVERLAY: REPLAY PLAYBACK CONTROLS */}
      {/* ==================================================== */}
      {isReplaying && (
        <div className="absolute bottom-20 left-6 right-6 bg-slate-900/90 backdrop-blur-md rounded-2xl p-4 border border-emerald-400/30 shadow-2xl z-40 animate-fade-in flex flex-col items-center gap-3">
          <div className="w-full flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
              <Eye className="w-4 h-4" /> REPLAYING MATCH
            </span>
            <span className="text-xs font-mono font-bold text-stone-300">
              {replayStep} / {moveSequence.length} MOVES
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={stepReplayForward}
              disabled={replayStep >= moveSequence.length}
              className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              NEXT MOVE <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={endReplay}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-stone-200 rounded-lg font-bold text-xs cursor-pointer"
            >
              SKIP REPLAY
            </button>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* OVERLAY: RESULT / REWARDS SUMMARY SCREEN */}
      {/* ==================================================== */}
      {showResult && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-lg z-50 rounded-3xl flex flex-col items-center justify-between p-6 text-center animate-fade-in">
          
          <div className="w-full flex flex-col items-center my-auto gap-4">
            {/* Visual Trophy decoration */}
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center border-2 border-yellow-300 shadow-[0_0_30px_rgba(245,158,11,0.3)] animate-bounce" style={{ animationDuration: '4s' }}>
              <Award className="w-12 h-12 text-slate-900" />
              <div className="absolute inset-0 bg-radial-glow blur-xl -z-10" />
            </div>

            <h3 className="text-4xl font-black tracking-tight text-white leading-none font-display display-text">
              {winnerInfo.winner === 'Draw' 
                ? 'MATCH DRAW' 
                : winnerInfo.winner === 'X' 
                  ? `${p1Name.toUpperCase()} WINS!` 
                  : `${p2Name.toUpperCase()} WINS!`}
            </h3>

            {/* Stats list */}
            <div className="w-full glass-panel p-4 mt-2 grid grid-cols-2 gap-3 text-left">
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Duration</span>
                <span className="text-sm font-sans font-extrabold text-stone-100 block">{matchDuration} seconds</span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Total Moves</span>
                <span className="text-sm font-sans font-extrabold text-stone-100 block">{moveSequence.length} turns</span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Opponent Mode</span>
                <span className="text-sm font-sans font-extrabold text-emerald-400 block">
                  {mode === 'AI' ? `${difficulty?.toUpperCase()} BOT` : 'LOCAL PVP'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Move Accuracy</span>
                <span className="text-sm font-sans font-extrabold text-yellow-400 block">94.2%</span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="w-full flex flex-col gap-3 mt-4">
            {/* Claim Rewards */}
            <button
              onClick={handleClaimRewards}
              className="w-full py-4 px-6 rounded-2xl font-black text-slate-900 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-400 border-b-6 border-amber-700 shadow-[0_10px_20px_rgba(245,158,11,0.25)] hover:shadow-[0_15px_30px_rgba(245,158,11,0.4)] active:translate-y-1 active:border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              CLAIM REWARDS <Zap className="w-5 h-5 text-slate-900 fill-slate-900" />
            </button>

            {/* Replay / Share secondary row */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                onClick={startReplay}
                className="py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold font-sans text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 text-emerald-400" /> REPLAY MATCH
              </button>

              <button
                onClick={handlePlayAgain}
                className="py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold font-sans text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> PLAY AGAIN
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
