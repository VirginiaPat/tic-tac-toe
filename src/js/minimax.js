/**
 * @fileoverview
 * Implements the minimax algorithm used by the CPU to determine
 * the best possible move in a tic-tac-toe game.
 * The algorithm recursively evaluates every possible future game state
 * and assigns a score to each outcome. The CPU tries to maximize its
 * score while the opponent tries to minimize it.
 */

import { checkWinner, isBoardFull } from "./winLogic";

/**
 * Scores used by the minimax algorithm to evaluate terminal game states.
 * A higher score is better for the CPU.
 * @type {{WIN: number, LOSE: number, TIE: number}}
 */
const SCORES = { WIN: 10, LOSE: -10, TIE: 0 };

/**
 * Returns the indices of all empty cells on the board.
 * @param {Array<"X"|"O"|null>} board - The board to inspect.
 * @returns {number[]} An array containing the indices of empty cells.
 */
const getEmptyIndices = (board) => {
  const emptyIndices = board.reduce((indices, mark, index) => {
    if (mark === null) indices.push(index);
    return indices;
  }, []);
  return emptyIndices;
};

/**
 * Recursively evaluates all possible future game states using minimax.
 * The CPU attempts to maximize the score while the opponent attempts
 * to minimize it. The depth is used to prefer faster wins and slower losses.
 * @param {Array<"X"|"O"|null>} board - The board state being evaluated.
 * @param {"X"|"O"} markToPlay - The mark whose turn is currently being simulated.
 * @param {"X"|"O"} aiMark - The mark controlled by the CPU.
 * @param {"X"|"O"} opponentMark - The mark controlled by the human player.
 * @param {number} depth - The recursion depth used to evaluate how quickly
 * the game reaches a terminal state.
 * @returns {number} The minimax score for the given board state.
 */
const minimax = (board, markToPlay, aiMark, opponentMark, depth) => {
  // Base case check: has this branch of the simulation already ended?
  const result = checkWinner(board);
  const isTie = isBoardFull(board);

  // Terminal states — stop recursing and return a score.
  // Subtracting/adding "depth" makes the CPU prefer winning sooner
  // and losing later, instead of being indifferent between a fast
  // win and a slow one (both score 10 without depth).
  if (result.winner === aiMark) return SCORES.WIN - depth;
  if (result.winner === opponentMark) return SCORES.LOSE + depth;
  if (isTie) return SCORES.TIE;

  // Whose turn is being simulated determines whether we're
  // looking for the highest score (CPU's turn) or the lowest
  // score (opponent's turn, assumed to play optimally against us).
  const isMaximizing = markToPlay === aiMark;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  // Try every possible move from this board state.
  for (const index of getEmptyIndices(board)) {
    // Simulate placing the mark...
    board[index] = markToPlay;

    // ...recurse one play deeper, flipping whose turn it is...
    const score = minimax(
      board,
      markToPlay === aiMark ? opponentMark : aiMark,
      aiMark,
      opponentMark,
      depth + 1,
    );

    // ...then undo the simulated move (backtracking) so the same
    // board array can be reused for the next iteration/branch.
    board[index] = null;

    // Keep whichever score is best for whoever's turn this is.
    bestScore = isMaximizing
      ? Math.max(bestScore, score)
      : Math.min(bestScore, score);
  }

  return bestScore;
};

/**
 * Determines the best move for the CPU using the minimax algorithm.
 * The function evaluates every currently empty cell, simulates the CPU
 * playing there, and selects the move with the highest resulting score.
 * @param {Array<"X"|"O"|null>} board - A copy of the current game board.
 * @param {"X"|"O"} aiMark - The mark controlled by the CPU.
 * @returns {number} The board index selected as the CPU's best move.
 */
export const findBestMove = (board, aiMark) => {
  const opponentMark = aiMark === "X" ? "O" : "X";
  const emptyIndices = getEmptyIndices(board);

  let bestScore = -Infinity;
  // Default to the first empty cell so there's always a valid
  // fallback move, even in the unlikely case every score ties
  // with -Infinity (never happens in practice, but keeps this safe).
  let bestMove = emptyIndices[0];

  // Try each empty cell as the CPU's move, and ask minimax to
  // evaluate how that choice plays out for the *opponent's* turn
  // next (hence starting minimax with opponentMark, depth 0).
  for (const index of emptyIndices) {
    board[index] = aiMark;
    const score = minimax(board, opponentMark, aiMark, opponentMark, 0);
    board[index] = null;

    // Keep the first move seen with the highest score.
    // (Ties keep the earlier index — see minimax.js discussion
    // on randomizing among equally-good moves.)
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return bestMove;
};
