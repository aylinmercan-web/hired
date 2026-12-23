import {Q, S, save, recordSim} from "../store.js";
import {TOPICS} from "../data.js";
import {applyRating, pickForInterview} from "../srs.js";
import {$, esc, fmt, fmtQ, firstLine, tag, chips, setVal, mmss, RATE_LABELS} from "../format.js";
import {micBtn, stopMic, onSpeech, appendText} from "../speech.js";
import {renderMeters} from "./meters.js";

const SECONDS_PER_QUESTION = 90;
const SCORE_FOR_RATING = [2, 6, 10];

const SIM = {phase: "setup", t: "all", n: 10, qs: [], i: 0, answers: [], end: 0, self: []};
let timer = 0;

function tick() {
  const left = SIM.end - Date.now();
  const el = document.getElementById("simTimer");
  if (el) {
    el.textContent = mmss(left);
    el.classList.toggle("low", left < 60000);
  }
  if (left <= 0) finish();
}

function start() {
  const list = Q.filter(q => SIM.t === "all" || q.t === SIM.t);
  SIM.qs = pickForInterview(list, S, SIM.n);
  if (!SIM.qs.length) return;
  SIM.n = SIM.qs.length;
  SIM.i = 0;
  SIM.answers = SIM.qs.map(() => "");
  SIM.self = SIM.qs.map(() => -1);
  SIM.end = Date.now() + SIM.n * SECONDS_PER_QUESTION * 1000;
  SIM.phase = "run";
  clearInterval(timer);
  timer = setInterval(tick, 1000);
  renderSim();
}

function finish() {
  if (SIM.phase !== "run") return;
  clearInterval(timer);
  stopMic();
  SIM.phase = "self";
  renderSim();
}

function saveResult() {
  SIM.qs.forEach((q, i) => applyRating(S, q, SIM.self[i]));
  const avg = SIM.self.reduce((sum, r) => sum + SCORE_FOR_RATING[r], 0) / SIM.n;
  recordSim({n: SIM.n, t: SIM.t, avg});
  save();
  renderMeters();
  SIM.phase = "done";
  renderSim();
}

function historyRow(s) {
  const date = new Date(s.at).toLocaleDateString("tr-TR", {day: "numeric", month: "short"});
  const color = s.avg >= 7 ? "var(--ok)" : s.avg >= 5 ? "var(--mid)" : "var(--weak)";
  return `<div class="m"><span>${date} · ${s.t === "all" ? "Karışık" : TOPICS[s.t]} · ${s.n} soru</span>` +
    `<div class="bar"><i style="width:${(s.avg * 10).toFixed(0)}%;background:${color}"></i></div>` +
    `<span class="num">${s.avg.toFixed(1).replace(".", ",")} / 10</span></div>`;
}

function setupHtml() {
  const avail = Q.filter(q => SIM.t === "all" || q.t === SIM.t).length;
  const minutes = String(Math.min(SIM.n, avail) * SECONDS_PER_QUESTION / 60).replace(".", ",");
  return `<div class="${S.sims.length ? "pgrid" : ""}"><div class="card"><h2 class="q">Mülakat provası</h2>
    <p>Sorular tek tek gelir, cevabını yazarsın ya da sesli söylersin. Örnek cevaplar prova bitene kadar görünmez. Sonunda örnek cevaplarla karşılaştırıp kendin değerlendirirsin. Sonuçlar çalışma ilerlemene de işlenir.</p>
    <span class="lbl">Konu</span><div class="row">${chips("simt", [["all", "Karışık"], ...Object.entries(TOPICS)], SIM.t)}</div>
    <span class="lbl">Soru sayısı</span><div class="row">${chips("simn", [[5, "5 soru"], [10, "10 soru"], [15, "15 soru"]], SIM.n)}</div>
    <p class="hint">Süre: ${minutes} dakika. Sorular ağırlıkla "Mutlaka çıkar", zayıf olduğun ve mülakatta sana sorulmuş konulardan seçilir.</p>
    <div class="actions"><button class="big show" id="simStart">Başla</button></div></div>
    ${S.sims.length ? `<div class="sec simhist"><h2>Son provaların</h2>${S.sims.slice(0, 8).map(historyRow).join("")}</div>` : ""}</div>`;
}

