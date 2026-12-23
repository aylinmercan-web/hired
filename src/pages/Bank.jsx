import {useMemo, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {useApp} from "../context/AppContext.jsx";
import {TOPICS, FREQ} from "../lib/data.js";
import {similarity} from "../lib/format.js";
import {Icon, QuestionText, Rich, Stars} from "../components/ui.jsx";

const STATUS = {"-1": "Görülmedi", 0: "Bilemedim", 1: "Zorlandım", 2: "Bildim"};
const FILTERS = [["all", "Tümü"], ["asked", "Bana sorulanlar"], ["mine", "Kendi sorularım"], ["weak", "Bilemediklerim"]];

function AddForm({onDone}) {
  const {Q, actions} = useApp();
  const [t, setT] = useState("js");
  const [f, setF] = useState(2);
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [asked, setAsked] = useState(true);
  const [err, setErr] = useState("");

  const similar = useMemo(() => q.trim().length < 8 ? [] :
    Q.map(x => ({x, s: similarity(q, x.q)})).filter(o => o.s >= 0.6).sort((m, n) => n.s - m.s).slice(0, 3).map(o => o.x), [q, Q]);

  const useExisting = x => { actions.markAsked(x.id, 1); onDone(`"${x.q.split("\n")[0]}" sorusuna mülakat işareti eklendi.`); };
  const submit = e => {
    e.preventDefault();
    if (!q.trim() || !a.trim()) { setErr("Soru ve cevap alanlarını doldur."); return; }
    const id = actions.addQuestion({t, f, q: q.trim(), a: a.trim()});
    if (asked) actions.markAsked(id, 1);
    onDone("Soru eklendi. Sadece sen görürsün; çalışma kartlarında da çıkacak.");
  };

  return (
    <form className="card addform" onSubmit={submit}>
      <div className="cardhead"><h2>Kendi sorunu ekle</h2><span className="muted sm">Sadece sen görürsün</span></div>
      <label className="lbl" htmlFor="nQ">Soru</label>
      <textarea id="nQ" className="field" rows={2} value={q} onChange={e => setQ(e.target.value)} placeholder="Mülakatta sana sorulan soru…" />
      {similar.length > 0 && (
        <div className="similar">
          <span className="lbl">Bunu mu demek istedin?</span>
          {similar.map(x => (
            <div key={x.id} className="simrow"><span className="grow">{x.q.split("\n")[0]}</span>
              <button type="button" className="btn white sm" onClick={() => useExisting(x)}>Bu soru, işaretle</button></div>
          ))}
          <p className="muted sm">Bankada zaten varsa yenisini eklemek yerine onu işaretle; böylece en çok sorulanlar doğru sayılır.</p>
        </div>
      )}
      <label className="lbl" htmlFor="nA">Cevap</label>
      <textarea id="nA" className="field" rows={4} value={a} onChange={e => setA(e.target.value)} placeholder="Kendi cevabın ya da notların…" />
      <div className="row wrap">
        <select className="select" value={t} onChange={e => setT(e.target.value)} aria-label="Konu">{Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="select" value={f} onChange={e => setF(+e.target.value)} aria-label="Sıklık">{[3, 2, 1].map(k => <option key={k} value={k}>{FREQ[k]}</option>)}</select>
        <label className="check"><input type="checkbox" checked={asked} onChange={e => setAsked(e.target.checked)} /> Bu soru bana mülakatta soruldu</label>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row"><button type="submit" className="btn pink">Ekle</button><button type="button" className="btn line" onClick={() => onDone("")}>Vazgeç</button></div>
    </form>
  );
}

function Row({q}) {
  const {S, actions, stats} = useApp();
  const [del, setDel] = useState(false);
  const st = stats.st(q.id);
  return (
    <details className="qrow">
      <summary>
        <span className={"dot s" + st} title={STATUS[st]} />
        <Stars f={q.f} />
        <span className="grow">{q.q.split("\n")[0]} <span className="muted sm">· {TOPICS[q.t]}</span></span>
        {q.mine && <span className="tagline">Kendi sorum</span>}
        {S.asked[q.id] > 0 && <span className="tag asked">{S.asked[q.id]} kez soruldu</span>}
      </summary>
      <div className="qbody">
        {q.q.includes("\n") && <QuestionText q={"\n" + q.q.split("\n").slice(1).join("\n")} />}
        <Rich text={q.a} />
        <div className="row wrap">
          <button type="button" className="btn line sm" onClick={() => actions.markAsked(q.id, 1)}>Bu soru bana mülakatta soruldu{S.asked[q.id] ? ` (${S.asked[q.id]})` : ""}</button>
          {S.asked[q.id] > 0 && <button type="button" className="linkbtn" onClick={() => actions.markAsked(q.id, -1)}>Geri al</button>}
          {q.mine && (del
            ? <><span>Bu soru silinsin mi?</span><button type="button" className="btn line sm danger" onClick={() => actions.deleteQuestion(q.id)}>Evet, sil</button><button type="button" className="linkbtn" onClick={() => setDel(false)}>Vazgeç</button></>
            : <button type="button" className="linkbtn" onClick={() => setDel(true)}>Bu soruyu sil</button>)}
        </div>
      </div>
    </details>
  );
}

export default function Bank() {
  const {Q, S, actions, stats} = useApp();
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState("");
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState("");
  const t = S.F.t, f = +(S.F.freq || 0), mode = params.get("f") || "all";

  const list = useMemo(() => {
    const s = term.trim().toLocaleLowerCase("tr");
    return Q.filter(q => (t === "all" || q.t === t) && (!f || q.f === f) &&
      (mode === "all" || (mode === "asked" ? S.asked[q.id] > 0 : mode === "mine" ? q.mine : stats.st(q.id) === 0)) &&
      (!s || (q.q + " " + q.a).toLocaleLowerCase("tr").includes(s)))
      .sort((a, b) => mode === "asked" ? (S.asked[b.id] - S.asked[a.id]) || b.f - a.f : (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.f - a.f);
  }, [Q, S, t, f, mode, term, stats]);

  const empty = mode === "asked" ? "Henüz işaretlediğin soru yok. Mülakattan sonra sorulan soruları \"Bu soru bana mülakatta soruldu\" ile işaretle; burada en çok sorulandan aza doğru birikir."
    : mode === "mine" ? "Henüz kendi sorun yok. \"Soru ekle\" ile ekleyebilirsin." : "Bu seçime uyan soru yok.";

  return (
    <div className="page narrow">
      <div className="row between"><h1 className="h1">Soru Bankası</h1>
        {!adding && <button type="button" className="btn pink sm" onClick={() => { setAdding(true); setMsg(""); }}>+ Soru ekle</button>}</div>
      {adding && <AddForm onDone={m => { setAdding(false); setMsg(m); }} />}
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="search"><Icon name="search" size={18} /><input type="search" value={term} onChange={e => setTerm(e.target.value)} placeholder="Soru ya da cevapta ara…" aria-label="Ara" /></div>
      <div className="row wrap">{[["all", "Tüm konular"], ...Object.entries(TOPICS)].map(([k, v]) => <button key={k} type="button" className={"chip" + (t === k ? " on" : "")} onClick={() => actions.setFilter({t: k})}>{v}</button>)}</div>
      <div className="row wrap">
        {FILTERS.map(([k, v]) => <button key={k} type="button" className={"chip sm" + (mode === k ? " on" : "")} onClick={() => setParams(k === "all" ? {} : {f: k})}>{v}</button>)}
        <select className="select push" value={f} onChange={e => actions.setFilter({freq: +e.target.value})} aria-label="Sıklık">
          <option value={0}>Tüm sıklıklar</option>{[3, 2, 1].map(k => <option key={k} value={k}>{FREQ[k]}</option>)}
        </select>
      </div>
      <div className="row between muted sm"><span>{list.length} soru</span>
        <span className="legend"><span className="dot s2" />Bildim <span className="dot s1" />Zorlandım <span className="dot s0" />Bilemedim</span></div>
      <div className="list">{list.length ? list.slice(0, 200).map(q => <Row key={q.id} q={q} />) : <p className="muted">{empty}</p>}</div>
      {list.length > 200 && <p className="muted sm">İlk 200 soru gösteriliyor; aramayla daralt.</p>}
    </div>
  );
}
