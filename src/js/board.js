/**
 * @fileoverview
 * Handles user interaction with the tic-tac-toe board: attaching click
 * listeners to cells, validating moves, updating state and the DOM,
 * and checking the result of each move.
 */

import { dom } from "./dom";
import { checkWinner, isBoardFull } from "./winLogic";
import {
  getBoard,
  getCurrentPlayer,
  getGameActive,
  setCellValue,
  switchTurn,
  incrementScore,
  deactivateGame,
  resetBoardState,
  resetScores,
} from "./state";

/**
 * Source paths for the filled mark icons, shown once a cell is played.
 * @type {{X: string, O: string}}
 */
const FILLED_ICON_SRC = {
  X: "../../assets/icon-x.svg",
  O: "../../assets/icon-o.svg",
};

/**
 * Source paths for the outline mark icons, shown on hover over an empty cell.
 * @type {{X: string, O: string}}
 */
const OUTLINE_ICON_SRC = {
  X: "../../assets/icon-x-outline.svg",
  O: "../../assets/icon-o-outline.svg",
};

/**
 * Updates the board's --hover-icon custom property so empty cells preview
 * the current player's mark on hover.
 * @param {"X"|"O"} mark - The mark whose outline icon should be shown.
 */
const setHoverIcon = (mark) => {
  dom.board.style.setProperty("--hover-icon", `url(${OUTLINE_ICON_SRC[mark]})`);
};

/**
 * Renders a filled mark inside a cell and disables it so it can no
 * longer be played.
 * @param {number} index - Board cell index (0-8).
 * @param {"X"|"O"} mark - The mark to render.
 */
const renderMark = (index, mark) => {
  const cell = dom.cells[index];

  const img = document.createElement("img");
  img.src = FILLED_ICON_SRC[mark];
  img.alt = "";
  img.setAttribute("aria-hidden", "true");

  cell.appendChild(img);
  cell.disabled = true;
  cell.setAttribute("aria-label", `Cell ${index + 1}, marked ${mark}`);
};

/**
 * Handles a click on a board cell: validates the move, updates state
 * and the DOM, then checks whether the round has ended.
 * @param {MouseEvent} e - The click event, fired on a `.cell` button.
 */
const handleCellClick = (e) => {
  const board = getBoard();
  let currentPlayer = getCurrentPlayer();
  const gameActive = getGameActive();
  const index = Number(e.target.dataset.cellIndex);
  const isCellTaken = board[index] !== null;

  if (!gameActive) return;
  if (isCellTaken) return;

  setCellValue(index, currentPlayer);
  renderMark(index, currentPlayer);

  const updatedBoard = getBoard();

  const result = checkWinner(updatedBoard);

  if (result.winner) {
    incrementScore(result.winner);
    deactivateGame();
    // TODO: showResultsModal
  } else if (isBoardFull(updatedBoard)) {
    incrementScore("ties");
    deactivateGame();
    // TODO: showResultsModal
  } else {
    switchTurn();
    currentPlayer = getCurrentPlayer();
    setHoverIcon(currentPlayer);
    dom.nextPlayerIndicator.setAttribute(
      "aria-label",
      `Next player is ${currentPlayer}`,
    );
  }
};

/**
 * Resets the visual state of every cell — clears any rendered mark,
 * re-enables the button, restores its empty aria-label, and updates
 * the hover icon to match the current player. Does not touch state;
 * callers are responsible for resetting board/score state separately.
 */
export const resetBoardUI = () => {
  dom.cells.forEach((cell, index) => {
    cell.innerHTML = "";
    cell.disabled = false;
    cell.setAttribute("aria-label", `Cell ${index + 1}, empty`);
  });

  const currentPlayer = getCurrentPlayer();
  setHoverIcon(currentPlayer);
};

/**
 * Attaches the click listener to every board cell. Must only be called
 * once during the page's lifetime — calling it again would attach
 * duplicate listeners and cause handleCellClick to run multiple times
 * per click.
 */
export const initBoard = () => {
  dom.cells.forEach((cell) => {
    cell.addEventListener("click", handleCellClick);
  });
};
