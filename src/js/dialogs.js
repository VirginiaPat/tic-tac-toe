/**
 * @fileoverview
 * Opens and closes the game's <dialog> elements. Knows nothing about
 * game state or flow — callers are responsible for computing the
 * message, winner mark, and round result text before calling
 * showResultDialog, and for deciding when each dialog should open/close.
 */

import { dom } from "./dom";

/**
 * Fills the results dialog with the round's outcome and opens it.
 * @param {Object} result
 * @param {string} [result.message] - Win/loss message (e.g. "You won!"). Omit or pass "" for a tie.
 * @param {"X"|"O"|null} result.mark - The winning mark, or null for a tie.
 * @param {string} result.roundResultText - Text shown next to the mark icon (e.g. "takes the round", "round tied").
 */
export const showResultDialog = ({ message, mark, roundResultText }) => {
  dom.resultsModal.showModal();
  dom.winOrLostText.innerHTML = message ? message : "";
  dom.roundResultText.innerHTML = roundResultText;

  dom.roundResultText.classList.remove(
    "player-x-wins",
    "player-o-wins",
    "round-tied",
  );

  if (mark === "X") {
    dom.winnerOImg.classList.add("hidden");
    dom.winnerXImg.classList.remove("hidden");
    dom.roundResultText.classList.add("player-x-wins");
  } else if (mark === "O") {
    dom.winnerXImg.classList.add("hidden");
    dom.winnerOImg.classList.remove("hidden");
    dom.roundResultText.classList.add("player-o-wins");
  } else if (mark === null) {
    dom.winnerOImg.classList.add("hidden");
    dom.winnerXImg.classList.add("hidden");
    dom.roundResultText.classList.add("round-tied");
  }
};

/**
 * Prevents the results dialog from being dismissed via Escape.
 * The dialog demands a decision (Quit or Next round) — dismissing
 * it without choosing would leave gameActive false with no way
 * to continue except a page reload.
 */
dom.resultsModal.addEventListener("cancel", (e) => e.preventDefault());

/**
 * Closes the results dialog.
 */
export const hideResultDialog = () => {
  dom.resultsModal.close();
};

/**
 * Opens the restart-confirmation dialog.
 */
export const showRestartGameDialog = () => {
  dom.restartDialog.showModal();
};

/**
 * Closes the restart-confirmation dialog.
 */
export const hideRestartGameDialog = () => {
  dom.restartDialog.close();
};
