import {save, codeState} from "../store.js";
import {CODE, LANGS, SEED} from "../data.js";
import {$, esc, inline, tag, chips, showVal} from "../format.js";
import {runJS} from "../runners/js-runner.js";
import {runSQL} from "../runners/sql-runner.js";

const KV = {lang: "js", open: null};
let RUN = {id: null};
const newRun = id => ({id, busy: false, out: "", hint: false, sol: false});

const LANG_NOTE = {
  js: "Kodun sayfada çalıştırılıp testlerle kontrol edilir.",
  sql: "Sorgun örnek bir veritabanında (SQLite) çalıştırılıp doğru sonuçla karşılaştırılır.",
  java: "Java tarayıcıda çalışmadığı için kodunu örnek çözümle kendin karşılaştırırsın."
};

const STEPS = [
  ["Problemi kendi cümlenle yaz", "Girdi ne, çıktı ne, ne isteniyor?"],
  ["Örnekler ve uç durumlar", "Örnek girdi ve çıktılar; boş dizi, tek eleman, tekrar eden değerler…"],
  ["Yaklaşım: önce brute force, sonra daha iyisi", "İlk akla gelen çözüm ne, nasıl iyileştirilir?"],
  ["Zaman ve alan karmaşıklığı", "Örn. zaman O(n), alan O(n)"]
];
const RATINGS = [["Çözemedim", "s0"], ["Zorlandım", "s1"], ["Çözdüm", "s2"]];
const doneSteps = c => c.steps.filter(x => x.trim()).length;

function stepsHtml(p, c) {
  if (!p.steps) return "";
  const active = c.steps.findIndex(x => !x.trim());
  const item = ([t, ph], i) => {
    const done = !!c.steps[i].trim(), cur = i === active;
    return `<li class="kstep${done ? " done" : ""}${cur ? " cur" : ""}"><span class="kno" aria-hidden="true">${done ? "✓" : i + 1}</span>` +
      `<div><label for="kstep${i}">${t}</label><textarea id="kstep${i}" data-kstep="${i}" rows="2" placeholder="${esc(ph)}">${esc(c.steps[i])}</textarea></div></li>`;
  };
  return `<section class="ksteps" aria-label="Kodlamadan önce"><div class="ksh"><h3>Kodlamadan önce</h3><span>${doneSteps(c)} / 4 adım</span></div>
    <p class="hint">Mülakatta da önce düşünce yolunu anlatırsın. Adımları doldurmak zorunlu değil ama kodu yazmadan önce yapmak çözmeyi kolaylaştırır.</p>
    <ol>${STEPS.map(item).join("")}</ol></section>`;
}

function rateHtml(c) {
  return `<div class="krate" role="group" aria-label="Bu problemi nasıl çözdün?">${RATINGS.map(([t, cls], i) =>
    `<button class="kr${c.rating === i ? " on" : ""}" data-krate="${i}" aria-pressed="${c.rating === i}">${t}</button>`).join("")}</div>`;
}

const openProblem = () => KV.open && CODE.find(c => c.id === KV.open);

function markSolved(p) {
  const c = codeState(p.id);
  if (!c.solved) { c.solved = true; save(); }
}

function rate(p, r) {
  const c = codeState(p.id);
  c.rating = r;
  c.solved = r === 2;
  save();
}

function resultTable(res, max = 30) {
  if (!res || !res.columns.length) return `<p class="hint">Sorgu sonuç döndürmedi.</p>`;
  const rows = res.values.slice(0, max);
  const cell = v => `<td>${v === null ? "<i>NULL</i>" : esc(v)}</td>`;
  return `<div class="scroll"><table class="grid rt"><thead><tr>${res.columns.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>` +
    `<tbody>${rows.map(r => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table></div>` +
    (res.values.length > rows.length ? `<p class="hint">İlk ${rows.length} satır gösteriliyor (toplam ${res.values.length}).</p>` : "");
}

