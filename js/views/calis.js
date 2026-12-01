import {Q, S, save} from "../store.js";
import {TOPICS, FREQ} from "../data.js";
import {pick, filterPool, applyRating} from "../srs.js";
import {$, esc, fmt, fmtQ, tag, gotTag, noteTag, askRow, chips, setVal, RATE_LABELS} from "../format.js";
import {micBtn, stopMic, onSpeech, appendText, isSupported} from "../speech.js";
import {renderMeters} from "./meters.js";
import {renderAll, view} from "../router.js";

let cur = null;
let shown = false;
let session = 0;
let draft = {id: null, text: ""};

const draftFor = q => {
  if (draft.id !== q.id) draft = {id: q.id, text: ""};
  return draft;
};

export function resetCard({session: clearSession = false} = {}) {
  cur = null;
  if (clearSession) session = 0;
}

export function refreshCurrent() {
  if (cur) cur = Q.find(q => q.id === cur.id) || null;
}

export function renderFilters() {
  $("#fTopic").innerHTML = chips("t", [["all", "Tümü"], ...Object.entries(TOPICS)], S.F.t);
  $("#fFreq").innerHTML = chips("f", [[0, "Hepsi"], [3, FREQ[3]], [2, FREQ[2]], [1, FREQ[1]], [-1, "Bana sorulanlar"]], S.F.f);
  $("#fSrc").innerHTML = chips("s", [[0, "Tüm kaynaklar"], [1, "Ders notlarımdaki konular"], [2, "Kendi sorularım"]], S.F.s);
}

function setFilter(key, value) {
  S.F[key] = value;
  save();
  cur = null;
  renderAll();
}

export function renderCard() {
  const el = $("#card");
  if (!cur) cur = pick(filterPool(Q, S), S);
  if (!cur) {
    el.innerHTML = `<p class="empty">Bu filtrede soru yok. Başka bir konu, sıklık ya da kaynak seç.</p>`;
    return;
  }
  const c = S.c[cur.id];
  const seen = c ? `${c.k}. kez görüyorsun` : "Yeni soru";
  const tryBox = isSupported() ? `<div class="try">
      <label class="lbl" for="myAns">Cevabını sesle söyle ya da yaz, sonra örnek cevapla karşılaştır</label>
      <textarea id="myAns" rows="3" placeholder="Cevabın…">${esc(draftFor(cur).text)}</textarea>
      <div class="tools">${micBtn("card")}</div></div>` : "";
  const actions = shown
    ? [0, 1, 2].map(r => `<button class="big r${r}" data-r="${r}">${RATE_LABELS[r]}</button>`).join("")
    : `<button class="big show" id="showBtn">Cevabı göster</button>`;
  const hint = shown ? "Kendine dürüst ol: bilmediğin sorular daha sık geri gelir." : "Önce cevabı kafanda ya da sesli söyle, sonra aç.";

  el.innerHTML = `<div class="meta">${tag(cur.f)}${gotTag(cur.id)}${noteTag(cur)}<span class="tag topic">${TOPICS[cur.t]}</span><span>${seen}</span></div>
    <h2 class="q">${fmtQ(cur.q)}</h2>
    ${tryBox}
    <div class="ans" id="ans" ${shown ? "" : "hidden"}><h3 class="lbl">Örnek cevap</h3>${fmt(cur.a)}</div>
    <div class="actions">${actions}</div>
    <p class="hint">${hint} ${session ? `· Bu oturumda ${session} kart` : ""}</p>${askRow(cur.id)}`;
}

function showAnswer() {
  shown = true;
  renderCard();
}

function rate(r) {
  if (!cur) return;
  applyRating(S, cur, r);
  session++;
  save();
  stopMic();
  cur = pick(filterPool(Q, S), S, cur.id);
  shown = false;
  renderCard();
  renderMeters();
}

export function initCalis() {
  $("#fTopic").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) setFilter("t", b.dataset.t); });
  $("#fFreq").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) setFilter("f", +b.dataset.f); });
  $("#fSrc").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) setFilter("s", +b.dataset.s); });

  $("#card").addEventListener("click", e => {
    if (e.target.closest("#showBtn")) { showAnswer(); return; }
    const b = e.target.closest("[data-r]");
    if (b) rate(+b.dataset.r);
  });
  $("#card").addEventListener("input", e => {
    if (e.target.id === "myAns" && cur) draftFor(cur).text = e.target.value;
  });

  document.addEventListener("keydown", e => {
    if (view !== "calis" || e.target.matches("input,textarea,select") || e.metaKey || e.ctrlKey) return;
    if (!shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); showAnswer(); }
    else if (shown && ["1", "2", "3"].includes(e.key)) rate(+e.key - 1);
  });

  onSpeech("card", text => {
    if (!cur) return;
    const d = draftFor(cur);
    d.text = appendText(d.text, text);
    setVal("myAns", d.text);
  });
}
