import React, { useState, useEffect } from 'react';
import { BackgroundCanvas } from './components/BackgroundCanvas';
import { MainMenu } from './components/MainMenu';
import { ModeSelection } from './components/ModeSelection';
import { PlayerDetailsForm } from './components/PlayerDetailsForm';
import { DifficultySelection } from './components/DifficultySelection';
import { LoadingScreen } from './components/LoadingScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { SettingsModal } from './components/SettingsModal';
import { StatsPanel } from './components/StatsPanel';
import { AchievementsPanel } from './components/AchievementsPanel';
import { DailyChallengePanel } from './components/DailyChallengePanel';
import { HowToPlayModal } from './components/HowToPlayModal';

import { audio } from './utils/audio';
import { 
  GameMode, AIDifficulty, GameTheme, GameSettings, Player, 
  PlayerStats, Achievement, DailyChallenge, MatchRecord 
} from './types';

// Baseline Configurations
const DEFAULT_SETTINGS: GameSettings = {
  music: true,
  sound: true,
  animations: true,
  theme: 'forest',
};

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
  xp: 0,
  level: 1,
  coins: 50,
  totalDuration: 0,
};

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_battle', title: 'First Battle', description: 'Complete 1 match in any mode', progress: 0, target: 1, completed: false, rewardCoins: 15, icon: 'Award' },
  { id: 'victor', title: 'Grand Victor', description: 'Win 5 matches across all modes', progress: 0, target: 5, completed: false, rewardCoins: 40, icon: 'Trophy' },
  { id: 'draw_expert', title: 'Tactical Draw', description: 'Secure 3 match draws', progress: 0, target: 3, completed: false, rewardCoins: 25, icon: 'Award' },
  { id: 'undefeated', title: 'Undefeated Streak', description: 'Achieve a winning streak of 3 games', progress: 0, target: 3, completed: false, rewardCoins: 50, icon: 'Sparkles' },
  { id: 'cyber_slayer', title: 'Cyber Slayer', description: 'Defeat the AI on Hard Difficulty', progress: 0, target: 1, completed: false, rewardCoins: 60, icon: 'Sword' },
  { id: 'god_mode', title: 'God Mode Conqueror', description: 'Defeat the AI on Impossible difficulty', progress: 0, target: 1, completed: false, rewardCoins: 100, icon: 'Award' },
];

const DAILY_CHALLENGES_POOL = [
  { description: "Complete 2 PVP battles", targetWins: 2, rewardCoins: 25, rewardXP: 40, type: "pvp" },
  { description: "Win 1 battle against AI", targetWins: 1, rewardCoins: 30, rewardXP: 50, type: "win_any" },
  { description: "Win 2 battles against AI on Medium or higher", targetWins: 2, rewardCoins: 50, rewardXP: 75, type: "win_medium" },
  { description: "Draw against Hard or Impossible AI", targetWins: 1, rewardCoins: 60, rewardXP: 100, type: "draw_hard" },
];

type ActiveScreen = 'HOME' | 'SELECT_MODE' | 'PLAYER_DETAILS' | 'DIFFICULTY' | 'LOADING' | 'GAMEPLAY';

