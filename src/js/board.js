/**
 * @fileoverview
 * Handles user interaction with the tic-tac-toe board:
 * validating moves, updating state and the DOM, checking results,
 * and executing CPU moves.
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
import { renderScoreTotals } from "./scoreBoard";
import { findBestMove } from "./minimax";
import { saveGame } from "./persistence";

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
 * Creates an <img> element for a filled mark icon.
 * @param {"X"|"O"} mark - The mark whose icon to create.
 * @returns {HTMLImageElement} The newly created mark image.
 */
const createFilledMark = (mark) => {
  const img = document.createElement("img");
  img.src = FILLED_ICON_SRC[mark];
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.className = "w-7.5 h-7.5 md:w-15.5 md:h-15.5";

  return img;
};

/**
 * Renders a filled mark inside a cell and disables it so it can no
 * longer be played.
 * @param {number} index - Board cell index (0-8).
 * @param {"X"|"O"} mark - The mark to render.
 */
const renderMark = (index, mark) => {
  const cell = dom.cells[index];
  const img = createFilledMark(mark);

  cell.appendChild(img);
  cell.setAttribute("aria-disabled", "true");
  cell.setAttribute("aria-label", `Cell ${index + 1}, marked ${mark}`);
};

/**
 * Creates a filled mark icon recolored dark (slate-800), used to keep
 * the mark legible against the light winning-cell background.
 * @param {"X"|"O"} mark - The mark whose icon to create.
 * @returns {HTMLImageElement}
 */
const renderDarkWinnerMark = (mark) => {
  const img = createFilledMark(mark);
  img.style.filter = "var(--filter-color-slate-800)";

  return img;
};

/**
 * Toggles which mark icon (X or O) is visible in the next-player indicator.
 * @param {"X"|"O"} mark - The mark whose icon should be shown.
 */
const updateNextPlayerMarkIndicator = (mark) => {
  if (mark === "X") {
    dom.nextPlayerIconO.classList.add("hidden");
    dom.nextPlayerIconX.classList.remove("hidden");
  } else if (mark === "O") {
    dom.nextPlayerIconX.classList.add("hidden");
    dom.nextPlayerIconO.classList.remove("hidden");
  }
};

/**
 * Updates the board's --hover-icon custom property and the next-player
 * indicator's aria-label to reflect whose turn it currently is.
 * @param {"X"|"O"} mark - The mark whose turn is being shown.
 */
const updateTurnIndicator = (mark) => {
  updateNextPlayerMarkIndicator(mark);
  dom.board.style.setProperty("--hover-icon", `url(${OUTLINE_ICON_SRC[mark]})`);
  dom.turnStatus.textContent = `${mark}'s turn`;
};

/**
 * Highlights the winning cells: applies the winner's color class and
 * replaces each cell's mark with a dark-colored version for legibility.
 * @param {Array<number>} winnersLine - The 3 board indices that form the winning line.
 * @param {"X"|"O"} mark - The winning mark.
 */
const highlightWinningCells = (winnersLine, mark) => {
  winnersLine.forEach((index) => {
    const cell = dom.cells[index];
    cell.innerHTML = "";

    if (mark === "X") {
      cell.classList.add("cell-winning-x");
      const img = renderDarkWinnerMark("X");
      cell.appendChild(img);
    }
    if (mark === "O") {
      cell.classList.add("cell-winning-o");
      const img = renderDarkWinnerMark("O");
      cell.appendChild(img);
    }
  });
};

/**
 * Plays a mark on a board cell: validates the move, updates state and
 * the DOM, then checks whether the round has ended. Works for both
 * human clicks (via handleCellClick) and CPU moves (called directly
 * with a computed index).
 * @param {number} index - Board cell index (0-8).
 * @param {"X"|"O"} mark - The mark to play.
 * @returns {{winner: "X"|"O"|null, line: Array<number>|null}|undefined} The round result if the round ended (win or tie), otherwise undefined.
 */
