import {Q} from "./store.js";
import {$} from "./format.js";
import {stopMic} from "./speech.js";
import {renderFilters, renderCard, refreshCurrent} from "./views/calis.js";
import {renderMeters} from "./views/meters.js";
import {renderSim} from "./views/prova.js";
import {renderKod} from "./views/kod.js";
import {renderList} from "./views/sorular.js";
import {renderProg} from "./views/ilerleme.js";

const VIEWS = {
  calis: renderCard,
  mulakat: renderSim,
  kod: renderKod,
  liste: renderList,
  ilerleme: renderProg
};
const FILTERED = ["calis", "liste"];

export let view = "calis";

export function setView(v) {
  if (!(v in VIEWS)) v = "calis";
  if (v !== view) stopMic();
  view = v;
  for (const k in VIEWS) {
    $("#v-" + k).hidden = k !== v;
    $("#t-" + k).setAttribute("aria-selected", k === v);
  }
  for (const id of ["#fTopic", "#fFreq", "#fSrc"]) $(id).hidden = !FILTERED.includes(v);
  VIEWS[v]();
}

export function renderCurrent() {
  VIEWS[view]();
  if (view === "calis") renderMeters();
}

export function renderAll() {
  refreshCurrent();
  renderFilters();
  renderCard();
  renderMeters();
  if (view === "liste") renderList();
  if (view === "ilerleme") renderProg();
  $("#sub").textContent = `Yazılım mülakatına hazırlık · JavaScript, React, Java ve SQL — ${Q.length} soru`;
}

export function initRouter() {
  $(".tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-v]");
    if (b) { location.hash = b.dataset.v; setView(b.dataset.v); }
  });
  window.addEventListener("hashchange", () => setView(location.hash.slice(1)));
}
