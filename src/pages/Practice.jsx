import {useEffect, useMemo, useState} from "react";
import {Link, useNavigate, useSearchParams} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {pick} from "../lib/srs.js";
import {stopMic} from "../lib/speech.js";
import {TOPICS} from "../lib/data.js";
import {AnswerBox, Kbd, QuestionText, Rich, Stars, Topic} from "../components/ui.jsx";
import {todayPlan, DAILY_GOAL} from "./Home.jsx";

const RATES = ["Bilemedim", "Zorlandım", "Bildim"];

export default function Practice() {
  const {Q, S, actions, stats} = useApp();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [topic, setTopic] = useState(params.get("t") || "all");
  const ids = params.get("ids");
  const weak = params.get("weak");

  const pool = useMemo(() => {
    let list = Q;
    if (ids) { const set = new Set(ids.split(",")); list = list.filter(q => set.has(q.id)); }
    if (weak) list = list.filter(q => stats.st(q.id) === 0);
    if (topic !== "all") list = list.filter(q => q.t === topic);
    return list;
  }, [Q, ids, weak, topic, stats]);

  const [goal] = useState(() => (ids || weak ? Math.min(pool.length || 1, DAILY_GOAL) : todayPlan(Q, S).left || DAILY_GOAL));
  const [count, setCount] = useState(0);
  const [cur, setCur] = useState(() => pick(pool, S));
  const [shown, setShown] = useState(false);
  const [answer, setAnswer] = useState("");

  useEffect(() => { setCur(pick(pool, S)); setShown(false); setAnswer(""); }, [topic]); // eslint-disable-line

  const rate = r => {
    if (!cur) return;
    actions.rate(cur, r);
    stopMic();
    setCount(c => c + 1);
    setCur(pick(pool, S, cur.id));
    setShown(false);
    setAnswer("");
  };

  useEffect(() => {
    const onKey = e => {
      if (e.target.matches("input,textarea,select") || e.metaKey || e.ctrlKey) return;
      if (!shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); setShown(true); }
      else if (shown && ["1", "2", "3"].includes(e.key)) rate(+e.key - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (count >= goal) {
    return (
      <div className="center">
        <div className="card done-card">
          <span className="mono pink">TAMAM</span>
          <h1>{count} kart çözdün.</h1>
          <p className="muted">Bilemediklerin birkaç kart sonra yeniden gelecek. Seri devam ediyor.</p>
          <div className="row">
            <button type="button" className="btn pink" onClick={() => setCount(0)}>Devam et</button>
            <button type="button" className="btn line" onClick={() => nav("/")}>Ana sayfa</button>
          </div>
        </div>
      </div>
    );
  }

  const c = cur && S.c[cur.id];
  return (
    <div className="center">
      <div className="practice">
        <div className="progress-line">
          <span className="mono muted">{String(count + 1).padStart(2, "0")} / {goal}</span>
          <div className="track"><i style={{width: `${count / goal * 100}%`, background: "var(--pink)"}} /></div>
          {!ids && !weak && (
            <select className="select" value={topic} onChange={e => setTopic(e.target.value)} aria-label="Konu">
              <option value="all">Tüm konular</option>
              {Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          )}
        </div>

        {!cur ? <div className="card"><p>Bu seçimde soru yok. <Link to="/">Ana sayfaya dön</Link></p></div> : (
          <article className="card qcard">
            <div className="row"><Topic t={cur.t} /><Stars f={cur.f} />{cur.mine && <span className="tagline">Kendi sorum</span>}<span className="muted sm push">{c ? `${c.k}. kez görüyorsun` : "Yeni soru"}</span></div>
            <h1 className="qtext"><QuestionText q={cur.q} /></h1>
            {!shown ? (
              <>
                <AnswerBox id="pAns" value={answer} onChange={setAnswer} placeholder="Cevabını yaz ya da sesli söyle (isteğe bağlı)…" />
                <div className="reveal">
                  <button type="button" className="btn white" onClick={() => setShown(true)}>Cevabı göster</button>
                  <span className="muted sm">Önce kendin düşün · <Kbd>Boşluk</Kbd></span>
                </div>
              </>
            ) : (
              <div className="answer-box">
                {answer.trim() && <><span className="lbl">Senin cevabın</span><p className="pre">{answer}</p></>}
                <span className="lbl">Örnek cevap</span><Rich text={cur.a} />
              </div>
            )}
          </article>
        )}

        {cur && shown && (
          <div className="rates">
            {RATES.map((t, i) => (
              <button key={t} type="button" className={"btn " + (i === 2 ? "pink" : "line")} onClick={() => rate(i)}>{t} <Kbd dark={i === 2}>{i + 1}</Kbd></button>
            ))}
          </div>
        )}
        {cur && (
          <div className="row between">
            <span className="muted sm">{shown ? "Kendine dürüst ol: bilmediğin sorular daha sık geri gelir." : ""}</span>
            <button type="button" className="linkbtn" onClick={() => actions.markAsked(cur.id, 1)}>
              Bu soru bana mülakatta soruldu{S.asked[cur.id] ? ` (${S.asked[cur.id]})` : ""}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
