import {useMemo, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {findSkills, questionsFor} from "../lib/skills.js";
import {Icon} from "../components/ui.jsx";
import {SubTabs} from "./Interview.jsx";

const DAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MAX_PER_SKILL = 8;

function buildPlan(jobText, cvText, date, Q) {
  const required = findSkills(jobText);
  const haveNames = new Set(findSkills(cvText).map(s => s.name));
  const hasCv = !!cvText.trim();
  const items = required.map(s => {
    const qs = questionsFor(s, Q).sort((a, b) => b.f - a.f).slice(0, MAX_PER_SKILL);
    return {name: s.name, have: hasCv ? haveNames.has(s.name) : null, ids: qs.map(q => q.id), none: !s.topic};
  });
  // gaps first, then skills with questions, behavioural prep at the end
  items.sort((a, b) => (a.have === b.have ? 0 : a.have === false ? -1 : 1) || (a.none - b.none));
  const ids = [...new Set(items.flatMap(i => i.ids))];
  const behav = Q.filter(q => q.t === "davranis" && q.f === 3).slice(0, 5).map(q => q.id);
  return {
    title: (jobText.trim().split("\n")[0] || "İlan").slice(0, 60),
    items, ids: [...new Set([...ids, ...behav])], behav,
    hasCv, date: date || null, created: Date.now(),
    pct: hasCv && items.length ? Math.round(items.filter(i => i.have).length / items.length * 100) : null
  };
}

function daysUntil(date) {
  if (!date) return null;
  const d = new Date(date + "T00:00:00"), t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d - t) / 864e5);
}

