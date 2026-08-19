/**
 * @fileoverview
 * Orchestrates full game-flow actions that span multiple modules —
 * starting a new game, starting/restarting a round, and quitting.
 * Combines state updates, board resets, and view/dialog switching into
 * single, meaningful actions that index.js can wire directly to buttons.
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
  getRoundStarter,
  switchStarter,
} from "./state";
import { resetBoardUI } from "./board";
import { showBoard, showMenu } from "./viewManager";
import {
  hideRestartGameDialog,
  hideResultDialog,
  showResultDialog,
} from "./dialogs";

import { renderScoreLabels, renderScoreTotals } from "./scoreBoard";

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
 * Resets state and the board UI back to a brand-new-game baseline:
 * active game, round/turn starting with "X", scores and board cleared.
 * Does not touch mode, player1Mark, or view visibility — callers handle those.
 */
const resetGameToInitialState = () => {
  activateGame();
  setRoundStarter("X");
  setCurrentPlayer("X");
  resetScores();
  renderScoreTotals();
  resetBoardState();
  resetBoardUI();
};

/**
 * Starts a brand-new game: reads the selected mark, stores it and the
 * chosen mode, resets everything to the initial state, and shows the board.
 * @param {"cpu"|"player"} mode - The mode selected via the "New Game" button pressed.
 */
export const startNewGame = (mode) => {
  const player1Mark = getSelectedPlayer1Mark();
  setPlayer1Mark(player1Mark);
  setMode(mode);
  renderScoreLabels();
  resetGameToInitialState();
  showBoard();
};

/**
 * Starts a round with the given starting mark: activates the game,
 * sets the current player and round starter, and clears the board
 * (state and UI). Does not touch scores or mode.
 * @param {"X"|"O"} starterMark - The mark that plays first this round.
 */
const startRound = (starterMark) => {
  activateGame();
  setCurrentPlayer(starterMark);
  setRoundStarter(starterMark);
  resetBoardState();
  resetBoardUI();
};

/**
 * Restarts the current round with the same starter as before, then
 * closes the restart-confirmation dialog. Scores are left untouched.
 */
export const confirmRestart = () => {
  const roundStarter = getRoundStarter();

  startRound(roundStarter);
  hideRestartGameDialog();
};

/**
 * Starts the next round after a win or tie: closes the results dialog,
 * alternates the round starter (per the game's turn-order rule), and
 * starts the round with it.
 */
export const startNextRound = () => {
  hideResultDialog();
  switchStarter();

  const roundStarter = getRoundStarter();
  startRound(roundStarter);
};

/**
 * Quits the current game: closes the results dialog, resets state and
 * the board, clears the selected mode, and returns to the new-game menu.
 */
export const handleQuit = () => {
  resetGameToInitialState();
  setMode(null);
  hideResultDialog();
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
