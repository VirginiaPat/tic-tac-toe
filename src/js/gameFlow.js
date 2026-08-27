/**
 * @fileoverview
 * Orchestrates full game-flow actions that span multiple modules —
 * starting a new game, starting/restarting a round, handling the CPU turn,
 * and quitting.
 *
 * This module combines state updates, board resets, and view/dialog
 * switching into single, meaningful actions that index.js can wire
 * directly to buttons and events.
 */

import { dom } from "./dom";
import {
  activateGame,
  setRoundStarter,
  resetScores,
  resetBoardState,
  setPlayer1Mark,
  getPlayer1Mark,
  setMode,
  getMode,
  setCurrentPlayer,
  getCurrentPlayer,
  getRoundStarter,
  switchStarter,
  getGameActive,
  deactivateGame,
  incrementRoundId,
  getRoundId,
} from "./state";
import { resetBoardUI, playCpuTurn, setBoardDisabled } from "./board";
import { showBoard, showMenu } from "./viewManager";
import {
  hideRestartGameDialog,
  hideResultDialog,
  showResultDialog,
} from "./dialogs";
import { renderScoreLabels, renderScoreTotals } from "./scoreBoard";
import { saveGame, clearSavedGame } from "./persistence";

/**
 * Reads which mark is currently selected in the new-game menu's radio group.
 * @returns {"X"|"O"|undefined} The selected mark, or undefined if somehow neither radio is checked.
 */
const getSelectedPlayer1Mark = () => {
  if (dom.markRadioX.checked) {
    const player1MarkChosen = dom.markRadioX.value;
    return player1MarkChosen;
  } else if (dom.markRadioO.checked) {
    const player1MarkChosen = dom.markRadioO.value;
    return player1MarkChosen;
  }
};

/**
 * Resets state and the board UI back to a brand-new-game baseline.
 * The game becomes active, the first round starts with X,
 * scores are reset, and the board is cleared.
 * This function does not modify the game mode, player1Mark,
 * or view visibility.
 */
const resetGameToInitialState = () => {
  activateGame();
  setRoundStarter("X");
  setCurrentPlayer("X");
  resetScores();
  renderScoreTotals();
  resetBoardState();
  resetBoardUI();
  incrementRoundId();
};

/**
 * Starts a brand-new game.
 * Reads the selected Player 1 mark, stores the selected mode,
 * resets the game state, renders the score labels, and displays
 * the game board.
 * @param {"cpu"|"player"} mode - The selected game mode.
 */
export const startNewGame = (mode) => {
  const player1Mark = getSelectedPlayer1Mark();
  setPlayer1Mark(player1Mark);
  setMode(mode);
  renderScoreLabels();
  resetGameToInitialState();
  showBoard();
  saveGame();
};

/**
 * Starts a new round with the given starting mark.
 * Activates the game, sets the current player and round starter,
 * and clears the board state and UI.
 * Scores and game mode are not modified.
 * @param {"X"|"O"} starterMark - The mark that starts the round.
 */
const startRound = (starterMark) => {
  activateGame();
  setCurrentPlayer(starterMark);
  setRoundStarter(starterMark);
  resetBoardState();
  resetBoardUI();
  incrementRoundId();
};

/**
 * Creates a promise that resolves after the specified amount of time.
 * Used to add a short delay before the CPU makes its move.
 * @param {number} ms - The delay duration in milliseconds.
 * @returns {Promise<void>} A promise that resolves after the delay.
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Plays a CPU turn when the current player is controlled by the CPU.
 * Does nothing when:
 * - the current mode is not CPU mode, or
 * - it is currently the human player's turn.
 * While the CPU is thinking, the board is disabled and a short
 * delay is applied before calculating and playing the CPU's move.
 *
 * @returns {Promise<
 *   {winner: "X"|"O"|null, line: Array<number>|null}|null
 * >} The result of the CPU move if the round ends, otherwise null.
 */
export const playCpuTurnIfNeeded = async () => {
  if (getMode() !== "cpu") return null;
  if (!getGameActive()) return null;

  const currentPlayer = getCurrentPlayer();
  const player1Mark = getPlayer1Mark();

  if (currentPlayer === player1Mark) return null;

  const expectedRoundId = getRoundId();

  setBoardDisabled(true);

  await wait(500);

  if (getRoundId() !== expectedRoundId) return null;

  const result = playCpuTurn();
  if (!result) setBoardDisabled(false);

  return result;
};

/**
 * Restarts the current round using the same starter as before.
 * Scores are preserved. The restart confirmation dialog is closed
 * after the round has been reset.
 */
export const confirmRestart = () => {
  const roundStarter = getRoundStarter();

  startRound(roundStarter);
  saveGame();
  hideRestartGameDialog();
};

/**
 * Starts the next round after a completed round.
 * The result dialog is closed, the round starter is switched,
 * and a new round begins with the new starter.
 */
export const startNextRound = () => {
  hideResultDialog();
  switchStarter();

  const roundStarter = getRoundStarter();
  startRound(roundStarter);
  saveGame();
};

/**
 * Resets state and the board UI back to a quit baseline.
 * The game becomes inactive, scores are reset, and the board
 * is cleared. This function does not modify roundStarter,
 * currentPlayer, mode, or view visibility — mode and view are
 * handled separately by handleQuit.
 */
const resetToQuitState = () => {
  deactivateGame();
  resetScores();
  renderScoreTotals();
  resetBoardState();
  resetBoardUI();
};

/**
 * Quits the current game: closes the results dialog, resets state and
 * the board, clears the selected mode, and returns to the new-game menu.
 */
export const handleQuit = () => {
  resetToQuitState();
  setMode(null);
  hideResultDialog();
  clearSavedGame();
  showMenu();
};

/**
 * Computes and shows the round result dialog for a completed round.
 * For a tie, shows a blank message with "ROUND TIED". For a win,
 * picks the message based on mode ("cpu": YOU WON!/OH NO, YOU LOST...;
 * "player": PLAYER 1 WINS!/PLAYER 2 WINS!) depending on whether the
 * winner matches player1Mark.
 * @param {{winner: "X"|"O"|null, line: Array<number>|null}} result - The result returned by checkWinner.
 */
export const showRoundResult = (result) => {
  //result is tie
  if (result.winner === null) {
    showResultDialog({
      message: "",
      mark: null,
      roundResultText: "ROUND TIED",
    });
    return;
  }

  //there is a winner
  const mode = getMode();
  const player1 = getPlayer1Mark();

  const player1Wins = result.winner === player1;

  let message;
  if (mode === "cpu") {
    message = player1Wins ? "YOU WON!" : "OH NO, YOU LOST...";
  } else {
    message = player1Wins ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!";
  }

  showResultDialog({
    message,
    mark: result.winner,
    roundResultText: "takes the round",
  });
};
