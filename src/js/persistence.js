/**
 * @fileoverview
 * Saves and restores the game state from localStorage.
 */

import { getState, restoreState } from "./state";

const STORAGE_KEY = "tic-tac-toe-state";

/**
 * Checks whether a value is a valid player mark.
 * @param {*} mark - The value to validate.
 * @returns {boolean} True if the value is "X" or "O".
 */
const isValidMark = (mark) => {
  return mark === "X" || mark === "O";
};

/**
 * Checks whether a saved game state has the expected structure
 * and valid values.
 * @param {*} savedState - The parsed value from localStorage.
 * @returns {boolean} True if the saved state is valid.
 */
const isValidSavedState = (savedState) => {
  if (!savedState || typeof savedState !== "object") {
    return false;
  }

  if (
    !Array.isArray(savedState.board) ||
    savedState.board.length !== 9 ||
    !savedState.board.every((cell) => cell === null || isValidMark(cell))
  ) {
    return false;
  }

  if (!isValidMark(savedState.roundStarter)) {
    return false;
  }

  if (!isValidMark(savedState.player1Mark)) {
    return false;
  }

  if (!isValidMark(savedState.currentPlayer)) {
    return false;
  }

  if (
    savedState.mode !== "cpu" &&
    savedState.mode !== "player" &&
    savedState.mode !== null
  ) {
    return false;
  }

  if (
    !savedState.scores ||
    typeof savedState.scores !== "object" ||
    typeof savedState.scores.X !== "number" ||
    typeof savedState.scores.O !== "number" ||
    typeof savedState.scores.ties !== "number"
  ) {
    return false;
  }

  if (typeof savedState.gameActive !== "boolean") {
    return false;
  }

  return true;
};

/**
 * Removes the saved game from localStorage, swallowing any storage
 * failure (e.g. blocked storage, private browsing) rather than
 * throwing. Used internally whenever saved data needs to be cleared
 * as a side effect of another operation (e.g. discarding invalid or
 * unreadable saved state).
 */
const safeRemoveSavedGame = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    console.warn(
      "[persistence.js] Failed to remove saved game — storage unavailable.",
    );
  }
};

/**
 * Saves the current game state to localStorage.
 * Storage failures (e.g. blocked storage, private browsing, full
 * quota) are caught and logged — the game continues normally with
 * in-memory state only, without interrupting gameplay.
 */
export const saveGame = () => {
  const state = getState();

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    console.warn("[persistence.js] Failed to save game — storage unavailable.");
  }
};

/**
 * Loads a previously saved game state.
 *
 * Invalid or corrupted saved data is removed from localStorage
 * and the game starts normally without restoring it. Storage
 * failures (e.g. blocked storage, private browsing) are caught
 * and treated the same way — no saved game is restored, and the
 * game continues normally with in-memory state.
 *
 * @returns {boolean} True if a valid saved game was restored.
 */
export const loadGame = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return false;

    const savedState = JSON.parse(saved);

    if (!isValidSavedState(savedState)) {
      safeRemoveSavedGame();
      return false;
    }

    restoreState(savedState);

    return true;
  } catch {
    safeRemoveSavedGame();
    return false;
  }
};

/**
 * Removes the saved game from localStorage.
 */
export const clearSavedGame = () => {
  safeRemoveSavedGame();
};