const playCell = (index, mark) => {
  const board = getBoard();
  const gameActive = getGameActive();

  const isCellTaken = board[index] !== null;

  if (!gameActive) return;
  if (isCellTaken) return;

  setCellValue(index, mark);
  renderMark(index, mark);

  const updatedBoard = getBoard();

  const result = checkWinner(updatedBoard);

  if (result.winner) {
    incrementScore(result.winner);
    renderScoreTotals();
    highlightWinningCells(result.line, result.winner);
    deactivateGame();
    saveGame();
    return result;
  } else if (isBoardFull(updatedBoard)) {
    incrementScore("ties");
    renderScoreTotals();
    deactivateGame();
    saveGame();
    return result;
  } else {
    switchTurn();
    const nextPlayer = getCurrentPlayer();
    updateTurnIndicator(nextPlayer);
    saveGame();
  }
};

/**
 * Handles a click on a board cell: extracts the cell index from the
 * event and plays it as the current player's move.
 * @param {MouseEvent} e - The click event, fired on a `.cell` button.
 * @returns {{winner: "X"|"O"|null, line: Array<number>|null}|undefined} The round result if the round ended, otherwise undefined.
 */
export const handleCellClick = (e) => {
  const index = Number(e.currentTarget.dataset.cellIndex);
  const currentPlayer = getCurrentPlayer();

  const result = playCell(index, currentPlayer);
  return result;
};

/**
 * Executes the CPU's current turn.
 * Gets the current board and CPU mark, calculates the best move
 * using minimax, and plays that move on the board.
 * @returns {{
 *   winner: "X"|"O"|null,
 *   line: Array<number>|null
 * }|undefined} The round result if the CPU's move ends the round,
 * otherwise undefined.
 */
export const playCpuTurn = () => {
  const board = getBoard();
  const currentPlayer = getCurrentPlayer();

  const index = findBestMove(board, currentPlayer);
  const result = playCell(index, currentPlayer);

  return result;
};

/**
 * Enables or disables interaction with all board cells.
 * When disabling the board, already occupied cells remain disabled.
 * When enabling the board, occupied cells also remain disabled so
 * only empty cells can be played.
 * @param {boolean} disabled - Whether board interaction should be disabled.
 */
export const setBoardDisabled = (disabled) => {
  dom.cells.forEach((cell) => {
    const shouldDisable = disabled || cell.childElementCount > 0;
    cell.setAttribute("aria-disabled", String(shouldDisable));
  });
};

/**
 * Resets the visual state of every board cell.
 * Clears rendered marks, removes winning-cell styles, re-enables
 * empty cells, restores their aria-labels, and updates the turn
 * indicator.
 * This function does not modify game state.
 */
export const resetBoardUI = () => {
  dom.cells.forEach((cell, index) => {
    cell.classList.remove("cell-winning-x", "cell-winning-o");
    cell.innerHTML = "";
    cell.setAttribute("aria-disabled", "false");
    cell.setAttribute("aria-label", `Cell ${index + 1}, empty`);
  });

  const currentPlayer = getCurrentPlayer();
  updateTurnIndicator(currentPlayer);
};

/**
 * Renders the current board state stored in state.js.
 * Used after restoring a saved game.
 */
export const renderBoardFromState = () => {
  const board = getBoard();

  resetBoardUI();

  board.forEach((mark, index) => {
    if (mark) {
      renderMark(index, mark);
    }
  });
};

/**
 * Re-derives and renders the completed-round UI (winning-cell
 * highlighting) from the current board state. Used after restoring
 * a saved game whose round had already ended, since that outcome
 * is not itself persisted — only the board and gameActive flag are.
 * @returns {{winner: "X"|"O"|null, line: Array<number>|null}} The
 * result derived from the current board, as returned by checkWinner.
 */
export const renderCompletedRoundUI = () => {
  const board = getBoard();
  const result = checkWinner(board);

  if (result.winner) {
    highlightWinningCells(result.line, result.winner);
  }

  return result;
};
