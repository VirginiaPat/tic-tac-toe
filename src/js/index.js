import { dom } from "./dom";
import {
  startNewGame,
  handleQuit,
  confirmRestart,
  startNextRound,
  showRoundResult,
} from "./gameFlow";
import { showRestartGameDialog, hideRestartGameDialog } from "./dialogs";
import { handleCellClick } from "./board";

dom.newGameVsCpuBtn.addEventListener("click", () => {
  startNewGame("cpu");
});
dom.newGameVsPlayerBtn.addEventListener("click", () => {
  startNewGame("player");
});

dom.cells.forEach((cell) => {
  cell.addEventListener("click", (e) => {
    const result = handleCellClick(e);
    if (result) showRoundResult(result);
  });
});

dom.restartBtn.addEventListener("click", showRestartGameDialog);

dom.cancelRestartBtn.addEventListener("click", hideRestartGameDialog);

dom.confirmRestartBtn.addEventListener("click", confirmRestart);

dom.quitBtn.addEventListener("click", handleQuit);

dom.nextRoundBtn.addEventListener("click", startNextRound);
