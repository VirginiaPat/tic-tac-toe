/**
 * @fileoverview - Renders score totals and player labels into the scoreboard DOM. Reads from state.js but never mutates it - score changes happen through state.js's incrementScore / resetScores, this module only reflects whatever the current state is onto the screen.
 */

import { dom } from "./dom.js";
import { getState } from "./state.js";

/**
 * @typedef {'X'|'O'}Mark
 */

/**
 * @typedef {'cpu'|'player'}GameMode
 */

/**
 * Updates the "You" / "(CPU)" / "(P1)" / "(P2)" labels next to the X and O totals, based on the current game mode and which mark player 1 chose. *
 *
 * @param {GameMode} mode
 * @param {Mark} player1Mark
 * @returns {void}
 */
export const renderScoreLabels = (mode, player1Mark) => {
  const player2Mark = player1Mark === "X" ? "O" : "X";

  const labels =
    mode === "cpu"
      ? { [player1Mark]: "(YOU)", [player2Mark]: "(CPU)" }
      : { [player1Mark]: "(P1)", [player2Mark]: "(P2)" };

  dom.xScoreName.textContent = labels.X;
  dom.oScoreName.textContent = labels.O;
};

/**
 * Writes the current score totals (X,O,ties) from state into the scoreboard DOM
 * @returns {void}
 */
export const renderScoreTotals = () => {
  const { scores } = getState();

  dom.xScoreTotal.textContent = String(scores.X);
  dom.oScoreTotal.textContent = String(scores.O);
  dom.tiesScoreTotal.textContent = String(scores.ties);
};
