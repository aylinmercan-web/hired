import {useMemo, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {TOPICS} from "../lib/data.js";
import {startMic, stopMic, useSpeech, appendText} from "../lib/speech.js";
import {Icon, Logo, Mark, QuestionText, Rich, Stars, Topic} from "../components/ui.jsx";

const RATES = ["Bilemedim", "Zorlandım", "Bildim"];

// Guest trial: one "must know" question per topic, kept only in memory.
let TRIAL = {i: 0, results: []};

function Brand() {
  return <Link to="/" className="land-brand" aria-label="Hired ana sayfa"><Mark size={34} /><Logo size={22} /></Link>;
}

export function LandingHeader({compact}) {
  return (
    <header className="land-top">
      <Brand />
      <div className="row">
        <Link to="/kayit?mod=giris" className="btn line sm">Giriş yap</Link>
        {!compact && <Link to="/kayit" className="btn pink sm hide-phone">Kayıt ol</Link>}
      </div>
    </header>
  );
}

function TrialCard() {
  const {Q} = useApp();
  const nav = useNavigate();
  const qs = useMemo(() => Object.keys(TOPICS).map(t => {
    const list = Q.filter(q => q.t === t && !q.mine);
    // JavaScript opens with Closure, as in the design
    return (t === "js" && list.find(q => /closure/i.test(q.q))) || list.find(q => q.f === 3) || list[0];
  }).filter(Boolean), [Q]);
  const [i, setI] = useState(TRIAL.i);
  const [answer, setAnswer] = useState("");
  const [shown, setShown] = useState(false);
  const sp = useSpeech();
  const on = sp.listening && sp.target === "trial";
  const q = qs[Math.min(i, qs.length - 1)];

  const mic = () => {
    if (on) { stopMic(); return; }
    let cur = answer;
    startMic("trial", t => { cur = appendText(cur, t); setAnswer(cur); });
  };
  const rate = r => {
    stopMic();
    TRIAL.results[i] = r;
    if (i + 1 >= qs.length) { TRIAL.i = 0; nav("/deneme-bitti"); return; }
    TRIAL.i = i + 1; setI(i + 1); setShown(false); setAnswer("");
  };

  return (
    <div className="trial" id="deneme">
      <div className="card trial-card">
        <div className="row"><Topic t={q.t} /><Stars f={q.f} /><span className="muted sm push">{i + 1} / {qs.length}</span></div>
        <h2 className="trial-q"><QuestionText q={q.q} /></h2>
        {!shown ? <>
          <label className="small-lbl" htmlFor="trialAns">Senin cevabın</label>
          <textarea id="trialAns" className="field" rows={4} value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Önce kendi cevabını yaz ya da sesli söyle…" />
          <div className="row">
            {sp.supported && <button type="button" className={"btn line sq" + (on ? " on" : "")} aria-pressed={on} aria-label={on ? "Dinlemeyi durdur" : "Sesli cevapla"} onClick={mic}><Icon name="mulakat" size={20} /></button>}
            <button type="button" className="btn white grow" onClick={() => { stopMic(); setShown(true); }}>Cevabı gör</button>
          </div>
        </> : <>
          <div className="answer-box">
            {answer.trim() && <><span className="lbl">Senin cevabın</span><p className="pre">{answer}</p></>}
            <span className="lbl">Örnek cevap</span><Rich text={q.a} />
          </div>
          <div className="rates">{RATES.map((t, r) => <button key={t} type="button" className={"btn " + (r === 2 ? "pink" : "line")} onClick={() => rate(r)}>{t}</button>)}</div>
        </>}
      </div>
      <p className="trial-legend"><Stars f={3} /> mutlaka çıkar <Stars f={2} /> sık çıkar <Stars f={1} /> ara sıra</p>
    </div>
  );
}

export default function Landing() {
  const {data} = useApp();
  const scrollToTrial = () => document.getElementById("deneme")?.scrollIntoView({behavior: "smooth", block: "center"});
  return (
    <div className="land">
      <LandingHeader />
      <section className="hero">
        <div className="hero-text">
          <h1 className="slogan">If you get tired,<br /><span className="pink">you'll be hired.</span></h1>
          <p className="hero-sub">Soruları önceden çöz, yazılım mülakatına kendinden emin gir.</p>
          <div className="hero-cta">
            <button type="button" className="btn pink big" onClick={scrollToTrial}>Örnek soruyu dene</button>
            <span className="muted sm">Kayıt olmadan her konudan bir soru dene.</span>
          </div>
        </div>
        <TrialCard />
      </section>

      <section className="land-sec">
        <h2 className="land-h2">Hired'da neler yapabilirsin?</h2>
        <div className="features">
          <div className="card feature"><span className="fic"><Icon name="pratik" size={20} /></span><div><h3>Soru çöz</h3><p className="muted">{data.base.length} soru, sana göre tekrar sırası. Bilemediklerin daha sık gelir.</p></div></div>
          <div className="card feature"><span className="fic pinkbg"><Icon name="mulakat" size={20} /></span><div><h3>Sesli mülakat provası</h3><p className="muted">Mülakattaki gibi sırayla, sesli cevapla. STAR yapısına göre anlık geri bildirim.</p></div></div>
          <div className="card feature"><span className="fic"><Icon name="kodlama" size={20} /></span><div><h3>Kod yaz</h3><p className="muted">JavaScript ve SQL kodunu tarayıcıda çalıştır, testlerle kontrol et.</p></div></div>
        </div>
      </section>

      <section className="land-sec">
        <span className="small-lbl">Konular</span>
        <div className="row wrap">{Object.values(TOPICS).map(t => <span key={t} className="outline-chip">{t}</span>)}</div>
      </section>

      <section className="land-sec">
        <div className="card cta-card">
          <div><h2 className="land-h2">Mülakata hazır gir.</h2><p className="muted">Kayıt ücretsiz ve bir dakikadan kısa sürer. İlerlemen hesabına kaydedilir, her cihazdan devam edersin.</p></div>
          <Link to="/kayit" className="btn pink big">Hemen kayıt ol, çalışmaya başla</Link>
        </div>
      </section>

      <footer className="land-foot">
        <span>© 2026 Hired</span>
        <span className="sky">KVKK aydınlatma metni</span>
        <span className="sky">Kullanım koşulları</span>
      </footer>
    </div>
  );
}

// Demo sign-in until the backend exists: any password is accepted and none is stored.
export function Register() {
  const {actions} = useApp();
  const nav = useNavigate();
  const submit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    actions.enter(f.get("name"), f.get("email"));
    nav("/", {replace: true});
  };
  const params = new URLSearchParams(window.location.hash.split("?")[1] || "");
  const [mode, setMode] = useState(params.get("mod") === "giris" ? "giris" : "kayit");
  const login = mode === "giris";
  return (
    <div className="land">
      <LandingHeader compact />
      <div className="auth">
        <h1 className="h1">{login ? <>Tekrar hoş geldin,<br /><span className="pink">kaldığın yerden devam et.</span></> : <>Hesabını oluştur,<br /><span className="pink">kaldığın yerden devam et.</span></>}</h1>
        <p className="muted">{login ? "E-posta ve şifrenle giriş yap." : "Kayıt ücretsiz ve bir dakikadan kısa sürer."}</p>
        <div className="seg" role="tablist">
          <button type="button" role="tab" aria-selected={!login} className={!login ? "on" : ""} onClick={() => setMode("kayit")}>Kayıt ol</button>
          <button type="button" role="tab" aria-selected={login} className={login ? "on" : ""} onClick={() => setMode("giris")}>Giriş yap</button>
        </div>
        <button type="button" className="btn white wide"><span className="g">G</span> Google ile devam et</button>
        <div className="or"><span>ya da e-postayla</span></div>
        <form className="col" key={mode} onSubmit={submit}>
          {!login && <><label className="small-lbl" htmlFor="rName">Ad</label><input id="rName" name="name" className="field" placeholder="Adın" required autoComplete="name" /></>}
          <label className="small-lbl" htmlFor="rMail">E-posta</label><input id="rMail" name="email" type="email" className="field" placeholder="ornek@mail.com" required autoComplete="email" />
          <label className="small-lbl" htmlFor="rPass">Şifre</label><input id="rPass" type="password" className="field" placeholder="En az 8 karakter" required autoComplete={login ? "current-password" : "new-password"} />
          <button type="submit" className="btn pink wide">{login ? "Giriş yap" : "Kayıt ol"}</button>
        </form>
        {!login && <p className="muted sm center-text">Kayıt olarak <span className="sky">Kullanım koşullarını</span> kabul etmiş ve <span className="sky">KVKK aydınlatma metnini</span> okumuş olursun.</p>}
      </div>
    </div>
  );
}

