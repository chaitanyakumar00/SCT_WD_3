import { AIDifficulty } from '../types';

// Board representation: array of 9 elements (index 0 to 8)
type BoardState = ('X' | 'O' | null)[];

// Check if there's a winner on a given board state
export function checkWinner(board: BoardState): { winner: 'X' | 'O' | 'Draw' | null; line: number[] | null } {
  const winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  for (const line of winLines) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as 'X' | 'O', line };
    }
  }

  if (board.every(cell => cell !== null)) {
    return { winner: 'Draw', line: null };
  }

  return { winner: null, line: null };
}

// Minimax algorithm with scoring
function minimax(board: BoardState, depth: number, isMaximizing: boolean, aiSymbol: 'X' | 'O'): number {
  const opponentSymbol = aiSymbol === 'X' ? 'O' : 'X';
  const scoreResult = checkWinner(board);

  if (scoreResult.winner === aiSymbol) return 10 - depth;
  if (scoreResult.winner === opponentSymbol) return depth - 10;
  if (scoreResult.winner === 'Draw') return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiSymbol;
        const score = minimax(board, depth + 1, false, aiSymbol);
        board[i] = null;
        bestScore = Math.max(bestScore, score);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = opponentSymbol;
        const score = minimax(board, depth + 1, true, aiSymbol);
        board[i] = null;
        bestScore = Math.min(bestScore, score);
      }
    }
    return bestScore;
  }
}

// Find the absolute best move on the board for a symbol
export function getBestMove(board: BoardState, symbol: 'X' | 'O'): number {
  let bestScore = -Infinity;
  let bestMove = -1;

  // Let's grab all empty moves
  const availableMoves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) availableMoves.push(i);
  }

  // If empty board, take a random corner or center to look natural
  if (availableMoves.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = symbol;
      const score = minimax(board, 0, false, symbol);
      board[i] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove !== -1 ? bestMove : availableMoves[0];
}

// Heuristic moves for simpler difficulties
function findWinningOrBlockingMove(board: BoardState, symbol: 'X' | 'O'): number {
  const opponent = symbol === 'X' ? 'O' : 'X';
  const winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  // 1. Can we win in this turn?
  for (const line of winLines) {
    const [a, b, c] = line;
    const vals = [board[a], board[b], board[c]];
    const symbolCount = vals.filter(v => v === symbol).length;
    const emptyCount = vals.filter(v => v === null).length;
    if (symbolCount === 2 && emptyCount === 1) {
      if (board[a] === null) return a;
      if (board[b] === null) return b;
      if (board[c] === null) return c;
    }
  }

  // 2. Can we block the opponent's immediate win?
  for (const line of winLines) {
    const [a, b, c] = line;
    const vals = [board[a], board[b], board[c]];
    const opponentCount = vals.filter(v => v === opponent).length;
    const emptyCount = vals.filter(v => v === null).length;
    if (opponentCount === 2 && emptyCount === 1) {
      if (board[a] === null) return a;
      if (board[b] === null) return b;
      if (board[c] === null) return c;
    }
  }

  return -1;
}

// Generate an AI move based on difficulty
export function getAIMove(board: BoardState, aiSymbol: 'X' | 'O', difficulty: AIDifficulty): number {
  const availableMoves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) availableMoves.push(i);
  }

  if (availableMoves.length === 0) return -1;

  // 1. IMPOSSIBLE (Perfect Minimax AI)
  if (difficulty === 'impossible') {
    return getBestMove(board, aiSymbol);
  }

  // Heuristics for winning/blocking moves (vital for Medium and Hard)
  const trickMove = findWinningOrBlockingMove(board, aiSymbol);

  // 2. EASY (75% Random, 25% Smart block/win)
  if (difficulty === 'easy') {
    if (trickMove !== -1 && Math.random() < 0.25) {
      return trickMove;
    }
    // Take random available move
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  // 3. MEDIUM (40% Random, 60% Smart block/win/center-strategy)
  if (difficulty === 'medium') {
    if (trickMove !== -1 && Math.random() < 0.65) {
      return trickMove;
    }
    // Prefer center if empty
    if (board[4] === null && Math.random() < 0.5) return 4;
    // Otherwise random
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  // 4. HARD (20% Random/Heuristics, 80% Perfect Minimax)
  if (difficulty === 'hard') {
    if (Math.random() < 0.8) {
      return getBestMove(board, aiSymbol);
    }
    if (trickMove !== -1) return trickMove;
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  return availableMoves[0];
}

// Simulated robotic thinking latency helper
export function getAIDelay(difficulty: AIDifficulty): number {
  switch (difficulty) {
    case 'easy': return 400;
    case 'medium': return 700;
    case 'hard': return 900;
    case 'impossible': return 1200;
    default: return 800;
  }
}

// Predict win chance percentage for current player symbol
export function calculateWinChance(board: BoardState, activeSymbol: 'X' | 'O'): { player1: number; player2: number } {
  // Let's run minimax score evaluations on remaining board states
  const availableCount = board.filter(c => c === null).length;
  if (availableCount === 9) return { player1: 50, player2: 50 };

  const winnerCheck = checkWinner(board);
  if (winnerCheck.winner === 'X') return { player1: 100, player2: 0 };
  if (winnerCheck.winner === 'O') return { player1: 0, player2: 100 };
  if (winnerCheck.winner === 'Draw') return { player1: 50, player2: 50 };

  // Heuristic evaluation based on double threats
  let xScore = 0;
  let oScore = 0;

  const winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  winLines.forEach(line => {
    const [a, b, c] = line;
    const cells = [board[a], board[b], board[c]];
    const xCount = cells.filter(v => v === 'X').length;
    const oCount = cells.filter(v => v === 'O').length;
    const emptyCount = cells.filter(v => v === null).length;

    if (xCount === 2 && emptyCount === 1) xScore += 3;
    if (oCount === 2 && emptyCount === 1) oScore += 3;
    if (xCount === 1 && emptyCount === 2) xScore += 1;
    if (oCount === 1 && emptyCount === 2) oScore += 1;
  });

  const total = xScore + oScore || 1;
  const p1Chance = Math.max(10, Math.min(90, Math.round((xScore / total) * 100)));
  const p2Chance = 100 - p1Chance;

  return { player1: p1Chance, player2: p2Chance };
}
