import {Q, S, resetProgress} from "../store.js";
import {TOPICS} from "../data.js";
import {status} from "../srs.js";
import {$, fmt, firstLine, tag, gotTag, askRow} from "../format.js";
import {tierStats, meterRow, legend} from "./meters.js";
import {resetCard} from "./calis.js";
import {renderAll} from "../router.js";

let confirmReset = false;

const qItem = (q, extra = "") =>
  `<details><summary>${tag(q.f)}<span>${firstLine(q.q)} <span class="num">· ${TOPICS[q.t]}</span> ${extra}</span></summary>` +
  `<div class="ans">${fmt(q.a)}${extra ? askRow(q.id) : ""}</div></details>`;

function summaryHtml() {
  const must = Q.filter(q => q.f === 3);
  const mustOk = must.filter(q => status(S, q.id) === 2).length;
  const pct = must.length ? Math.round(mustOk / must.length * 100) : 0;
  return `<div class="sec"><div class="big-stat">%${pct}</div>
    <p class="sub" style="margin-top:6px">"Mutlaka çıkar" sorularının ${mustOk} / ${must.length} tanesini öğrendin. Önce bu sayıyı yükselt.</p>
    ${tierStats(Q).map(meterRow).join("")}${legend}</div>`;
}

function tableHtml() {
  const rows = Object.entries(TOPICS).map(([t, name]) =>
    `<tr><td>${name}</td>${tierStats(Q.filter(q => q.t === t)).map(s => `<td>${s.ok} / ${s.total}</td>`).join("")}</tr>`
  ).join("");
  return `<div class="sec"><h2>Konu × sıklık (öğrenilen / toplam)</h2>
    <div class="scroll"><table class="grid"><thead><tr><th>Konu</th><th>Mutlaka</th><th>Sık</th><th>Ara sıra</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

function weakHtml() {
  const weak = Q.filter(q => status(S, q.id) === 0).sort((a, b) => b.f - a.f);
  return `<div class="sec"><h2>Zayıf noktaların (${weak.length})</h2>
    ${weak.length ? weak.map(q => qItem(q)).join("") : `<p class="empty">Son cevabında "Bilmedim" dediğin soru yok.</p>`}</div>`;
}

function askedHtml() {
  const asked = Q.filter(q => S.asked[q.id]).sort((a, b) => S.asked[b.id] - S.asked[a.id] || b.f - a.f);
  const empty = `<p class="empty">Henüz işaretlediğin soru yok. Bir mülakattan sonra sorulan soruları kartta veya listede "Bu soru bana mülakatta soruldu" ile işaretle; burada en çok sorulandan aza doğru birikir.</p>`;
  return `<div class="sec"><h2>Mülakatta bana sorulanlar (${asked.length})</h2>
    ${asked.length ? asked.map(q => qItem(q, gotTag(q.id))).join("") : empty}</div>`;
}

function resetHtml() {
  return `<div class="sec">${confirmReset
    ? `<p>Çalışma ilerlemen silinecek (mülakat işaretlerin, kendi soruların ve prova geçmişin kalır). Emin misin?</p><div class="row"><button class="reset danger" id="doReset">Evet, sıfırla</button><button class="reset" id="noReset">Vazgeç</button></div>`
    : `<button class="reset" id="askReset">İlerlemeyi sıfırla</button>`}</div>`;
}

export function renderProg() {
  $("#prog").innerHTML = `<div class="pgrid">${summaryHtml()}${tableHtml()}</div>` +
    `<div class="pgrid">${weakHtml()}${askedHtml()}</div>` + resetHtml();
}

export function initIlerleme() {
  $("#prog").addEventListener("click", e => {
    const id = e.target.closest("button")?.id;
    if (id === "askReset") { confirmReset = true; renderProg(); }
    else if (id === "noReset") { confirmReset = false; renderProg(); }
    else if (id === "doReset") {
      resetProgress();
      confirmReset = false;
      resetCard({session: true});
      renderAll();
    }
  });
}
