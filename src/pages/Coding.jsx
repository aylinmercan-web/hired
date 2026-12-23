import {useState} from "react";
import {useApp} from "../context/AppContext.jsx";
import {LANGS} from "../lib/data.js";
import {showVal} from "../lib/format.js";
import {runJS} from "../lib/runners/js-runner.js";
import {runSQL} from "../lib/runners/sql-runner.js";
import {Icon, Rich, Stars, Topic, inlineCode} from "../components/ui.jsx";

const LANG_NOTE = {
  js: "Kodun sayfada çalıştırılıp testlerle kontrol edilir.",
  sql: "Sorgun örnek bir veritabanında (SQLite) çalıştırılıp doğru sonuçla karşılaştırılır.",
  java: "Java tarayıcıda çalışmadığı için kodunu örnek çözümle kendin karşılaştırırsın."
};
const STEPS = [
  ["Problemi kendi cümlenle yaz", "Girdi ne, çıktı ne, ne isteniyor?"],
  ["Örnekler ve uç durumlar", "Örnek girdi ve çıktılar; boş dizi, tek eleman, tekrar eden değerler…"],
  ["Yaklaşım: önce brute force, sonra daha iyisi", "İlk akla gelen çözüm ne, nasıl iyileştirilir?"],
  ["Zaman ve alan karmaşıklığı", "Örn. zaman O(n), alan O(n)"]
];
const RATINGS = ["Çözemedim", "Zorlandım", "Çözdüm"];
const DOT = ["s0", "s1", "s2"];

// Kept between visits to the tab
let VIEW = {lang: "js", open: null};

function ResultTable({res, max = 30}) {
  if (!res || !res.columns.length) return <p className="muted sm">Sorgu sonuç döndürmedi.</p>;
  const rows = res.values.slice(0, max);
  return (
    <>
      <div className="scroll"><table className="grid">
        <thead><tr>{res.columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v === null ? <i>NULL</i> : String(v)}</td>)}</tr>)}</tbody>
      </table></div>
      {res.values.length > rows.length && <p className="muted sm">İlk {rows.length} satır gösteriliyor (toplam {res.values.length}).</p>}
    </>
  );
}

function Result({p, r}) {
  if (r.busy) return <p className="muted sm">Çalışıyor…</p>;
  if (r.err) return <div className="runbox bad"><b>Hata</b><p className="pre">{r.err}</p></div>;
  if (p.lang === "sql") return (
    <div className={"runbox " + (r.ok ? "good" : "bad")}><b>{r.ok ? "Doğru sonuç" : "Henüz değil"}</b>
      {r.why && <p>{r.why}</p>}<span className="lbl">Senin sorgunun sonucu</span><ResultTable res={r.got} /></div>
  );
  const pass = r.out.filter(x => x.ok).length, all = pass === r.out.length;
  return (
    <div className={"runbox " + (all ? "good" : "bad")}>
      <b>{all ? "Tüm testler geçti" : `${pass} / ${r.out.length} test geçti`}</b>
      <ul className="tests">{r.out.map((x, i) => (
        <li key={i} className={x.ok ? "ok" : "no"}><span>{x.ok ? "Geçti" : "Kaldı"}</span>
          <code>{p.fn}({showVal(p.tests[i][0]).slice(1, -1)})</code>
          {!x.ok && <div>Beklenen: <code>{showVal(p.tests[i][1])}</code> · Senin sonucun: <code>{x.got}</code></div>}</li>
      ))}</ul>
    </div>
  );
}

