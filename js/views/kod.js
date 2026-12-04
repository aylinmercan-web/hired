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

const openProblem = () => KV.open && CODE.find(c => c.id === KV.open);

function markSolved(p) {
  const c = codeState(p.id);
  if (!c.solved) { c.solved = true; save(); }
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
    const ok = codeState(c.id).solved;
    return `<button class="prow" data-kopen="${c.id}"><span class="dot ${ok ? "s2" : ""}"></span>${tag(c.f)}<span>${esc(c.title)}</span>${ok ? `<span class="tag got">Çözüldü</span>` : ""}</button>`;
  };
  return `<div class="row">${chips("kl", Object.entries(LANGS), KV.lang)}</div>
    <p class="sub">${solved} / ${list.length} problem çözüldü. ${LANG_NOTE[KV.lang]}</p>
    ${list.map(row).join("")}`;
}

function problemHtml(p) {
  const c = codeState(p.id), code = c.draft ?? p.starter;
  const canRun = p.lang !== "java";
  return `<button class="link" id="kBack">← Tüm problemler</button>
    <article class="card kgrid"><div class="kmain"><div class="meta">${tag(p.f)}<span class="tag topic">${LANGS[p.lang]}</span>${c.solved ? `<span class="tag got">Çözüldü</span>` : ""}</div>
    <h2 class="q">${esc(p.title)}</h2><p>${inline(p.desc)}</p>
    ${p.lang === "sql" ? `<details class="tables"><summary>Tablolar ve örnek veri</summary><div class="ans">${seedTables()}</div></details>` : ""}
    <label class="lbl" for="codeArea">${p.lang === "sql" ? "Sorgun" : "Kodun"}</label>
    <textarea id="codeArea" class="code" rows="12" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(code)}</textarea>
    <div class="tools">
      ${canRun ? `<button class="big show" id="kRun" ${RUN.busy ? "disabled" : ""}>${RUN.busy ? "Çalışıyor…" : "Çalıştır"}</button>` : ""}
      ${!canRun && !c.solved ? `<button class="mic" id="kMark">Çözdüm olarak işaretle</button>` : ""}
      <button class="mic" id="kHint">${RUN.hint ? "İpucunu gizle" : "İpucu"}</button>
      <button class="mic" id="kSol">${RUN.sol ? "Çözümü gizle" : "Çözümü göster"}</button>
      <button class="link" id="kReset">Başa al</button>
    </div>
    ${RUN.hint ? `<div class="eval"><h3>İpucu</h3><p>${inline(p.hint)}</p></div>` : ""}
    </div><div class="kside">
    <div id="kOut" aria-live="polite">${RUN.out || `<p class="hint kempty">${canRun ? "Çalıştır'a bastığında sonuçlar burada görünecek." : "Kodunu yazdıktan sonra örnek çözümle karşılaştır."}</p>`}</div>
    ${RUN.sol ? `<div class="ans"><h3 class="lbl">Örnek çözüm</h3><pre><code>${esc(p.sol)}</code></pre></div>` : ""}
    </div></article>`;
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
    else if (id === "kMark" && p) { markSolved(p); renderKod(); }
    else if (id === "kReset" && p) { codeState(p.id).draft = null; save(); RUN.out = ""; renderKod(); }
  });

  $("#kod").addEventListener("input", e => {
    if (e.target.id === "codeArea" && KV.open) { codeState(KV.open).draft = e.target.value; save(); }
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
