/**
 * @fileoverview
 * Saves and restores the game state from localStorage.
 */

import { getState, restoreState } from "./state";

const STORAGE_KEY = "tic-tac-toe-state";

/**
 * Saves the current game state to localStorage.
 */
export const saveGame = () => {
  const state = getState();

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

/**
 * Loads a previously saved game state.
 *
 * @returns {boolean} True if a saved game was restored.
 */
export const loadGame = () => {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return false;

  restoreState(JSON.parse(saved));

  return true;
};

/**
 * Removes the saved game from localStorage.
 */
export const clearSavedGame = () => {
  localStorage.removeItem(STORAGE_KEY);
};