function Problem({p, back}) {
  const {data, actions} = useApp();
  const c = actions.codeState(p.id);
  const [code, setCode] = useState(c.draft ?? p.starter);
  const [steps, setSteps] = useState([...c.steps]);
  const [res, setRes] = useState(null);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const canRun = p.lang !== "java";
  const done = steps.filter(x => x.trim()).length;
  const active = steps.findIndex(x => !x.trim());

  const run = async () => {
    if (res && res.busy) return;
    setRes({busy: true});
    const r = p.lang === "js" ? await runJS(p, code) : await runSQL(p, code);
    const ok = r.err ? false : p.lang === "js" ? r.out.every(x => x.ok) : r.ok;
    actions.updateCode(p.id, {tries: c.tries + 1, ...(ok && !c.solved ? {solved: true} : {})});
    setRes(r);
  };
  const onCode = v => { setCode(v); actions.updateCode(p.id, {draft: v}, {silent: true}); };
  const onStep = (i, v) => { const s = [...steps]; s[i] = v; setSteps(s); actions.updateCode(p.id, {steps: s}, {silent: true}); };
  const onTab = e => {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const t = e.target, a = t.selectionStart, b = t.selectionEnd, v = code.slice(0, a) + "  " + code.slice(b);
    onCode(v);
    requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = a + 2; });
  };

  return (
    <div className="page">
      <button type="button" className="linkbtn" onClick={back}>← Tüm problemler</button>
      <article className="kgrid">
        <div className="card kmain">
          <div className="row wrap"><Stars f={p.f} /><Topic>{LANGS[p.lang]}</Topic>{p.pattern && <span className="tag pat">{p.pattern}</span>}{c.solved && <span className="tag got">Çözüldü</span>}</div>
          <h1 className="h1">{p.title}</h1>
          <Rich text={p.desc} />
          {p.lang === "sql" && (
            <details className="tables"><summary>Tablolar ve örnek veri</summary>
              {Object.entries(data.seed.tables).map(([t, d]) => <div key={t}><span className="lbl"><code>{t}</code></span><ResultTable res={{columns: d.cols, values: d.rows}} max={20} /></div>)}
            </details>
          )}
          {p.steps && (
            <section className="ksteps" aria-label="Kodlamadan önce">
              <div className="cardhead"><h2>Kodlamadan önce</h2><span className="muted sm">{done} / 4 adım</span></div>
              <p className="muted sm">Mülakatta da önce düşünce yolunu anlatırsın. Adımları doldurmak zorunlu değil ama kodu yazmadan önce yapmak çözmeyi kolaylaştırır.</p>
              <ol>{STEPS.map(([t, ph], i) => {
                const ok = !!steps[i].trim();
                return (
                  <li key={i} className={"kstep" + (ok ? " done" : "") + (i === active ? " cur" : "")}>
                    <span className="kno" aria-hidden="true">{ok ? <Icon name="check" size={14} /> : i + 1}</span>
                    <div><label htmlFor={"kstep" + i}>{t}</label><textarea id={"kstep" + i} rows={2} placeholder={ph} value={steps[i]} onChange={e => onStep(i, e.target.value)} /></div>
                  </li>
                );
              })}</ol>
            </section>
          )}
          <label className="lbl" htmlFor="codeArea">{p.lang === "sql" ? "Sorgun" : "Kodun"}</label>
          <textarea id="codeArea" className="code" rows={12} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" value={code} onChange={e => onCode(e.target.value)} onKeyDown={onTab} />
          <div className="row wrap">
            {canRun && <button type="button" className="btn pink" disabled={res && res.busy} onClick={run}>{res && res.busy ? "Çalışıyor…" : "Çalıştır"}</button>}
            <button type="button" className="btn line" onClick={() => setHint(!hint)}>{hint ? "İpucunu gizle" : "İpucu"}</button>
            <button type="button" className="btn line" onClick={() => setSol(!sol)}>{sol ? "Çözümü gizle" : "Çözümü göster"}</button>
            <button type="button" className="linkbtn" onClick={() => { onCode(p.starter); setRes(null); }}>Başa al</button>
          </div>
          {hint && <div className="hintbox"><span className="lbl">İpucu</span><p>{inlineCode(p.hint)}</p></div>}
        </div>
        <aside className="card kside">
          <div aria-live="polite">{res ? <Result p={p} r={res} /> : <p className="muted sm">{canRun ? "Çalıştır'a bastığında sonuçlar burada görünecek." : "Kodunu yazdıktan sonra örnek çözümle karşılaştır."}</p>}</div>
          {sol && <div><span className="lbl">Örnek çözüm</span><pre><code>{p.sol}</code></pre></div>}
          <span className="lbl">Bu problemi nasıl çözdün?</span>
          <div className="krate" role="group" aria-label="Bu problemi nasıl çözdün?">
            {RATINGS.map((t, i) => <button key={t} type="button" className={"kr k" + i + (c.rating === i ? " on" : "")} aria-pressed={c.rating === i} onClick={() => actions.updateCode(p.id, {rating: i, solved: i === 2})}>{t}</button>)}
          </div>
        </aside>
      </article>
    </div>
  );
}

export default function Coding() {
  const {data, actions} = useApp();
  const [, force] = useState(0);
  const set = patch => { VIEW = {...VIEW, ...patch}; force(x => x + 1); window.scrollTo(0, 0); };
  const open = VIEW.open && data.code.find(c => c.id === VIEW.open);
  if (open) return <Problem key={open.id} p={open} back={() => set({open: null})} />;

  const list = data.code.filter(c => c.lang === VIEW.lang).sort((a, b) => b.f - a.f);
  const solved = list.filter(c => actions.codeState(c.id).solved).length;
  return (
    <div className="page narrow">
      <h1 className="h1">Kodlama</h1>
      <div className="row">{Object.entries(LANGS).map(([k, v]) => <button key={k} type="button" className={"chip" + (VIEW.lang === k ? " on" : "")} onClick={() => set({lang: k})}>{v}</button>)}</div>
      <p className="muted">{solved} / {list.length} problem çözüldü. {LANG_NOTE[VIEW.lang]}</p>
      <div className="list">
        {list.map(c => {
          const st = actions.codeState(c.id);
          return (
            <button key={c.id} type="button" className="prow" onClick={() => set({open: c.id})}>
              <span className={"dot " + (st.rating === null ? "" : DOT[st.rating])} /><Stars f={c.f} /><span className="grow">{c.title}</span>
              {c.pattern && <span className="tag pat">{c.pattern}</span>}{st.solved && <span className="tag got">Çözüldü</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