export default function App() {
  // Navigation
  const [screen, setScreen] = useState<ActiveScreen>('HOME');

  // Persistence States
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);

  // Active Game configuration state
  const [gameMode, setGameMode] = useState<GameMode>('AI');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('easy');
  
  const [p1Name, setP1Name] = useState('Player 1');
  const [p1Avatar, setP1Avatar] = useState('🌲');
  const [p2Name, setP2Name] = useState('Druid Bot');
  const [p2Avatar, setP2Avatar] = useState('🤖');

  // Modal displays
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showDaily, setShowDaily] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // 1. Initial Load & Setup local store
  useEffect(() => {
    // Settings
    const localSettings = localStorage.getItem('ttt_settings');
    if (localSettings) {
      try {
        const parsed = JSON.parse(localSettings);
        setSettings(parsed);
        audio.setSoundEnabled(parsed.sound);
        audio.setMusicEnabled(parsed.music);
      } catch (e) { console.error(e); }
    } else {
      audio.setSoundEnabled(DEFAULT_SETTINGS.sound);
      audio.setMusicEnabled(DEFAULT_SETTINGS.music);
    }

    // Stats
    const localStats = localStorage.getItem('ttt_stats');
    if (localStats) {
      try { setStats(JSON.parse(localStats)); } catch (e) { console.error(e); }
    }

    // Match history
    const localHistory = localStorage.getItem('ttt_history');
    if (localHistory) {
      try { setMatchHistory(JSON.parse(localHistory)); } catch (e) { console.error(e); }
    }

    // Achievements
    const localAchievements = localStorage.getItem('ttt_achievements');
    if (localAchievements) {
      try { setAchievements(JSON.parse(localAchievements)); } catch (e) { console.error(e); }
    }

    // Daily Challenge
    const localDaily = localStorage.getItem('ttt_daily');
    const todayStr = new Date().toISOString().split('T')[0];

    if (localDaily) {
      try {
        const parsed = JSON.parse(localDaily);
        if (parsed.date === todayStr) {
          setDailyChallenge(parsed);
        } else {
          // New day, randomize daily challenge
          generateNewDailyChallenge(todayStr);
        }
      } catch (e) { generateNewDailyChallenge(todayStr); }
    } else {
      generateNewDailyChallenge(todayStr);
    }
  }, []);

  // Set background music loop to trigger on first click if allowed
  useEffect(() => {
    const startAmbience = () => {
      if (settings.music) {
        audio.startMusic();
      }
      document.removeEventListener('click', startAmbience);
    };
    document.addEventListener('click', startAmbience);
    return () => document.removeEventListener('click', startAmbience);
  }, [settings.music]);

  // Daily Challenge Generator
  const generateNewDailyChallenge = (dateStr: string) => {
    const randomTemplate = DAILY_CHALLENGES_POOL[Math.floor(Math.random() * DAILY_CHALLENGES_POOL.length)];
    const newChallenge: DailyChallenge = {
      id: Math.random().toString(36).substring(2, 9),
      description: randomTemplate.description,
      targetWins: randomTemplate.targetWins,
      currentWins: 0,
      completed: false,
      rewardCoins: randomTemplate.rewardCoins,
      rewardXP: randomTemplate.rewardXP,
      date: dateStr,
    };
    setDailyChallenge(newChallenge);
    localStorage.setItem('ttt_daily', JSON.stringify(newChallenge));
  };

  // State Persisters
  const updateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    localStorage.setItem('ttt_settings', JSON.stringify(newSettings));
  };

  const updateStatsAndAchievements = (newStats: PlayerStats, newHistory: MatchRecord[], updatedAchievements: Achievement[]) => {
    setStats(newStats);
    setMatchHistory(newHistory);
    setAchievements(updatedAchievements);

    localStorage.setItem('ttt_stats', JSON.stringify(newStats));
    localStorage.setItem('ttt_history', JSON.stringify(newHistory));
    localStorage.setItem('ttt_achievements', JSON.stringify(updatedAchievements));
  };

  // Resets
  const resetProgress = () => {
    setStats(DEFAULT_STATS);
    setMatchHistory([]);
    setAchievements(INITIAL_ACHIEVEMENTS);
    localStorage.removeItem('ttt_stats');
    localStorage.removeItem('ttt_history');
    localStorage.removeItem('ttt_achievements');
    localStorage.removeItem('ttt_daily');
    generateNewDailyChallenge(new Date().toISOString().split('T')[0]);
  };

  // Delete single match from history
  const deleteMatch = (id: string) => {
    const updatedHistory = matchHistory.filter(m => m.id !== id);
    setMatchHistory(updatedHistory);
    localStorage.setItem('ttt_history', JSON.stringify(updatedHistory));
  };

  // Reset match history only
  const clearHistory = () => {
    setMatchHistory([]);
    localStorage.removeItem('ttt_history');
  };

  // Replay a selected match
  const handleReplaySelectedMatch = (match: MatchRecord) => {
    setShowStats(false);
    
    // Set board configurations to match parameters
    setGameMode(match.mode);
    if (match.difficulty) setDifficulty(match.difficulty);
    setP1Name(match.player1);
    setP2Name(match.player2);
    
    // Hop straight to Gameplay with a forced Replay configuration!
    setScreen('GAMEPLAY');
  };

  // Claim Achievement reward
  const claimAchievementReward = (id: string) => {
    const updatedAchievements = achievements.map((ach) => {
      if (ach.id === id) {
        return { ...ach, completed: true };
      }
      return ach;
    });

    const targetAch = achievements.find(a => a.id === id);
    if (targetAch) {
      const updatedStats = {
        ...stats,
        coins: stats.coins + targetAch.rewardCoins,
      };
      setStats(updatedStats);
      setAchievements(updatedAchievements);
      localStorage.setItem('ttt_stats', JSON.stringify(updatedStats));
      localStorage.setItem('ttt_achievements', JSON.stringify(updatedAchievements));
    }
  };

  // Claim Daily Challenge reward
  const claimDailyReward = () => {
    if (!dailyChallenge) return;
    const updatedChallenge = { ...dailyChallenge, completed: true };
    
    // Award XP and coins
    const nextXP = stats.xp + dailyChallenge.rewardXP;
    const nextLevel = Math.floor(nextXP / 100) + 1;
    
    const updatedStats = {
      ...stats,
      coins: stats.coins + dailyChallenge.rewardCoins,
      xp: nextXP,
      level: nextLevel,
    };

    setStats(updatedStats);
    setDailyChallenge(updatedChallenge);

    localStorage.setItem('ttt_stats', JSON.stringify(updatedStats));
    localStorage.setItem('ttt_daily', JSON.stringify(updatedChallenge));
  };

  // Gameplay Complete callback
  const recordMatchOutcome = (record: MatchRecord, xpGained: number, coinsGained: number) => {
    const isPlayer1Winner = record.winnerSymbol === 'X';
    const isPlayer2Winner = record.winnerSymbol === 'O';
    const isDraw = record.winnerSymbol === 'Draw';

    // 1. Compute stats update
    const nextXP = stats.xp + xpGained;
    const nextLevel = Math.floor(nextXP / 100) + 1;
    
    let nextStreak = stats.currentStreak;
    if (isPlayer1Winner) {
      nextStreak += 1;
    } else if (isPlayer2Winner) {
      nextStreak = 0;
    } // Draw preserves streak!

    const updatedStats: PlayerStats = {
      gamesPlayed: stats.gamesPlayed + 1,
      wins: stats.wins + (isPlayer1Winner ? 1 : 0),
      losses: stats.losses + (isPlayer2Winner ? 1 : 0),
      draws: stats.draws + (isDraw ? 1 : 0),
      currentStreak: nextStreak,
      bestStreak: Math.max(stats.bestStreak, nextStreak),
      xp: nextXP,
      level: nextLevel,
      coins: stats.coins + coinsGained,
      totalDuration: stats.totalDuration + record.duration,
    };

    // 2. Compute Match history
    const updatedHistory = [record, ...matchHistory];

    // 3. Compute Achievements milestones
    const updatedAchievements = achievements.map((ach) => {
      let progress = ach.progress;

      if (ach.id === 'first_battle') {
        progress = Math.min(ach.target, updatedStats.gamesPlayed);
      } else if (ach.id === 'victor') {
        progress = Math.min(ach.target, updatedStats.wins);
      } else if (ach.id === 'draw_expert') {
        progress = Math.min(ach.target, updatedStats.draws);
      } else if (ach.id === 'undefeated') {
        progress = Math.min(ach.target, updatedStats.bestStreak);
      } else if (ach.id === 'cyber_slayer') {
        if (record.mode === 'AI' && record.difficulty === 'hard' && isPlayer1Winner) {
          progress = 1;
        }
      } else if (ach.id === 'god_mode') {
        if (record.mode === 'AI' && record.difficulty === 'impossible' && isPlayer1Winner) {
          progress = 1;
        }
      }

      return { ...ach, progress };
    });

    // 4. Update Daily Challenge progress if relevant
    if (dailyChallenge && !dailyChallenge.completed) {
      let dailyProgress = dailyChallenge.currentWins;
      
      const challengeType = DAILY_CHALLENGES_POOL.find(p => p.description === dailyChallenge.description)?.type;

      if (challengeType === 'pvp' && record.mode === 'PVP') {
        dailyProgress += 1;
      } else if (challengeType === 'win_any' && record.mode === 'AI' && isPlayer1Winner) {
        dailyProgress += 1;
      } else if (challengeType === 'win_medium' && record.mode === 'AI' && isPlayer1Winner && (record.difficulty === 'medium' || record.difficulty === 'hard' || record.difficulty === 'impossible')) {
        dailyProgress += 1;
      } else if (challengeType === 'draw_hard' && record.mode === 'AI' && isDraw && (record.difficulty === 'hard' || record.difficulty === 'impossible')) {
        dailyProgress += 1;
      }

      const updatedDaily: DailyChallenge = {
        ...dailyChallenge,
        currentWins: Math.min(dailyChallenge.targetWins, dailyProgress),
      };
      setDailyChallenge(updatedDaily);
      localStorage.setItem('ttt_daily', JSON.stringify(updatedDaily));
    }

    // Persist all states
    updateStatsAndAchievements(updatedStats, updatedHistory, updatedAchievements);

    // Bounce back to home
    setScreen('HOME');
  };

  // Screen routing actions
  const handleStartGameTransition = () => {
    setScreen('SELECT_MODE');
  };

  const handleModeSelected = (mode: GameMode) => {
    setGameMode(mode);
    setScreen('PLAYER_DETAILS');
  };

  const handlePlayerDetailsConfirmed = (
    p1: string, p1Av: string, p2?: string, p2Av?: string
  ) => {
    setP1Name(p1);
    setP1Avatar(p1Av);

    if (gameMode === 'PVP' && p2 && p2Av) {
      setP2Name(p2);
      setP2Avatar(p2Av);
      setScreen('LOADING'); // skip difficulty selector for PVP
    } else {
      // Setup default robot avatars for AI
      setP2Name('Bot'); // fallback
      setP2Avatar('🤖');
      setScreen('DIFFICULTY');
    }
  };

  const handleDifficultySelected = (diff: AIDifficulty) => {
    setDifficulty(diff);
    
    // Tailor Robot profiles based on difficulty
    if (diff === 'easy') {
      setP2Name('Friendly Bot');
      setP2Avatar('🤖');
    } else if (diff === 'medium') {
      setP2Name('Smart Bot');
      setP2Avatar('📡');
    } else if (diff === 'hard') {
      setP2Name('Master Bot');
      setP2Avatar('⚙️');
    } else if (diff === 'impossible') {
      setP2Name('Boss Battle');
      setP2Avatar('💀');
    }

    setScreen('LOADING');
  };

  const handleLoadingComplete = () => {
    setScreen('GAMEPLAY');
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden flex items-center justify-center bg-stone-900 font-sans select-none select-none">
      
      {/* 1. CINEMATIC BACKGROUND CANVAS LAYER */}
      <BackgroundCanvas theme={settings.theme} />

      {/* 2. DEVICE IFRAME INNER GRID SCREEN */}
      <div id="device-container" className="relative w-full h-full max-w-md max-h-[720px] md:rounded-[40px] md:border-12 md:border-slate-800 md:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] bg-slate-950/20 md:backdrop-blur-xl overflow-hidden flex flex-col justify-between">
        
        {/* Absolute design backdrop floating particles (Vibrant Palette) */}
        <div className="vibrant-particle" style={{ top: '20%', left: '10%' }} />
        <div className="vibrant-particle" style={{ top: '45%', left: '85%' }} />
        <div className="vibrant-particle" style={{ top: '70%', left: '30%' }} />
        <div className="vibrant-particle" style={{ top: '15%', left: '60%' }} />
        
        {/* Router View Hub */}
        {screen === 'HOME' && (
          <MainMenu
            settings={settings}
            stats={stats}
            dailyChallenge={dailyChallenge}
            achievements={achievements}
            onStartGame={handleStartGameTransition}
            onOpenSettings={() => setShowSettings(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onOpenProfile={() => setShowStats(true)}
            onOpenAchievements={() => setShowAchievements(true)}
            onOpenDailyChallenge={() => setShowDaily(true)}
            onToggleSound={() => updateSettings({ ...settings, sound: !settings.sound })}
            onToggleMusic={() => {
              const next = !settings.music;
              updateSettings({ ...settings, music: next });
              if (next) audio.startMusic(); else audio.stopMusic();
            }}
          />
        )}

        {screen === 'SELECT_MODE' && (
          <ModeSelection
            onSelectMode={handleModeSelected}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'PLAYER_DETAILS' && (
          <PlayerDetailsForm
            mode={gameMode}
            onConfirm={handlePlayerDetailsConfirmed}
            onBack={() => setScreen('SELECT_MODE')}
          />
        )}

        {screen === 'DIFFICULTY' && (
          <DifficultySelection
            onSelectDifficulty={handleDifficultySelected}
            onBack={() => setScreen('PLAYER_DETAILS')}
          />
        )}

        {screen === 'LOADING' && (
          <LoadingScreen
            mode={gameMode}
            difficulty={gameMode === 'AI' ? difficulty : undefined}
            onComplete={handleLoadingComplete}
          />
        )}

        {screen === 'GAMEPLAY' && (
          <GameplayScreen
            mode={gameMode}
            difficulty={difficulty}
            p1Name={p1Name}
            p1Avatar={p1Avatar}
            p2Name={p2Name}
            p2Avatar={p2Avatar}
            onHome={() => setScreen('HOME')}
            onRecordMatch={recordMatchOutcome}
            stats={stats}
          />
        )}

        {/* ==================================================== */}
        {/* MODAL OVERLAYS HUB */}
        {/* ==================================================== */}
        {showSettings && (
          <SettingsModal
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetProgress={resetProgress}
            onClose={() => setShowSettings(false)}
          />
        )}

        {showStats && (
          <StatsPanel
            stats={stats}
            matchHistory={matchHistory}
            onReplayMatch={handleReplaySelectedMatch}
            onDeleteMatch={deleteMatch}
            onClearHistory={clearHistory}
            onClose={() => setShowStats(false)}
          />
        )}

        {showAchievements && (
          <AchievementsPanel
            achievements={achievements}
            onClaimReward={claimAchievementReward}
            onClose={() => setShowAchievements(false)}
          />
        )}

        {showDaily && (
          <DailyChallengePanel
            challenge={dailyChallenge}
            onClaimReward={claimDailyReward}
            onClose={() => setShowDaily(false)}
          />
        )}

        {showHowToPlay && (
          <HowToPlayModal
            onClose={() => setShowHowToPlay(false)}
          />
        )}

        {/* Decorative ambient lighting elements in margins */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent blur-xs pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent blur-xs pointer-events-none" />
      </div>

    </main>
  );
}