function runHtml() {
  const q = SIM.qs[SIM.i], last = SIM.i === SIM.n - 1;
  return `<div class="card"><div class="simbar"><span>Soru ${SIM.i + 1} / ${SIM.n}</span><span id="simTimer" class="timer">${mmss(SIM.end - Date.now())}</span></div>
    <div class="meta">${tag(q.f)}<span class="tag topic">${TOPICS[q.t]}</span></div>
    <h2 class="q">${fmtQ(q.q)}</h2>
    <label class="lbl" for="simAns">Cevabın</label>
    <textarea id="simAns" rows="5" placeholder="Mülakattaymış gibi cevapla…">${esc(SIM.answers[SIM.i])}</textarea>
    <div class="tools">${micBtn("sim")}</div>
    <div class="actions two"><button class="big r0" id="simSkip">Bilmiyorum, geç</button><button class="big show" id="simNext">${last ? "Bitir ve değerlendir" : "Sonraki soru"}</button></div>
    ${last ? "" : `<p class="hint"><button class="link" id="simEnd">Provayı şimdi bitir</button></p>`}</div>`;
}

function selfHtml() {
  const all = SIM.self.every(x => x >= 0);
  const item = (q, i) => `<details class="res" open><summary>${tag(q.f)}<span>${firstLine(q.q)}</span></summary><div class="ans">
      <h3 class="lbl">Senin cevabın</h3><p class="pre">${esc(SIM.answers[i].trim() || "(cevap vermedin)")}</p>
      <h3 class="lbl">Örnek cevap</h3>${fmt(q.a)}
      <div class="actions">${[0, 1, 2].map(r => `<button class="big r${r}${SIM.self[i] === r ? " sug" : ""}" data-self="${i}:${r}">${RATE_LABELS[r]}</button>`).join("")}</div></div></details>`;
  return `<div class="card"><h2 class="q">Kendini değerlendir</h2><p>Her soruda cevabını örnek cevapla karşılaştırıp işaretle.</p></div>
    ${SIM.qs.map(item).join("")}
    <div class="actions two"><button class="big show" id="selfDone" ${all ? "" : "disabled"}>${all ? "Sonucu kaydet" : "Tüm soruları işaretle"}</button><button class="big r0" id="simNew">Kaydetmeden çık</button></div>`;
}

function doneHtml() {
  const cnt = [0, 1, 2].map(r => SIM.self.filter(x => x === r).length);
  return `<div class="card"><span class="lbl">Prova sonucun</span><div class="score">${cnt[2]}<small> / ${SIM.n} bildin</small></div>
    <p>${cnt[1]} soruda zorlandın, ${cnt[0]} soruyu bilemedin. Sonuçlar çalışma ilerlemene işlendi.</p></div>
    <div class="actions"><button class="big show" id="simNew">Yeni prova</button></div>`;
}

export function renderSim() {
  const el = $("#sim");
  if (SIM.phase === "setup") el.innerHTML = setupHtml();
  else if (SIM.phase === "run") { el.innerHTML = runHtml(); tick(); }
  else if (SIM.phase === "self") el.innerHTML = selfHtml();
  else el.innerHTML = doneHtml();
}

function next(skip) {
  if (skip) SIM.answers[SIM.i] = "";
  stopMic();
  if (SIM.i < SIM.n - 1) { SIM.i++; renderSim(); }
  else finish();
}

export function initProva() {
  $("#sim").addEventListener("click", e => {
    const t = e.target.closest("[data-simt]"), n = e.target.closest("[data-simn]"), sf = e.target.closest("[data-self]");
    if (t) { SIM.t = t.dataset.simt; renderSim(); return; }
    if (n) { SIM.n = +n.dataset.simn; renderSim(); return; }
    if (sf) { const [i, r] = sf.dataset.self.split(":").map(Number); SIM.self[i] = r; renderSim(); return; }
    const id = e.target.closest("button")?.id;
    if (id === "simStart") start();
    else if (id === "simSkip") next(true);
    else if (id === "simNext") next(false);
    else if (id === "simEnd") finish();
    else if (id === "selfDone") saveResult();
    else if (id === "simNew") { SIM.phase = "setup"; renderSim(); }
  });
  $("#sim").addEventListener("input", e => {
    if (e.target.id === "simAns") SIM.answers[SIM.i] = e.target.value;
  });
  onSpeech("sim", text => {
    SIM.answers[SIM.i] = appendText(SIM.answers[SIM.i], text);
    setVal("simAns", SIM.answers[SIM.i]);
  });
}
