import {dayKey} from "../lib/format.js";
import {TOPICS} from "../lib/data.js";

const LEVELS = ["var(--inner)", "#5a2a4a", "#a83a68", "var(--pink)"];
const level = n => (n <= 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3);

// Last N weeks, one square per day; columns are weeks ending today.
export function Heatmap({days, weeks = 12, cell = 18, gap = 4}) {
  const today = new Date();
  const end = new Date(today); end.setDate(today.getDate() + (6 - ((today.getDay() + 6) % 7)));
  const cells = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const d = new Date(end); d.setDate(end.getDate() - i);
    const future = d > today;
    const n = future ? -1 : (days[dayKey(d)] || 0);
    cells.push({k: dayKey(d), n, future});
  }
  return (
    <div className="heat" role="img" aria-label={`Son ${weeks} haftanın günlük çalışma yoğunluğu`}
      style={{gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))`, gridTemplateRows: `repeat(7, ${cell}px)`, gap}}>
      {cells.map(c => <span key={c.k} title={c.future ? "" : `${c.k}: ${c.n} kart`} style={{background: c.future ? "transparent" : LEVELS[level(c.n)]}} />)}
    </div>
  );
}

export const HeatLegend = () => (
  <div className="heat-legend">Az {LEVELS.map(c => <span key={c} style={{background: c}} />)} Çok</div>
);

// Per-topic learned share; the weakest topic is blue, the rest pink.
export function TopicBars({Q, st, topics = Object.keys(TOPICS), compact}) {
  const rows = topics.map(t => {
    const qs = Q.filter(q => q.t === t);
    const ok = qs.filter(q => st(q.id) === 2).length;
    return {t, pct: qs.length ? Math.round(ok / qs.length * 100) : 0, total: qs.length};
  }).filter(r => r.total);
  const weakest = rows.length ? rows.reduce((a, b) => (b.pct < a.pct ? b : a)).t : null;
  return (
    <div className={"bars" + (compact ? " compact" : "")}>
      {rows.map(r => (
        <div className="barrow" key={r.t}>
          <div className="barhead"><span>{TOPICS[r.t]}</span><span className="mono">%{r.pct}</span></div>
          <div className="track"><i style={{width: `${r.pct}%`, background: r.t === weakest ? "var(--sky)" : "var(--pink)"}} /></div>
        </div>
      ))}
    </div>
  );
}

export function weakestTopic(Q, st) {
  let best = null;
  for (const t of Object.keys(TOPICS)) {
    const qs = Q.filter(q => q.t === t);
    if (!qs.length) continue;
    const pct = qs.filter(q => st(q.id) === 2).length / qs.length;
    if (!best || pct < best.pct) best = {t, pct};
  }
  return best && best.t;
}
