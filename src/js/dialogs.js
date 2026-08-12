/**
 * @fileoverview
 * Prepares the results dialog content (win/lose/tie text, winner icon, result color) and handles opening/closing both dialogs, including returning focus to whatever triggered them.
 */

import { dom } from "./dom.js";
import { setPlayer1Mark } from "./state.js";

/**
 * @typedef {'X'|'O'} Mark
 */

/**
 * @typedef {'cpu'|'player'} GameMode
 */

/**
 * @typedef {import ('./winLogic.js').Result } Result
 */

/**
 * Tracks the element that has focus before a dialog was open, so it can be restored on close.
 */
let lastFocusedElement = null;

/**
 * Sets 'You won" / "You lost" / "It's a tie" heading text inside the result dialog, based on the outcome and game mode
 *
 * @param {Result} result
 * @param {GameMode} mode
 * @param {Mark} player1Mark
 * @returns {void}
 */
const setWinOrLostText = (result, mode, player1Mark) => {
  if (result.isTie) {
    dom.winOrLostText.textContent = " ";
    return;
  }

  if (mode === "cpu") {
    dom.winOrLostText.textContent =
      result.winner === player1Mark ? "YOU WON!" : "OH NO, YOU LOST...";
    return;
  }

  dom.winOrLostText.textContent =
    result.winner === player1Mark ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!";
};

/**
 * Shows the correct winner icon (X or O), or hides both on a tie.
 *
 * @param {Result} result
 */
const setWinnerIcon = (result) => {
  dom.winnerXImg.classList.toggle("hidden", result.winner !== "X");
  dom.winnerOImg.classList.toggle("hidden", result.winner !== "O");
};

/**
 * Sets the "takes the round" / "Round tied" text and its color class (player-x-wins / player-o-wins / round-tied) on the round result text
 *
 * @param {Result} result
 * @returns {void}
 */
const setRoundResultText = (result) => {
  dom.roundResultText.classList.remove(
    "player-x-wins",
    "player-o-wins",
    "round-tied",
  );

  if (result.isTie) {
    dom.roundResultText.textContent = "ROUND TIED";
    dom.roundResultText.classList.add("round-tied");
    return;
  }

  dom.roundResultText.textContent = "TAKES THE ROUND";
  dom.roundResultText.classList.add(
    result.winner === "X" ? "player-x-wins" : "player-o-wins",
  );
};

/**
 * Prepares all results dialog content and opens it.
 *
 * @param {Result} result
 * @param {GameMode} mode
 * @param {Mark} player1Mark
 */
export const openResultsModal = (result, mode, player1Mark) => {
  setWinOrLostText(result, mode, player1Mark);
  setWinnerIcon(result);
  setRoundResultText(result);

  lastFocusedElement = document.activeElement;
  if (!dom.resultsModal.open) {
    dom.resultsModal.showModal();
  }
};

/**
 * Closes the results dialog and returns focus to whatever had it before the dialog opened
 * @returns {void}
 */
export const closeResultsModal = () => {
  dom.resultsModal.close();
  lastFocusedElement?.focus();
};

/**
 * Opens the restart confirmation dialog
 *
 * @returns {void}
 */
export const openRestartDialog = () => {
  lastFocusedElement = document.activeElement;
  if (!dom.restartDialog.open) {
    dom.restartDialog.showModal();
  }
};

/**
 * Close the restart confirmation dialog and returns focus to whatever had it before the dialog opened
 *
 * @returns {void}
 */
export const closeRestartDialog = () => {
  dom.restartDialog.close();
  lastFocusedElement?.focus();
};
