import {Q, S} from "../store.js";
import {TOPICS} from "../data.js";
import {status} from "../srs.js";
import {$, tag} from "../format.js";

export function tierStats(list) {
  return [3, 2, 1].map(f => {
    const qs = list.filter(x => x.f === f);
    const count = st => qs.filter(x => status(S, x.id) === st).length;
    return {f, total: qs.length, ok: count(2), mid: count(1), bad: count(0)};
  });
}

export function bar(s) {
  const w = v => s.total ? (v / s.total * 100).toFixed(1) + "%" : "0%";
  return `<div class="bar" role="img" aria-label="${s.ok} öğrenildi, ${s.mid} çalışılıyor, ${s.bad} zayıf, toplam ${s.total}">` +
    `<i style="width:${w(s.ok)};background:var(--ok)"></i>` +
    `<i style="width:${w(s.mid)};background:var(--mid)"></i>` +
    `<i style="width:${w(s.bad)};background:var(--weak)"></i></div>`;
}

export const meterRow = s => `<div class="m"><span>${tag(s.f)}</span>${bar(s)}<span class="num">${s.ok} / ${s.total}</span></div>`;

export const legend = `<div class="legend"><span style="--c:var(--ok)">Öğrenildi</span><span style="--c:var(--mid)">Çalışılıyor</span><span style="--c:var(--weak)">Zayıf</span><span style="--c:var(--s2)">Görülmedi</span></div>`;

export function renderMeters() {
  const list = Q.filter(q => S.F.t === "all" || q.t === S.F.t);
  const name = S.F.t === "all" ? "tüm konular" : TOPICS[S.F.t];
  $("#meters").innerHTML = `<h2>Hakimiyet — ${name}</h2>` + tierStats(list).map(meterRow).join("") + legend;
}
