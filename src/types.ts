export type GameMode = 'AI' | 'PVP';

export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'impossible';

export type GameTheme = 'forest' | 'dark' | 'light';

export interface Player {
  name: string;
  symbol: 'X' | 'O';
  avatar: string; // Avatar icon/emoji or path
  level: number;
  xp: number;
}

export interface GameSettings {
  music: boolean;
  sound: boolean;
  animations: boolean;
  theme: GameTheme;
}

export interface MatchRecord {
  id: string;
  winner: string; // Name of winner or 'Draw'
  winnerSymbol: 'X' | 'O' | 'Draw';
  player1: string;
  player2: string;
  mode: GameMode;
  difficulty?: AIDifficulty;
  moves: number;
  duration: number; // in seconds
  date: string; // ISO string
  boardHistory: ('X' | 'O' | null)[][]; // Board state history for replay
  moveSequence: { index: number; symbol: 'X' | 'O' }[]; // Sequence of moves for replay
}

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
  xp: number;
  level: number;
  coins: number;
  totalDuration: number; // in seconds
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  rewardCoins: number;
  icon: string;
}

export interface DailyChallenge {
  id: string;
  description: string;
  targetWins: number;
  currentWins: number;
  completed: boolean;
  rewardCoins: number;
  rewardXP: number;
  date: string; // YYYY-MM-DD
}