const seedTables = () => Object.entries(SEED.tables)
  .map(([t, d]) => `<span class="lbl"><code>${t}</code></span>${resultTable({columns: d.cols, values: d.rows}, 20)}`)
  .join("");

function jsResultHtml(p, r) {
  if (r.err) return `<div class="runbox bad"><b>Hata</b><p class="pre">${esc(r.err)}</p></div>`;
  const pass = r.out.filter(x => x.ok).length, all = pass === r.out.length;
  if (all) markSolved(p);
  const row = (x, i) => `<li class="${x.ok ? "ok" : "no"}"><span>${x.ok ? "Geçti" : "Kaldı"}</span>` +
    `<code>${esc(p.fn)}(${esc(showVal(p.tests[i][0]).slice(1, -1))})</code>` +
    (x.ok ? "" : `<div>Beklenen: <code>${esc(showVal(p.tests[i][1]))}</code> · Senin sonucun: <code>${esc(x.got)}</code></div>`) + `</li>`;
  return `<div class="runbox ${all ? "good" : "bad"}"><b>${all ? "Tüm testler geçti" : `${pass} / ${r.out.length} test geçti`}</b>` +
    `<ul class="tests">${r.out.map(row).join("")}</ul></div>`;
}

function sqlResultHtml(p, r) {
  if (r.err) return `<div class="runbox bad"><b>Hata</b><p class="pre">${esc(r.err)}</p></div>`;
  if (r.ok) markSolved(p);
  return `<div class="runbox ${r.ok ? "good" : "bad"}"><b>${r.ok ? "Doğru sonuç" : "Henüz değil"}</b>` +
    (r.why ? `<p>${esc(r.why)}</p>` : "") + `<span class="lbl">Senin sorgunun sonucu</span>${resultTable(r.got)}</div>`;
}

async function runCode() {
  const p = openProblem();
  if (!p || RUN.busy) return;
  const c = codeState(p.id), code = c.draft ?? p.starter;
  RUN.busy = true;
  RUN.out = `<p class="hint">Çalışıyor…</p>`;
  renderKod();
  c.tries++;
  RUN.out = p.lang === "js" ? jsResultHtml(p, await runJS(p, code)) : sqlResultHtml(p, await runSQL(p, code));
  RUN.busy = false;
  save();
  if (RUN.id === p.id) renderKod();
}

function listHtml() {
  const list = CODE.filter(c => c.lang === KV.lang).sort((a, b) => b.f - a.f);
  const solved = list.filter(c => codeState(c.id).solved).length;
  const row = c => {
    const st = codeState(c.id), ok = st.solved, r = st.rating;
    const dot = r === null ? "" : RATINGS[r][1];
    return `<button class="prow" data-kopen="${c.id}"><span class="dot ${dot}"></span>${tag(c.f)}<span>${esc(c.title)}</span>${c.pattern ? `<span class="tag pat">${esc(c.pattern)}</span>` : ""}${ok ? `<span class="tag got">Çözüldü</span>` : ""}</button>`;
  };
  return `<div class="row">${chips("kl", Object.entries(LANGS), KV.lang)}</div>
    <p class="sub">${solved} / ${list.length} problem çözüldü. ${LANG_NOTE[KV.lang]}</p>
    ${list.map(row).join("")}`;
}

