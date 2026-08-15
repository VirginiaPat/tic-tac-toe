/**
 * @fileoverview
 * Handles user interaction with the tic-tac-toe board: validating moves, updating state and the DOM,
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
} from "./state";

/**
 * Source paths for the filled mark icons, shown once a cell is played.
 * @type {{X: string, O: string}}
 */
const FILLED_ICON_SRC = {
  X: new URL("../../assets/icon-x.svg", import.meta.url).href,
  O: new URL("../../assets/icon-o.svg", import.meta.url).href,
};

/**
 * Source paths for the outline mark icons, shown on hover over an empty cell.
 * @type {{X: string, O: string}}
 */
const OUTLINE_ICON_SRC = {
  X: new URL("../../assets/icon-x-outline.svg", import.meta.url).href,
  O: new URL("../../assets/icon-o-outline.svg", import.meta.url).href,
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
 * Updates the board's --hover-icon custom property and the next-player
 * indicator's aria-label to reflect whose turn it currently is.
 * @param {"X"|"O"} mark - The mark whose turn is being shown.
 */
export const updateTurnIndicator = (mark) => {
  dom.board.style.setProperty("--hover-icon", `url(${OUTLINE_ICON_SRC[mark]})`);
  dom.nextPlayerIndicator.setAttribute("aria-label", `Next player is ${mark}`);
};

/**
 * Handles a click on a board cell: validates the move, updates state
 * and the DOM, then checks whether the round has ended.
 * @param {MouseEvent} e - The click event, fired on a `.cell` button.
 */
export const handleCellClick = (e) => {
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
    return result;
  } else if (isBoardFull(updatedBoard)) {
    incrementScore("ties");
    deactivateGame();
    return result;
  } else {
    switchTurn();
    currentPlayer = getCurrentPlayer();
    updateTurnIndicator(currentPlayer);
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
  updateTurnIndicator(currentPlayer);
};
