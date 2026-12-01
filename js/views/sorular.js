import {Q, S, addQuestion, deleteQuestion} from "../store.js";
import {TOPICS} from "../data.js";
import {filterPool, status} from "../srs.js";
import {$, esc, fmt, firstLine, tag, gotTag, noteTag, askRow} from "../format.js";
import {renderAll} from "../router.js";

const STATUS_LABELS = ["Zayıf", "Çalışılıyor", "Öğrenildi"];
let delPending = null;

function deleteRow(q) {
  if (!q.mine) return "";
  if (q.id === delPending) {
    return `<div class="row" style="margin-top:12px"><span>Bu soru silinsin mi?</span>` +
      `<button class="reset danger" data-delok="${esc(q.id)}">Evet, sil</button><button class="reset" data-delno="1">Vazgeç</button></div>`;
  }
  return `<div class="row" style="margin-top:12px"><button class="reset" data-del="${esc(q.id)}">Bu soruyu sil</button></div>`;
}

function itemHtml(q) {
  const st = status(S, q.id);
  const code = q.q.includes("\n") ? "<pre><code>" + esc(q.q.split("\n").slice(1).join("\n")) + "</code></pre>" : "";
  return `<details${q.id === delPending ? " open" : ""}><summary>` +
    `<span class="dot s${st}" title="${STATUS_LABELS[st] || "Görülmedi"}"></span>${tag(q.f)}` +
    `<span>${firstLine(q.q)} <span class="num">· ${TOPICS[q.t]}</span> ${gotTag(q.id)} ${noteTag(q)}</span></summary>` +
    `<div class="ans">${code}${fmt(q.a)}${askRow(q.id)}${deleteRow(q)}</div></details>`;
}

export function renderList() {
  const term = $("#search").value.trim().toLocaleLowerCase("tr");
  const list = filterPool(Q, S)
    .filter(q => !term || (q.q + " " + q.a).toLocaleLowerCase("tr").includes(term))
    .sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.f - a.f);
  $("#lcount").textContent = `${list.length} soru`;
  const empty = S.F.s === 2 && !S.custom.length
    ? "Henüz kendi sorun yok. Yukarıdaki butonla ekleyebilirsin."
    : "Aramana uyan soru yok.";
  $("#list").innerHTML = list.length ? list.map(itemHtml).join("") : `<p class="empty">${empty}</p>`;
}

function openAdd(open) {
  $("#addForm").hidden = !open;
  $("#addOpen").hidden = open;
  $("#nErr").textContent = "";
  if (open) {
    if (S.F.t !== "all") $("#nT").value = S.F.t;
    $("#nQ").focus();
  }
}

function submitAdd(e) {
  e.preventDefault();
  const q = $("#nQ").value.trim(), a = $("#nA").value.trim();
  if (!q || !a) { $("#nErr").textContent = "Soru ve cevap alanlarını doldur."; return; }
  addQuestion({t: $("#nT").value, f: +$("#nF").value, q, a, asked: $("#nAsked").checked});
  $("#nQ").value = ""; $("#nA").value = ""; $("#nAsked").checked = false;
  openAdd(false);
  renderAll();
  $("#addMsg").textContent = "Soru eklendi. \"Kendi sorularım\" filtresinde ve çalışma kartlarında çıkacak.";
}

export function initSorular() {
  $("#search").addEventListener("input", renderList);
  $("#list").addEventListener("click", e => {
    const d = e.target.closest("[data-del]"), ok = e.target.closest("[data-delok]"), no = e.target.closest("[data-delno]");
    if (d) { delPending = d.dataset.del; renderList(); }
    else if (no) { delPending = null; renderList(); }
    else if (ok) { deleteQuestion(ok.dataset.delok); delPending = null; renderAll(); }
  });
  $("#addOpen").addEventListener("click", () => openAdd(true));
  $("#addCancel").addEventListener("click", () => openAdd(false));
  $("#addForm").addEventListener("submit", submitAdd);
}
