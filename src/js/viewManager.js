/**
 * @fileoverview
 * Toggles which top-level view is visible: the new-game menu or the
 * active game board. Purely visual — knows nothing about game state,
 * mark selection, or mode; callers are responsible for setting those
 * up before switching views.
 */

import { dom } from "./dom";

/**
 * Shows the game board and hides the new-game menu.
 */
export const showBoard = () => {
  dom.newGameMenu.classList.remove("flex");
  dom.newGameMenu.classList.add("hidden");
  dom.startGame.classList.remove("hidden");
};

/**
 * Shows the new-game menu and hides the game board.
 */
export const showMenu = () => {
  dom.startGame.classList.add("hidden");
  dom.newGameMenu.classList.remove("hidden");
  dom.newGameMenu.classList.add("flex");
};
