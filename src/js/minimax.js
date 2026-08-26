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
  const result = checkWinner(board);
  const isTie = isBoardFull(board);

  if (result.winner === aiMark) return SCORES.WIN - depth;
  if (result.winner === opponentMark) return SCORES.LOSE + depth;
  if (isTie) return SCORES.TIE;

  const isMaximizing = markToPlay === aiMark;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  for (const index of getEmptyIndices(board)) {
    board[index] = markToPlay;
    const score = minimax(
      board,
      markToPlay === aiMark ? opponentMark : aiMark,
      aiMark,
      opponentMark,
      depth + 1,
    );
    board[index] = null;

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
  let bestMove = emptyIndices[0];

  for (const index of emptyIndices) {
    board[index] = aiMark;
    const score = minimax(board, opponentMark, aiMark, opponentMark, 0);
    board[index] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return bestMove;
};
