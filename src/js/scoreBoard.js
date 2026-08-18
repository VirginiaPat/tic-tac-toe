/**
 * @fileoverview
 * Renders the scoreboard: player labels (mode-aware) and score totals.
 * Reads directly from state; does not mutate anything.
 */

import { dom } from "./dom.js";
import { getMode, getPlayer1Mark, getScores } from "./state.js";

/**
 * Renders the "(YOU)"/"(CPU)" or "(PLAYER 1)"/"(PLAYER 2)" labels next
 * to each mark's score box, based on the current mode and player1Mark.
 * Should be called once, right after mode/player1Mark are set for a
 * new game — they don't change again until the next "New Game".
 */
export const renderScoreLabels = () => {
  const mode = getMode();
  const player1Mark = getPlayer1Mark();

  const player2Mark = player1Mark === "X" ? "O" : "X";

  const labels =
    mode === "cpu"
      ? { [player1Mark]: "(YOU)", [player2Mark]: "(CPU)" }
      : { [player1Mark]: "(PLAYER 1)", [player2Mark]: "(PLAYER 2)" };

  dom.xScoreName.textContent = labels.X;
  dom.oScoreName.textContent = labels.O;
};

/**
 * Renders the current X/O/ties score totals from state onto the scoreboard.
 */
export const renderScoreTotals = () => {
  const { X, O, ties } = getScores();

  dom.xScoreTotal.textContent = String(X);
  dom.oScoreTotal.textContent = String(O);
  dom.tiesScoreTotal.textContent = String(ties);
};
