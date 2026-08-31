/**
 * @fileoverview
 * Single source of truth for the game's state. Other modules never mutate "state"
 * directly - always through the exported functions here, so every state change
 * happens in one predictable, easy-to-trace place.
 */

/**
 * Central game state object. Not exported — all access must go through
 * the getter and setter functions below to preserve encapsulation.
 */
const state = {
  board: Array(9).fill(null),
  roundStarter: "X",
  player1Mark: "X",
  currentPlayer: "X",
  mode: null,
  scores: { X: 0, O: 0, ties: 0 },
  gameActive: false,
  roundId: 0,
};

/**
 * Returns a shallow copy of the board array, so callers can safely
 * read it without being able to mutate the internal state directly.
 * @returns {Array<"X"|"O"|null>} A copy of the current board (9 cells, "X" | "O" | null).
 */
export const getBoard = () => {
  const stateBoardCopy = Array.from(state.board);
  return stateBoardCopy;
};

/**
 * @returns {"X"|"O"} The mark that will start the current round.
 */
export const getRoundStarter = () => {
  return state.roundStarter;
};

/**
 * @returns {"X"|"O"} Player 1's chosen mark.
 */
export const getPlayer1Mark = () => {
  return state.player1Mark;
};

/**
 * @returns {"X"|"O"} The mark whose turn currently is.
 */
export const getCurrentPlayer = () => {
  return state.currentPlayer;
};

/**
 * @returns {"cpu"|"player"|null} The current game mode (e.g. "cpu" | "player"), or null if not yet chosen.
 */
export const getMode = () => {
  return state.mode;
};

/**
 * Returns a shallow copy of the scores object, so callers can safely
 * read it without being able to mutate the internal state directly.
 * @returns {{X: number, O: number, ties: number}} A copy of the current scores.
 */
export const getScores = () => {
  const stateGetScoresCopy = Object.assign({}, state.scores);
  return stateGetScoresCopy;
};

/**
 * @returns {boolean} Whether a round is currently active (in progress).
 */
export const getGameActive = () => {
  return state.gameActive;
};

/**
 * Sets a mark on a given board cell.
 * Does NOT validate the index or check if the cell is already occupied —
 * that responsibility belongs to the calling module (e.g. board.js).
 * @param {number} index - Board cell index (0-8).
 * @param {"X"|"O"} mark - The mark to place.
 */
export const setCellValue = (index, mark) => {
  state.board[index] = mark;
};

/**
 * Sets which mark will start the current round.
 * @param {"X"|"O"} mark
 */
export const setRoundStarter = (mark) => {
  state.roundStarter = mark;
};

/**
 * Sets player 1's chosen mark.
 * @param {"X"|"O"} mark
 */
export const setPlayer1Mark = (mark) => {
  state.player1Mark = mark;
};

/**
 * Sets whose turn it currently is.
 * @param {"X"|"O"} mark
 */
export const setCurrentPlayer = (mark) => {
  state.currentPlayer = mark;
};

/**
 * Sets the current game mode.
 * @param {"cpu"|"player"} mode
 */
export const setMode = (mode) => {
  state.mode = mode;
};

/**
 * Increments the score for a given key by 1.
 * @param {"X"|"O"|"ties"} key
 */
export const incrementScore = (key) => {
  state.scores[key] += 1;
};

/**
 * Marks the current round as inactive (e.g. after a win or tie).
 */
export const deactivateGame = () => {
  state.gameActive = false;
};

/**
 * Marks the current round as active (in progress).
 */
export const activateGame = () => {
  state.gameActive = true;
};

/**
 * Switches "currentPlayer" between "X" and "O"
 */
export const switchTurn = () => {
  state.currentPlayer = state.currentPlayer === "X" ? "O" : "X";
};

/**
 * Switches "roundStarter" between "X" and "O"
 */
export const switchStarter = () => {
  state.roundStarter = state.roundStarter === "X" ? "O" : "X";
};

/**
 * @returns {number} The current round's identifier, incremented every
 * time a new round starts. Used to detect and discard stale pending
 * async actions (e.g. a delayed CPU move) from a previous round.
 */
export const getRoundId = () => state.roundId;

/**
 * Increments the round identifier, marking the start of a new round.
 * Any pending async action holding an older roundId should treat
 * itself as stale and abort.
 */
export const incrementRoundId = () => {
  state.roundId += 1;
};

/**
 * Resets the board to 9 empty cells.
 */
export const resetBoardState = () => {
  state.board = Array(9).fill(null);
};

/**
 * Resets all scores (X, O, ties) to 0.
 */
export const resetScores = () => {
  state.scores = { X: 0, O: 0, ties: 0 };
};

/**
 * Returns a deep copy of the persistable game state (excludes
 * roundId, which is a runtime-only concept used to detect stale
 * pending async actions and is never saved to localStorage).
 * Used for persistence in localStorage.
 * @returns {{
 *   board: Array<"X"|"O"|null>,
 *   roundStarter: "X"|"O",
 *   player1Mark: "X"|"O",
 *   currentPlayer: "X"|"O",
 *   mode: "cpu"|"player"|null,
 *   scores: {X:number,O:number,ties:number},
 *   gameActive:boolean
 * }}
 */
export const getState = () => {
  const { roundId, ...persistableState } = state;
  return structuredClone(persistableState);
};

/**
 * Replaces the current game state with a previously saved one.
 * roundId is intentionally excluded from the merge and left
 * untouched, even if present in savedState (e.g. from manually
 * edited localStorage) — it is a runtime-only concept, not part
 * of persisted state (see getState), and must never be set from
 * external data.
 * @param {ReturnType<typeof getState>} savedState
 */
export const restoreState = (savedState) => {
  const { roundId, ...restorableState } = savedState;
  Object.assign(state, structuredClone(restorableState));
};
