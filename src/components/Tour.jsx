import {useEffect, useLayoutEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {TOPICS} from "../lib/data.js";
import {Icon, Logo, Mark, Stars} from "./ui.jsx";

const STEPS = [
  {sel: ['[data-tour="today"]'], title: "Bugünün kartları", text: "Her gün sana özel bir liste hazırlanır: tekrar etmen gerekenler, yeni sorular ve mülakatta sorulanlar. Bilemediğin sorular daha sık karşına çıkar."},
  {sel: [], title: "Yıldızlar ne demek?", text: "Sorunun mülakatlarda ne sıklıkla çıktığını gösterir.", stars: true},
  {sel: ['[data-tour="interview"]', '.tabbar a[href$="/mulakat"]'], title: "Mülakat provası", text: "Gerçek mülakat gibi sorular, sesli cevap. Davranışsal sorularda cevabın STAR yapısına göre anlık kontrol edilir."},
  {sel: ['.pills a[href$="/kodlama"]', '.tabbar a[href$="/kodlama"]'], title: "Kodlama", text: "Algoritma sorularında önce 4 adımda düşün: problemi anla, uç durumları yaz, yaklaşımı seç, karmaşıklığı hesapla. Sonra kodunu yaz, testleri çalıştır."},
  {sel: ['.streak', '[data-tour="calendar"]'], title: "Seri ve takvim", text: "12. gün, 12 gündür her gün çalıştığın anlamına gelir. Takvimdeki her kare bir gün; pembe ne kadar parlaksa o gün o kadar çok kart çözmüşsün."}
];

const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
function findTarget(sels) {
  for (const s of sels) for (const el of document.querySelectorAll(s)) if (visible(el)) return el;
  return null;
}

function Welcome({onStart, onSkip}) {
  const {Q, data, S, actions} = useApp();
  const [name, setName] = useState(S.name);
  const topics = Object.keys(TOPICS).filter(t => Q.some(q => q.t === t));
  const go = fn => () => { if (name.trim() !== S.name) actions.setName(name); fn(); };
  return (
    <div className="tour-welcome" role="dialog" aria-modal="true" aria-label="Hired'a hoş geldin">
      <div className="row"><Mark size={30} /><Logo /></div>
      <div>
        <h2 className="h1">Hoş geldin{S.name ? <>, <span className="pink">{S.name}.</span></> : "."}</h2>
        <p className="muted">Yazılım mülakatlarında en çok sorulan soruları önceden çöz, mülakata hazır ve kendinden emin gir.</p>
      </div>
      <div className="stats3">
        <div><b>{topics.length}</b><span>konu</span></div>
        <div><b>{data.base.length}</b><span>soru</span></div>
        <div><b>{data.code.length}</b><span>kod alıştırması</span></div>
      </div>
      <div className="row wrap">{topics.map(t => <span key={t} className="topic">{TOPICS[t]}</span>)}</div>
      <ul className="welcome-list">
        <li><span className="ic"><Icon name="pratik" size={18} /></span><span><b>Her gün sana özel kartlar</b><span className="muted sm block">Bilemediğin sorular daha sık, bildiklerin daha seyrek gelir. Böylece unutmadan öğrenirsin.</span></span></li>
        <li><span className="ic"><Icon name="mulakat" size={18} /></span><span><b>Sesli mülakat provası</b><span className="muted sm block">Gerçek mülakattaki gibi sesli cevapla, cevabının yapısını anında gör.</span></span></li>
        <li><span className="ic"><Icon name="kodlama" size={18} /></span><span><b>Kod yaz, test et</b><span className="muted sm block">Algoritma sorularını adım adım düşünerek çöz, kodunu testlerle kontrol et.</span></span></li>
      </ul>
      <label className="lbl" htmlFor="tName">Adın (isteğe bağlı)</label>
      <input id="tName" className="field" value={name} maxLength={30} onChange={e => setName(e.target.value)} placeholder="Sana nasıl seslenelim?" />
      <div className="row">
        <button type="button" className="linkbtn" onClick={go(onSkip)}>Atla</button>
        <button type="button" className="btn pink push" onClick={go(onStart)}>Turu başlat · 1 dk</button>
      </div>
    </div>
  );
}

export default function Tour({onClose}) {
  const nav = useNavigate();
  const [step, setStep] = useState(-1);
  const [rect, setRect] = useState(null);
  const cur = STEPS[step];

  useEffect(() => { if (step === 0) nav("/"); }, [step]); // eslint-disable-line

  useLayoutEffect(() => {
    if (!cur) return;
    const measure = () => {
      const el = findTarget(cur.sel);
      if (el) { el.scrollIntoView({block: "nearest"}); const r = el.getBoundingClientRect(); setRect({x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16}); }
      else setRect(null);
    };
    const id = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", measure); };
  }, [step]); // eslint-disable-line

  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (step < 0) return <div className="tour-back"><Welcome onStart={() => setStep(0)} onSkip={onClose} /></div>;

  const vw = window.innerWidth, vh = window.innerHeight, W = Math.min(340, vw - 32);
  let tip = {left: (vw - W) / 2, top: vh / 2 - 120};
  if (rect) {
    const below = rect.y + rect.h + 12, fitsBelow = below + 220 < vh;
    tip = {left: Math.max(16, Math.min(rect.x, vw - W - 16)), top: fitsBelow ? below : Math.max(16, rect.y - 232)};
  }
  const last = step === STEPS.length - 1;

  return (
    <div className="tour-layer" role="dialog" aria-modal="true" aria-label={`Tanıtım turu, adım ${step + 1} / ${STEPS.length}`}>
      {rect ? <div className="tour-hole" style={{left: rect.x, top: rect.y, width: rect.w, height: rect.h}} /> : <div className="tour-dim" />}
      <div className="tour-tip" style={{...tip, width: W}}>
        <div className="row between"><span className="mono muted sm">{step + 1} / {STEPS.length}</span>
          <span className="tdots">{STEPS.map((_, i) => <i key={i} className={i === step ? "on" : ""} />)}</span></div>
        <h3>{cur.title}</h3>
        <p className="muted">{cur.text}</p>
        {cur.stars && <p className="sm"><Stars f={3} /> mutlaka çıkar · <Stars f={2} /> sık · <Stars f={1} /> ara sıra</p>}
        <div className="row">
          <button type="button" className="linkbtn" onClick={onClose}>Turu atla</button>
          <span className="push" />
          {step > 0 && <button type="button" className="btn line sm" onClick={() => setStep(step - 1)}>Geri</button>}
          <button type="button" className="btn pink sm" onClick={() => (last ? onClose() : setStep(step + 1))}>{last ? "Başla" : "İleri"}</button>
        </div>
      </div>
    </div>
  );
}
