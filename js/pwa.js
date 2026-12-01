import {$} from "./format.js";

let installEvent = null;

export function initPwa() {
  const btn = $("#install");

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installEvent = e;
    btn.hidden = false;
  });

  btn.addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice.catch(() => {});
    installEvent = null;
    btn.hidden = true;
  });

  window.addEventListener("appinstalled", () => { btn.hidden = true; });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