function problemHtml(p) {
  const c = codeState(p.id), code = c.draft ?? p.starter;
  const canRun = p.lang !== "java";
  return `<button class="link" id="kBack">← Tüm problemler</button>
    <article class="card kgrid"><div class="kmain"><div class="meta">${tag(p.f)}<span class="tag topic">${LANGS[p.lang]}</span>${p.pattern ? `<span class="tag pat">${esc(p.pattern)}</span>` : ""}${c.solved ? `<span class="tag got">Çözüldü</span>` : ""}</div>
    <h2 class="q">${esc(p.title)}</h2><p>${inline(p.desc)}</p>
    ${p.lang === "sql" ? `<details class="tables"><summary>Tablolar ve örnek veri</summary><div class="ans">${seedTables()}</div></details>` : ""}
    ${stepsHtml(p, c)}
    <label class="lbl" for="codeArea">${p.lang === "sql" ? "Sorgun" : "Kodun"}</label>
    <textarea id="codeArea" class="code" rows="12" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(code)}</textarea>
    <div class="tools">
      ${canRun ? `<button class="big show" id="kRun" ${RUN.busy ? "disabled" : ""}>${RUN.busy ? "Çalışıyor…" : "Çalıştır"}</button>` : ""}
      <button class="mic" id="kHint">${RUN.hint ? "İpucunu gizle" : "İpucu"}</button>
      <button class="mic" id="kSol">${RUN.sol ? "Çözümü gizle" : "Çözümü göster"}</button>
      <button class="link" id="kReset">Başa al</button>
    </div>
    ${RUN.hint ? `<div class="eval"><h3>İpucu</h3><p>${inline(p.hint)}</p></div>` : ""}
    </div><div class="kside">
    <div id="kOut" aria-live="polite">${RUN.out || `<p class="hint kempty">${canRun ? "Çalıştır'a bastığında sonuçlar burada görünecek." : "Kodunu yazdıktan sonra örnek çözümle karşılaştır."}</p>`}</div>
    ${RUN.sol ? `<div class="ans"><h3 class="lbl">Örnek çözüm</h3><pre><code>${esc(p.sol)}</code></pre></div>` : ""}
    <span class="lbl">Bu problemi nasıl çözdün?</span>${rateHtml(c)}
    </div></article>`;
}

function refreshSteps(c) {
  const box = document.querySelector(".ksteps");
  if (!box) return;
  box.querySelector(".ksh span").textContent = `${doneSteps(c)} / 4 adım`;
  const active = c.steps.findIndex(x => !x.trim());
  box.querySelectorAll(".kstep").forEach((li, i) => {
    const done = !!c.steps[i].trim();
    li.classList.toggle("done", done);
    li.classList.toggle("cur", i === active);
    li.querySelector(".kno").textContent = done ? "✓" : i + 1;
  });
}

export function renderKod() {
  const el = $("#kod");
  const p = openProblem();
  if (!p) { el.innerHTML = listHtml(); return; }
  if (RUN.id !== p.id) RUN = newRun(p.id);
  el.innerHTML = problemHtml(p);
}

export function initKod() {
  $("#kod").addEventListener("click", e => {
    const l = e.target.closest("[data-kl]"), o = e.target.closest("[data-kopen]");
    if (l) { KV.lang = l.dataset.kl; renderKod(); return; }
    if (o) { KV.open = o.dataset.kopen; renderKod(); window.scrollTo(0, 0); return; }
    const id = e.target.closest("button")?.id;
    const p = openProblem();
    if (id === "kBack") { KV.open = null; renderKod(); }
    else if (id === "kRun") runCode();
    else if (id === "kHint") { RUN.hint = !RUN.hint; renderKod(); }
    else if (id === "kSol") { RUN.sol = !RUN.sol; renderKod(); }
    const rb = e.target.closest("[data-krate]");
    if (rb && p) { rate(p, +rb.dataset.krate); renderKod(); }
    else if (id === "kReset" && p) { codeState(p.id).draft = null; save(); RUN.out = ""; renderKod(); }
  });

  $("#kod").addEventListener("input", e => {
    if (e.target.id === "codeArea" && KV.open) { codeState(KV.open).draft = e.target.value; save(); }
    const st = e.target.dataset.kstep;
    if (st !== undefined && KV.open) {
      const c = codeState(KV.open), was = doneSteps(c);
      c.steps[+st] = e.target.value; save();
      if (doneSteps(c) !== was) refreshSteps(c);
    }
  });

  $("#kod").addEventListener("keydown", e => {
    if (e.target.id !== "codeArea" || e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const t = e.target, start = t.selectionStart, end = t.selectionEnd;
    t.value = t.value.slice(0, start) + "  " + t.value.slice(end);
    t.selectionStart = t.selectionEnd = start + 2;
    codeState(KV.open).draft = t.value;
    save();
  });
}
