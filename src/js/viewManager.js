/**
 * @fileoverview - Controls which top-level section of the page is visible: the new-game menu or the active game board. Pure DOM show/hide, no game logic.
 */

import { dom } from "./dom.js";

/**
 * Hides the new -game menu and shows the game board
 * @returns {void}
 */

export const showBoard = () => {
  dom.newGameMenu.classList.add("hidden");
  dom.startGame.classList.remove("hidden");
};

/**
 * Hides the game board and shows the new-game menu
 * @returns {void}
 */
export const showMenu = () => {
  dom.startGame.classList.add("hidden");
  dom.newGameMenu.classList.remove("hidden");
};
