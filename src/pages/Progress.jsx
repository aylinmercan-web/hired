import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {TOPICS} from "../lib/data.js";
import {streak} from "../lib/format.js";
import {Heatmap, HeatLegend, TopicBars} from "../components/Charts.jsx";
import {Stars} from "../components/ui.jsx";

export default function Progress() {
  const {Q, S, actions, stats} = useApp();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const learned = Q.filter(q => stats.st(q.id) === 2).length;
  const pct = Q.length ? Math.round(learned / Q.length * 100) : 0;
  const must = Q.filter(q => q.f === 3), mustOk = must.filter(q => stats.st(q.id) === 2).length;
  const total = Object.values(S.days).reduce((a, b) => a + b, 0);
  const weak = Q.filter(q => stats.st(q.id) === 0).sort((a, b) => b.f - a.f);

  return (
    <div className="page">
      <h1 className="h1">İlerleme</h1>
      <div className="kpis">
        <div className="card kpi"><span className="lbl">Hakimiyet</span><b className="pink">%{pct}</b><span className="muted sm">{learned} / {Q.length} soru öğrenildi</span></div>
        <div className="card kpi"><span className="lbl">Mutlaka çıkanlar</span><b>{mustOk} / {must.length}</b><span className="muted sm">Önce bu sayıyı yükselt</span></div>
        <div className="card kpi"><span className="lbl">Toplam</span><b>{total} kart</b><span className="muted sm">Verdiğin tüm cevaplar</span></div>
        <div className="card kpi"><span className="lbl">Seri</span><b>{streak(S.days)}. gün</b><span className="muted sm">Her gün en az bir kart</span></div>
      </div>
      <div className="grid2">
        <div className="card"><h2>Konulara göre</h2><TopicBars Q={Q} st={stats.st} /></div>
        <div className="card"><div className="cardhead"><h2>Son 12 hafta</h2><span className="muted sm">{total} kart</span></div><Heatmap days={S.days} /><HeatLegend /></div>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="cardhead"><h2>Zayıf noktaların ({weak.length})</h2>
            {weak.length > 0 && <button type="button" className="btn white sm" onClick={() => nav("/pratik?weak=1")}>Hepsini çalış</button>}</div>
          {weak.length ? <ul className="mini-list">{weak.slice(0, 12).map(q => <li key={q.id}><Stars f={q.f} /><span className="ell">{q.q.split("\n")[0]}</span><span className="muted sm">{TOPICS[q.t]}</span></li>)}</ul>
            : <p className="muted">Son cevabında "Bilemedim" dediğin soru yok.</p>}
          {weak.length > 12 && <p className="muted sm">ve {weak.length - 12} soru daha</p>}
        </div>
        <div className="card">
          <h2>Mülakat provaların</h2>
          {S.sims.length ? S.sims.slice(0, 8).map(s => (
            <div className="barrow" key={s.at}>
              <div className="barhead"><span>{new Date(s.at).toLocaleDateString("tr-TR", {day: "numeric", month: "short"})} · {s.t === "all" ? "Karışık" : TOPICS[s.t]} · {s.n} soru</span><span className="mono">{s.avg.toFixed(1).replace(".", ",")} / 10</span></div>
              <div className="track"><i style={{width: `${s.avg * 10}%`, background: s.avg >= 5 ? "var(--pink)" : "var(--sky)"}} /></div>
            </div>
          )) : <p className="muted">Henüz prova yapmadın. Mülakat sekmesinden başlayabilirsin.</p>}
        </div>
      </div>
      <div className="card">
        {confirm ? <>
          <p>Çalışma ilerlemen ve takvimin silinecek (mülakat işaretlerin, kendi soruların ve prova geçmişin kalır). Emin misin?</p>
          <div className="row"><button type="button" className="btn line danger" onClick={() => { actions.resetProgress(); setConfirm(false); }}>Evet, sıfırla</button><button type="button" className="btn line" onClick={() => setConfirm(false)}>Vazgeç</button></div>
        </> : <button type="button" className="btn line sm" onClick={() => setConfirm(true)}>İlerlemeyi sıfırla</button>}
      </div>
    </div>
  );
}