export default function Prep() {
  const {Q, S, actions} = useApp();
  const nav = useNavigate();
  const [job, setJob] = useState("");
  const [cv, setCv] = useState("");
  const [cvOn, setCvOn] = useState(false);
  const [consent, setConsent] = useState(false);
  const [mode, setMode] = useState("wait");
  const [date, setDate] = useState("");
  const [editing, setEditing] = useState(!S.prep);
  const plan = S.prep;

  const preview = useMemo(() => findSkills(job), [job]);

  const make = () => {
    const p = buildPlan(job, consent ? cv : "", mode === "date" ? date : "", Q);
    actions.savePrep(p);
    setEditing(false);
  };
  const study = ids => nav("/pratik?ids=" + ids.join(","));

  if (!editing && plan) {
    const left = daysUntil(plan.date);
    const withQs = plan.items.filter(i => i.ids.length);
    const days = left && left > 0 ? Math.min(left, 7) : 0;
    const schedule = days ? Array.from({length: days}, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() + i);
      const part = withQs.filter((_, k) => k % days === i);
      return {label: i === 0 ? "Bugün" : DAY_NAMES[d.getDay()], items: part, last: i === days - 1};
    }) : null;
    const have = plan.items.filter(i => i.have === true), gap = plan.items.filter(i => i.have === false), unknown = plan.items.filter(i => i.have === null);

    return (
      <div className="page">
        <SubTabs />
        <div className="row between end">
          <div>
            <p className="muted">{plan.title} · {plan.date ? (left > 0 ? `mülakata ${left} gün var` : left === 0 ? "mülakat bugün" : "mülakat tarihi geçti") : "başvuruldu, tarih bekleniyor"}</p>
            <h1 className="h1">{plan.pct !== null ? <>İlanın <span className="pink">%{plan.pct}</span>'sini karşılıyorsun.</> : <>İlanda {plan.items.length} beceri bulduk.</>}</h1>
          </div>
          <button type="button" className="btn line sm" onClick={() => setEditing(true)}>İlanı değiştir</button>
        </div>
        <div className="grid-side">
          <div className="col">
            {plan.hasCv ? <>
              <div className="card"><div className="cardhead"><h2>CV'nde olanlar</h2><span className="muted sm">{have.length} / {plan.items.length} · pekiştir</span></div>
                <div className="row wrap">{have.map(i => <span key={i.name} className="have"><Icon name="check" size={13} />{i.name}</span>)}</div></div>
              <div className="card gapcard"><div className="cardhead"><h2>Eksiklerin</h2><span className="sky sm">{gap.length} konu · öncelik</span></div>
                <div className="row wrap">{gap.map(i => <span key={i.name} className="gap">+ {i.name}</span>)}</div>
                {gap.length > 0 && <p className="muted sm">İlanda var, CV'nde yok. Temel kavramları bil; kullanmadıysan dürüstçe "öğreniyorum" de ve ne öğrendiğini anlat.</p>}</div>
            </> : (
              <div className="card"><div className="cardhead"><h2>İlanın istedikleri</h2><span className="muted sm">{unknown.length} beceri</span></div>
                <div className="row wrap">{unknown.map(i => <span key={i.name} className="have">{i.name}</span>)}</div>
                <p className="muted sm">CV eklersen hangilerinin eksik olduğunu da gösteririz.</p></div>
            )}
            {plan.items.some(i => i.none) && (
              <div className="card"><h2>Bankada sorusu olmayanlar</h2>
                <p className="muted sm">{plan.items.filter(i => i.none).map(i => i.name).join(", ")} için henüz hazır soru yok. Bu konulara yapay zekayla soru üretme özelliği geliyor; şimdilik resmi dokümantasyonlarından temel kavramları çalış.</p></div>
            )}
            <div className="card row between"><span><b className="big-num">{plan.ids.length}</b> <span className="muted">soru bu ilana göre seçildi</span></span>
              <button type="button" className="btn white sm" onClick={() => study(plan.ids)}>Hepsini çalış</button></div>
          </div>
          <div className="card">
            <div className="cardhead"><h2>{schedule ? `${days} günlük plan` : "Çalışma sırası"}</h2><span className="muted sm">{schedule ? "Eksikler önce" : "Önemliden başla"}</span></div>
            <ul className="plan-list">
              {schedule ? schedule.map((d, i) => (
                <li key={i}><span className={"dname" + (i === 0 ? " pink" : "")}>{d.label}</span>
                  <span className="grow"><b>{d.items.map(x => x.name).join(", ") || (d.last ? "Mülakat provası + davranışsal" : "Tekrar")}</b>
                    <span className="muted sm block">{d.items.reduce((s, x) => s + x.ids.length, 0) || plan.behav.length} soru</span></span>
                  {i === 0 && <button type="button" className="btn pink sm" onClick={() => study(d.items.flatMap(x => x.ids).concat(d.items.length ? [] : plan.behav))}>Başla →</button>}</li>
              )) : withQs.concat([{name: "Davranışsal ve mülakat provası", ids: plan.behav, have: null}]).map((it, i) => (
                <li key={it.name}><span className={"num" + (i === 0 ? " on" : "")}>{i + 1}</span>
                  <span className="grow"><b>{it.name}</b><span className="muted sm block">{it.have === false ? "Eksik · öncelik" : it.have ? "CV'nde var · pekiştir" : "İlanda geçiyor"} · {it.ids.length} soru</span></span>
                  {i === 0 && <button type="button" className="btn pink sm" onClick={() => study(it.ids)}>Başla →</button>}</li>
              ))}
            </ul>
            {!schedule && <p className="muted sm">Mülakata çağrılınca tarihi ekle, kalan konuları günlere bölelim. <button type="button" className="linkbtn" onClick={() => setEditing(true)}>Tarih ekle</button></p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <SubTabs />
      <div className="grid-side">
        <section className="col">
          <div className="stephead"><span className="num on">1</span><h2>İlan metnini yapıştır</h2><span className="muted sm push">Zorunlu</span></div>
          <textarea className="field tall" value={job} onChange={e => setJob(e.target.value)} placeholder="LinkedIn, Kariyer.net ya da şirket sitesindeki ilanın metnini buraya yapıştır…" aria-label="İlan metni" />
          <p className="muted sm">{preview.length ? `Bulunan beceriler: ${preview.map(s => s.name).join(", ")}` : "İlanda kişisel veri olmadığı için onay gerekmez."}</p>
        </section>
        <section className="col">
          <div className="stephead"><span className={"num" + (cvOn ? " on" : "")}>2</span><h2>CV'ni ekle</h2><span className="muted sm push">İsteğe bağlı</span></div>
          {!cvOn ? <button type="button" className="btn line" onClick={() => setCvOn(true)}>CV ekle</button> : (
            <div className="card consent">
              <h3>CV'ni kullanmadan önce</h3>
              <dl>
                <dt>Ne işlenir</dt><dd>CV'ndeki metin, ad ve iletişim bilgilerin dahil.</dd>
                <dt>Ne için</dt><dd>İlanla karşılaştırıp eksiklerini bulmak.</dd>
                <dt>Nerede</dt><dd>Karşılaştırma senin tarayıcında yapılır, CV hiçbir yere gönderilmez.</dd>
                <dt>Ne kadar</dt><dd>CV saklanmaz; sadece bulunan beceri listesi kalır.</dd>
              </dl>
              <label className="check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> Okudum, CV'min bu amaçla işlenmesini onaylıyorum.</label>
              {consent && <textarea className="field" rows={5} value={cv} onChange={e => setCv(e.target.value)} placeholder="CV'nin metnini buraya yapıştır…" aria-label="CV metni" />}
            </div>
          )}
          <div className="stephead"><span className="num">3</span><h2>Mülakat ne zaman?</h2><span className="muted sm push">İsteğe bağlı</span></div>
          <div className="seg" role="radiogroup" aria-label="Mülakat tarihi">
            <button type="button" role="radio" aria-checked={mode === "date"} className={mode === "date" ? "on" : ""} onClick={() => setMode("date")}><Icon name="cal" size={16} />Tarih belli</button>
            <button type="button" role="radio" aria-checked={mode === "wait"} className={mode === "wait" ? "on" : ""} onClick={() => setMode("wait")}>Başvurdum, bekliyorum</button>
          </div>
          {mode === "date"
            ? <input type="date" className="field" value={date} onChange={e => setDate(e.target.value)} aria-label="Mülakat tarihi" />
            : <p className="muted sm">Tarih yoksa planı öncelik sırasıyla kurarız. Mülakat günü belli olunca ekle, kalan günlere bölelim.</p>}
          <button type="button" className="btn pink wide push-down" disabled={!preview.length} onClick={make}>Hazırlık planımı çıkar →</button>
          {job.trim() && !preview.length && <p className="muted sm">Bu metinde tanıdığımız bir teknoloji bulamadık.</p>}
        </section>
      </div>
    </div>
  );
}
