import {FREQ} from "./data.js";
import {S} from "./store.js";

export const $ = sel => document.querySelector(sel);

export const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]));

export const inline = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");

const trimNl = s => s.replace(/^\n|\n$/g, "");

export const fmt = s => s.split("```")
  .map((part, i) => i % 2 ? "<pre><code>" + esc(trimNl(part)) + "</code></pre>" : inline(trimNl(part)))
  .join("");

export const fmtQ = s => {
  const [head, ...rest] = s.split("\n");
  return inline(head) + (rest.length ? "<pre><code>" + esc(rest.join("\n")) + "</code></pre>" : "");
};

export const firstLine = s => inline(s.split("\n")[0]);

export const tag = f => `<span class="tag stars" role="img" aria-label="Sıklık: ${FREQ[f]}" title="${FREQ[f]}"><b>${"★".repeat(f)}</b>${"★".repeat(3 - f)}</span>`;

export const noteTag = q =>
  q.mine ? `<span class="tag mine">Kendi sorum</span>`
  : q.not ? `<span class="tag src">Ders notumda var</span>`
  : "";

export const gotTag = id => S.asked[id] ? `<span class="tag got">Bana soruldu ×${S.asked[id]}</span>` : "";

export const askRow = id => `<div class="askrow"><button class="askbtn" data-ask="${esc(id)}">Bu soru bana mülakatta soruldu</button>${
  S.asked[id] ? `<span>${S.asked[id]} kez işaretledin</span><button class="mini" data-unask="${esc(id)}" aria-label="Bir azalt">−1</button>` : ""}</div>`;

export const chips = (attr, list, current) => list
  .map(([k, v]) => `<button class="chip" data-${attr}="${k}" aria-pressed="${current === k}">${v}</button>`)
  .join("");

export const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };

export const mmss = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
};

export const showVal = v => { try { return v === undefined ? "undefined" : JSON.stringify(v); } catch (e) { return String(v); } };

export const RATE_LABELS = ["Bilmedim", "Zorlandım", "Bildim"];
