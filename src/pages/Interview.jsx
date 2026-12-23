import {useEffect, useRef, useState} from "react";
import {NavLink, useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {pickForInterview} from "../lib/srs.js";
import {stopMic} from "../lib/speech.js";
import {TOPICS} from "../lib/data.js";
import {mmss} from "../lib/format.js";
import {AnswerBox, Icon, Logo, QuestionText, Rich, Stars, Topic} from "../components/ui.jsx";

const SECONDS_PER_QUESTION = 90;
const SCORE = [2, 6, 10];
const RATES = ["Bilemedim", "Zorlandım", "Bildim"];

// Kept outside the component so the session survives the route change into focus mode.
let SIM = {phase: "setup", t: "all", n: 5, qs: [], i: 0, answers: [], end: 0, self: [], qStart: 0};

export function SubTabs() {
  return (
    <div className="subtabs">
      <NavLink to="/mulakat" end className={({isActive}) => (isActive ? "on" : "")}>Prova</NavLink>
      <NavLink to="/mulakat/hazirla" className={({isActive}) => (isActive ? "on" : "")}>Mülakata özel hazırlan</NavLink>
    </div>
  );
}

// Rough STAR check by phrases; it is a hint, not a grade.
const STAR = [
  ["S", "Durum", /(projede|projesinde|bootcamp|stajda|işte|ekipte|takımda|sırasında|iken|dönemde|bir gün)/i],
  ["T", "Görev", /(görevim|hedef|amacım|sorumlu|gerekiyordu|bekleniyordu|teslim|yetişmesi)/i],
  ["A", "Eylem", /(yaptım|yaptık|önerdim|konuştum|karşılaştır|uyguladım|çözdüm|araştırdım|denedim|planladım|böldüm|sordum)/i],
  ["R", "Sonuç", /(sonuç|sonunda|böylece|öğrendim|başardık|başardım|zamanında|%\d|kazandı|azaldı|arttı)/i]
];

function StarPanel({text}) {
  const hit = STAR.map(([, , re]) => re.test(text));
  const missing = STAR.filter((_, i) => !hit[i]).map(s => s[1].toLocaleLowerCase("tr"));
  return (
    <div className="starpanel">
      <div className="cardhead"><h2>Cevabın nasıl gidiyor?</h2><span className="muted sm">STAR yapısı</span></div>
      <div className="stargrid">
        {STAR.map(([l, name], i) => (
          <div key={l} className={"starbox" + (hit[i] ? " on" : "")}><b className="mono">{l}</b><span>{name}</span></div>
        ))}
      </div>
      <p className="muted sm">{missing.length ? `Henüz değinmediğin: ${missing.join(", ")}.` : "Dört bölüme de değindin."}</p>
    </div>
  );
}

export default function Interview() {
  const {Q, S, actions} = useApp();
  const nav = useNavigate();
  const [, force] = useState(0);
  const rerender = () => force(x => x + 1);
  const timer = useRef(0);

  useEffect(() => {
    if (SIM.phase !== "run") return;
    timer.current = setInterval(() => { if (Date.now() >= SIM.end) finish(); rerender(); }, 1000);
    return () => clearInterval(timer.current);
  }, [SIM.phase]); // eslint-disable-line

  function start() {
    const list = Q.filter(q => SIM.t === "all" || q.t === SIM.t);
    const qs = pickForInterview(list, S, SIM.n);
    if (!qs.length) return;
    SIM = {...SIM, phase: "run", qs, n: qs.length, i: 0, answers: qs.map(() => ""), self: qs.map(() => -1), end: Date.now() + qs.length * SECONDS_PER_QUESTION * 1000, qStart: Date.now()};
    nav("/mulakat/prova/run");
  }
  function finish() {
    if (SIM.phase !== "run") return;
    clearInterval(timer.current); stopMic();
    SIM.phase = "self";
    nav("/mulakat", {replace: true});
    rerender();
  }
  function next() {
    stopMic();
    if (SIM.i < SIM.n - 1) { SIM.i++; SIM.qStart = Date.now(); rerender(); } else finish();
  }
  function save() {
    actions.rateMany(SIM.qs.map((q, i) => [q, SIM.self[i]]));
    const avg = SIM.self.reduce((s, r) => s + SCORE[r], 0) / SIM.n;
    actions.recordSim({n: SIM.n, t: SIM.t, avg});
    SIM.phase = "done"; rerender();
  }

  if (SIM.phase === "run") {
    const q = SIM.qs[SIM.i], last = SIM.i === SIM.n - 1, ans = SIM.answers[SIM.i];
    const spent = Date.now() - SIM.qStart;
    return (
      <div className="interview-run">
        <header className="top focusbar">
          <Logo />
          <span className="muted push">Mülakat · Soru <b className="white">{SIM.i + 1}</b> / {SIM.n} · <span className="mono">{mmss(SIM.end - Date.now())}</span></span>
          <button type="button" className="btn line sm" onClick={finish}>Mülakatı bitir</button>
        </header>
        <div className="run-grid">
          <section className="run-main">
            <div className="row"><Topic t={q.t} /><Stars f={q.f} /></div>
            <h1 className="qbig"><QuestionText q={q.q} /></h1>
            <AnswerBox id="simAns" rows={6} value={ans} label="Cevabın" placeholder="Mülakattaymış gibi cevapla…" onChange={v => { SIM.answers[SIM.i] = v; rerender(); }} />
          </section>
          <aside className="run-side">
            {q.t === "davranis" ? <StarPanel text={ans} /> : (
              <div className="starpanel">
                <div className="cardhead"><h2>İpucu</h2></div>
                <p className="muted sm">Önce tanımı söyle, sonra bir örnek ver, en sonda ne zaman kullanılacağını anlat. Örnek cevap prova bitince görünür.</p>
              </div>
            )}
            <div className="timebar">
              <div className="row between muted sm mono"><span>SÜRE</span><span>{mmss(spent)} / önerilen 1-2 dk</span></div>
              <div className="track"><i style={{width: `${Math.min(100, spent / 1200)}%`, background: "#fff"}} /></div>
            </div>
            <div className="row two push-down">
              <button type="button" className="btn line" onClick={() => { SIM.answers[SIM.i] = ""; SIM.qStart = Date.now(); rerender(); }}><Icon name="retry" size={18} />Tekrar dene</button>
              <button type="button" className="btn pink" onClick={next}>{last ? "Bitir ve değerlendir" : "Sonraki soru →"}</button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <SubTabs />
      {SIM.phase === "setup" && (
        <div className="grid-side">
          <div className="card">
            <h1 className="h1">Mülakat provası</h1>
            <p className="muted">Sorular tek tek gelir; cevabını yazarsın ya da sesli söylersin. Davranışsal sorularda cevabın STAR yapısına göre anlık kontrol edilir. Örnek cevaplar prova bitince görünür, sonunda kendini değerlendirirsin.</p>
            <span className="lbl">Konu</span>
            <div className="row wrap">{[["all", "Karışık"], ...Object.entries(TOPICS)].map(([k, v]) => <button key={k} type="button" className={"chip" + (SIM.t === k ? " on" : "")} onClick={() => { SIM.t = k; rerender(); }}>{v}</button>)}</div>
            <span className="lbl">Soru sayısı</span>
            <div className="row">{[5, 10, 15].map(n => <button key={n} type="button" className={"chip" + (SIM.n === n ? " on" : "")} onClick={() => { SIM.n = n; rerender(); }}>{n} soru</button>)}</div>
            <p className="muted sm">Süre: {SIM.n * SECONDS_PER_QUESTION / 60} dakika. Sorular ağırlıkla sık çıkan, zayıf olduğun ve mülakatta sana sorulmuş konulardan seçilir.</p>
            <button type="button" className="btn pink" onClick={start}>Mülakata başla</button>
          </div>
          {S.sims.length > 0 && (
            <div className="card">
              <h2>Son provaların</h2>
              {S.sims.slice(0, 8).map(s => (
                <div className="barrow" key={s.at}>
                  <div className="barhead"><span>{new Date(s.at).toLocaleDateString("tr-TR", {day: "numeric", month: "short"})} · {s.t === "all" ? "Karışık" : TOPICS[s.t]} · {s.n} soru</span><span className="mono">{s.avg.toFixed(1).replace(".", ",")} / 10</span></div>
                  <div className="track"><i style={{width: `${s.avg * 10}%`, background: s.avg >= 5 ? "var(--pink)" : "var(--sky)"}} /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {SIM.phase === "self" && (
        <>
          <div className="card"><h1 className="h1">Kendini değerlendir</h1><p className="muted">Her soruda cevabını örnek cevapla karşılaştırıp işaretle.</p></div>
          {SIM.qs.map((q, i) => (
            <details className="card res" open key={q.id}>
              <summary><Stars f={q.f} /> <span>{q.q.split("\n")[0]}</span></summary>
              <span className="lbl">Senin cevabın</span><p className="pre">{SIM.answers[i].trim() || "(cevap vermedin)"}</p>
              <span className="lbl">Örnek cevap</span><Rich text={q.a} />
              <div className="rates">{RATES.map((t, r) => <button key={t} type="button" className={"btn " + (SIM.self[i] === r ? (r === 2 ? "pink" : r === 1 ? "white" : "sky") : "line")} onClick={() => { SIM.self[i] = r; rerender(); }}>{t}</button>)}</div>
            </details>
          ))}
          <div className="row">
            <button type="button" className="btn pink" disabled={!SIM.self.every(x => x >= 0)} onClick={save}>{SIM.self.every(x => x >= 0) ? "Sonucu kaydet" : "Tüm soruları işaretle"}</button>
            <button type="button" className="btn line" onClick={() => { SIM.phase = "setup"; rerender(); }}>Kaydetmeden çık</button>
          </div>
        </>
      )}

      {SIM.phase === "done" && (
        <div className="card done-card">
          <span className="mono pink">PROVA SONUCUN</span>
          <h1>{SIM.self.filter(x => x === 2).length} / {SIM.n} bildin</h1>
          <p className="muted">{SIM.self.filter(x => x === 1).length} soruda zorlandın, {SIM.self.filter(x => x === 0).length} soruyu bilemedin. Sonuçlar ilerlemene işlendi.</p>
          <button type="button" className="btn pink" onClick={() => { SIM.phase = "setup"; rerender(); }}>Yeni prova</button>
        </div>
      )}
    </div>
  );
}
