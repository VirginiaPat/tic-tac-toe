/**
 * @fileoverview
 * Entry point of the application.
 * This module is responsible only for wiring DOM events to the
 * appropriate game-flow and board actions. Game logic and state
 * management are handled by their respective modules.
 */

import { dom } from "./dom";
import {
  getMode,
  getCurrentPlayer,
  getPlayer1Mark,
  getGameActive,
} from "./state";
import {
  startNewGame,
  handleQuit,
  confirmRestart,
  startNextRound,
  showRoundResult,
  playCpuTurnIfNeeded,
} from "./gameFlow";
import { loadGame } from "./persistence";
import { showRestartGameDialog, hideRestartGameDialog } from "./dialogs";
import {
  handleCellClick,
  renderBoardFromState,
  renderCompletedRoundUI,
  setBoardDisabled,
} from "./board";
import { renderScoreLabels, renderScoreTotals } from "./scoreBoard";
import { showBoard } from "./viewManager";

/**
 * Restores a saved game from localStorage when the application loads.
 * After restoring the board and scoreboard, checks whether it is
 * currently the CPU's turn. If so, the CPU immediately continues
 * the saved game with its move.
 */
const restoreSavedGame = async () => {
  if (!loadGame()) return;

  renderScoreLabels();
  renderScoreTotals();
  renderBoardFromState();
  showBoard();

  if (!getGameActive()) {
    const result = renderCompletedRoundUI();
    setBoardDisabled(true);
    showRoundResult(result);
    return;
  }

  const result = await playCpuTurnIfNeeded();

  if (result) showRoundResult(result);
};

restoreSavedGame();

/**
 * Starts a new game against the CPU when the "New Game (vs CPU)"
 * button is clicked.
 * After the game is initialized, checks whether the CPU should
 * make the opening move.
 */
dom.newGameVsCpuBtn.addEventListener("click", async () => {
  startNewGame("cpu");

  // if cpu is X, it should make the opening move immediately
  const result = await playCpuTurnIfNeeded();

  if (result) showRoundResult(result);
});

/**
 * Starts a new player-vs-player game when the
 * "New Game (vs Player)" button is clicked.
 */
dom.newGameVsPlayerBtn.addEventListener("click", () => {
  startNewGame("player");
});

/**
 * Handles clicks on all tic-tac-toe board cells.
 * In player-vs-player mode, the clicked cell is played immediately.
 * In CPU mode, the click is accepted only when it is the human
 * player's turn. After the human move, the CPU is given its turn.
 */
dom.cells.forEach((cell) => {
  cell.addEventListener("click", async (e) => {
    const mode = getMode();

    // ---------------- Player vs Player ----------------
    if (mode === "player") {
      const result = handleCellClick(e);

      if (result) {
        setBoardDisabled(true);
        showRoundResult(result);
      }

      return;
    }

    // ---------------- Player vs CPU ----------------
    if (mode === "cpu") {
      // Ignore clicks while it's CPU's turn.
      if (getCurrentPlayer() !== getPlayer1Mark()) return;

      // Human move.
      const result = handleCellClick(e);

      if (result) {
        showRoundResult(result);
        return;
      }

      // CPU move.
      const cpuResult = await playCpuTurnIfNeeded();

      if (cpuResult) showRoundResult(cpuResult);
    }
  });
});

/**
 * Opens the restart confirmation dialog when the restart button
 * is clicked.
 */
dom.restartBtn.addEventListener("click", showRestartGameDialog);

/**
 * Closes the restart confirmation dialog when the user cancels.
 */
dom.cancelRestartBtn.addEventListener("click", hideRestartGameDialog);

/**
 * Restarts the current round when the user confirms the restart.
 * After restarting, checks whether the CPU should make the
 * opening move.
 */
dom.confirmRestartBtn.addEventListener("click", async () => {
  confirmRestart();

  const result = await playCpuTurnIfNeeded();

  if (result) showRoundResult(result);
});

/**
 * Starts the next round when the user clicks "Next round".
 * After the new round is initialized, checks whether the CPU
 * should make the opening move.
 */
dom.nextRoundBtn.addEventListener("click", async () => {
  startNextRound();

  const result = await playCpuTurnIfNeeded();

  if (result) showRoundResult(result);
});

/**
 * Quits the current game and returns to the new-game menu.
 */
dom.quitBtn.addEventListener("click", handleQuit);
