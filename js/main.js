import {loadData} from "./data.js";
import {load, canSave, markAsked} from "./store.js";
import {$} from "./format.js";
import {initSpeech, onSpeechUnavailable} from "./speech.js";
import {initPwa} from "./pwa.js";
import {initRouter, setView, renderAll, renderCurrent} from "./router.js";
import {initCalis} from "./views/calis.js";
import {initProva} from "./views/prova.js";
import {initKod} from "./views/kod.js";
import {initSorular} from "./views/sorular.js";
import {initIlerleme} from "./views/ilerleme.js";

function initAskButtons() {
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ask],[data-unask]");
    if (!b) return;
    markAsked(b.dataset.ask || b.dataset.unask, b.dataset.ask ? 1 : -1);
    renderCurrent();
  });
}

async function start() {
  initPwa();
  try {
    await loadData();
  } catch (e) {
    $("#card").innerHTML = `<p class="err">Sorular yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</p>`;
    return;
  }
  load();

  initRouter();
  initSpeech();
  onSpeechUnavailable(renderCurrent);
  initAskButtons();
  initCalis();
  initProva();
  initKod();
  initSorular();
  initIlerleme();

  renderAll();
  setView(location.hash.slice(1) || "calis");
  $("#sync").textContent = "İlerlemen bu tarayıcıda saklanıyor; başka bir cihazda ya da tarayıcıda görünmez." +
    (canSave ? "" : " Bu tarayıcıda yerel kayıt yapılamıyor.");
}

start();
