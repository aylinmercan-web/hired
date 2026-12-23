import {Link, useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {greeting, dayKey} from "../lib/format.js";
import {TOPICS} from "../lib/data.js";
import {Heatmap, HeatLegend, TopicBars, weakestTopic} from "../components/Charts.jsx";
import {Topic} from "../components/ui.jsx";

export const DAILY_GOAL = 15;

export function todayPlan(Q, S) {
  const done = S.days[dayKey()] || 0;
  const left = Math.max(0, DAILY_GOAL - done);
  const due = Q.filter(q => S.c[q.id] && S.c[q.id].d <= S.n).length;
  const askedNew = Q.filter(q => S.asked[q.id] && !S.c[q.id]).length;
  const review = Math.min(due, left);
  const asked = Math.min(askedNew, left - review);
  return {done, left, review, asked, fresh: Math.max(0, left - review - asked)};
}

export default function Home() {
  const {Q, S, stats} = useApp();
  const nav = useNavigate();
  const p = todayPlan(Q, S);
  const total = Object.values(S.days).reduce((a, b) => a + b, 0);
  const weak = weakestTopic(Q, stats.st);
  const weakToday = weak ? Q.filter(q => q.t === weak && S.c[q.id] && S.c[q.id].d <= S.n).length : 0;
  const asked = Q.filter(q => S.asked[q.id]).sort((a, b) => S.asked[b.id] - S.asked[a.id]).slice(0, 2);

  return (
    <div className="home">
      <section className="home-left">
        <h1 className="hello"><span className="pink">{greeting()}{S.name ? ` ${S.name}` : ""}.</span><br />
          {p.left ? <>Bugün {p.left} kart seni bekliyor.</> : <>Bugünün kartlarını bitirdin.</>}</h1>

        <div className="today" data-tour="today">
          <div className="today-head"><span className="mono">BUGÜNÜN KARTLARI</span><span>~{Math.max(1, Math.round((p.left || DAILY_GOAL) * 0.8))} dakika</span></div>
          <div className="row">
            {p.left ? <>
              {p.review > 0 && <span className="dchip">{p.review} tekrar</span>}
              {p.fresh > 0 && <span className="dchip">{p.fresh} yeni</span>}
              {p.asked > 0 && <span className="dchip">{p.asked} bana sorulan</span>}
            </> : <span className="dchip">Günlük hedef tamam · {p.done} kart</span>}
          </div>
          <button type="button" className="btn ink" onClick={() => nav("/pratik")}>{p.left ? "Başla →" : "Biraz daha çalış →"}</button>
        </div>

        <div className="grid2">
          <Link to="/sorular?f=asked" className="card link">
            <span className="h3">Mülakatta bana sorulanlar</span>
            <span className="muted">Mülakatta çıkan soruları işaretle, en çok sorulanları gör.</span>
            <span className="pink b">İşaretlediklerin →</span>
          </Link>
          <Link to="/mulakat" className="card link" data-tour="interview">
            <span className="h3">Mülakat provası</span>
            <span className="muted">Mülakattaki gibi sırayla ve sesli.</span>
            <span className="sky b">Mülakata başla</span>
          </Link>
        </div>

        {asked.length > 0 && (
          <div className="card">
            <div className="cardhead"><h2>Bana en çok sorulanlar</h2><Link to="/sorular?f=asked">Tümü</Link></div>
            <ul className="mini-list">
              {asked.map(q => <li key={q.id}><Topic t={q.t} /><span className="ell">{q.q.split("\n")[0]}</span><span className="muted sm">{S.asked[q.id]} kez</span></li>)}
            </ul>
          </div>
        )}
      </section>

      <section className="home-right">
        <div className="card big" data-tour="calendar">
          <div className="cardhead"><h2>Son 12 hafta</h2><span className="muted sm">{total} kart</span></div>
          <p className="muted sm">Her kare bir gün; pembe ne kadar parlaksa o gün o kadar çok kart çözmüşsün.</p>
          <Heatmap days={S.days} />
          <HeatLegend />
        </div>
        <div className="card big">
          <div className="cardhead"><h2>İlerleme</h2><Link to="/ilerleme">Detay</Link></div>
          <TopicBars Q={Q} st={stats.st} topics={["js", "react", "java", "sql"]} />
          {weak && <p className="muted sm">En zayıf konun {TOPICS[weak]}.{weakToday ? ` Bugünün kartlarında ${weakToday} ${TOPICS[weak]} sorusu var.` : ""}</p>}
        </div>
      </section>
    </div>
  );
}
