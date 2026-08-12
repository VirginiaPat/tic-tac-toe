/**
 * @fileoverview
 * Logic for detecting a winning line or a full (tied) board.
 * Pure functions — they take a board array and return a result,
 * without reading or mutating any shared state.
 */

/**
 * All possible winning combinations of board indices (rows, columns, diagonals).
 * @type {Array<Array<number>>}
 */
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/**
 * Checks whether the board contains a winning line.
 * Always returns the same shape, whether or not a winner is found.
 * @param {Array<"X"|"O"|null>} board - The current board (9 cells).
 * @returns {{winner: "X"|"O"|null, line: Array<number>|null}} The winning mark and line, or null values if there is no winner.
 */
export const checkWinner = (board) => {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }

  return { winner: null, line: null };
};

/**
 * Checks whether every cell on the board is occupied.
 * @param {Array<"X"|"O"|null>} board - The current board (9 cells).
 * @returns {boolean} True if there are no empty cells left.
 */
export const isBoardFull = (board) => {
  const isFull = board.every((cell) => cell !== null);
  return isFull;
};
