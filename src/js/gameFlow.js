import { dom } from "./dom";
import { setMode } from "./state";

dom.newGameVsCpuBtn.addEventListeners("click", () => {
  setMode("cpu");
  console.log(setMode());
});
dom.newGameVsPlayerBtn.addEventListeners("click", () => {
  setMode("player");
  console.log(setMode());
});