export function GuestDone() {
  const nav = useNavigate();
  const r = TRIAL.results;
  const count = k => r.filter(x => x === k).length;
  const go = () => { TRIAL = {i: 0, results: []}; nav("/kayit"); };
  return (
    <div className="land">
      <LandingHeader compact />
      <div className="auth">
        <div className="track"><i style={{width: "100%", background: "var(--pink)"}} /></div>
        <h1 className="h1">Her konudan<br />bir soru çözdün.</h1>
        <p className="muted">Mülakatlara hazır ve kendinden emin girmek istiyorsan kayıt ol, 325 sorunun hepsiyle çalış.</p>
        <div className="stats3 results">
          <div><b className="pink">{count(2)}</b><span>Bildim</span></div>
          <div><b>{count(1)}</b><span>Zorlandım</span></div>
          <div><b className="sky">{count(0)}</b><span>Bilemedim</span></div>
        </div>
        <div className="row wrap">{Object.values(TOPICS).map(t => <span key={t} className="have"><Icon name="check" size={13} />{t}</span>)}</div>
        <ul className="star-list">
          <li>Bilemediğin sorular daha sık karşına çıkar.</li>
          <li>Sesli mülakat provası ve kod alıştırmaları.</li>
          <li>İlerlemen her cihazda seninle.</li>
        </ul>
        <button type="button" className="btn pink wide big" onClick={go}>Hemen kayıt ol, çalışmaya başla</button>
        <p className="muted sm center-text">Kayıt ücretsiz ve bir dakikadan kısa sürer.</p>
      </div>
    </div>
  );
}
