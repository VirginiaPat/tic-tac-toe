/**
 * @fileoverview
 * Central registry of DOM element reference used across the app.
 */

/**
 * @type {Object} dom - Object with all the selected DOM elements
 */
export const dom = {
  // Views
  newGameMenu: document.getElementById("new-game-menu"),
  startGame: document.getElementById("start-game"),

  // New game menu
  markRadioX: document.getElementById("choose-player-x"),
  markRadioO: document.getElementById("choose-player-o"),
  newGameVsCpuBtn: document.getElementById("new-game-vs-cpu"),
  newGameVsPlayerBtn: document.getElementById("new-game-vs-player"),

  // Game board
  // nextPlayerIndicator: document.getElementById("next-player"),
  turnStatus: document.getElementById("turn-status"),
  nextPlayerIconX: document.getElementById("next-player-x-icon"),
  nextPlayerIconO: document.getElementById("next-player-o-icon"),
  restartBtn: document.getElementById("restart-btn"),
  board: document.getElementById("tic-tac-toe-board"),
  cells: document.querySelectorAll(".cell"),

  // Score board
  xScoreName: document.getElementById("x-score-name-of-player"),
  oScoreName: document.getElementById("o-score-name-of-player"),
  xScoreTotal: document.getElementById("x-score-total"),
  oScoreTotal: document.getElementById("o-score-total"),
  tiesScoreTotal: document.getElementById("ties-score-total"),

  // Results dialog
  resultsModal: document.getElementById("results-modal"),
  winOrLostText: document.getElementById("win-or-lost-text"),
  winnerXImg: document.getElementById("winner-x-img"),
  winnerOImg: document.getElementById("winner-o-img"),
  roundResultText: document.getElementById("round-result-text"),
  quitBtn: document.getElementById("quit-btn"),
  nextRoundBtn: document.getElementById("next-round-btn"),

  // Restart dialog
  restartDialog: document.getElementById("restart-game-dialog"),
  cancelRestartBtn: document.getElementById("cancel-restart-btn"),
  confirmRestartBtn: document.getElementById("confirm-restart-btn"),
};

/**
 * DOM validation. Warns in the console if any expected DOM reference is missing or an expected NodeList is empty.
 * @param {Object} domObj - The DOM reference object to validate
 * @returns {void}
 */
const validateDom = (domObj) => {
  for (const [key, value] of Object.entries(domObj)) {
    const isMissing = !value;
    const isEmptyList = value instanceof NodeList && value.length === 0;

    if (isMissing || isEmptyList) {
      console.warn(`[dom.js] Missing element for key: "${key}"`);
    }
  }
};

validateDom(dom);
