import {FREQ, TOPICS} from "../lib/data.js";
import {startMic, stopMic, useSpeech, appendText} from "../lib/speech.js";

export function Stars({f, size}) {
  return (
    <span className="stars" role="img" aria-label={`Sıklık: ${FREQ[f]}`} title={FREQ[f]} style={size ? {fontSize: size} : undefined}>
      <b>{"★".repeat(f)}</b>{"★".repeat(3 - f)}
    </span>
  );
}

export const Topic = ({t, children}) => <span className="topic">{children || TOPICS[t] || t}</span>;

export const Kbd = ({children, dark}) => <kbd className={dark ? "dark" : ""}>{children}</kbd>;

export const Icon = ({name, size = 22}) => {
  const P = {
    pratik: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 10h8M8 14h5" /></>,
    mulakat: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
    kodlama: <path d="M9 8l-4 4 4 4M15 8l4 4-4 4" />,
    sorular: <path d="M4 6h16M4 12h16M4 18h10" />,
    ilerleme: <path d="M5 20V11M12 20V5M19 20v-6" />,
    flame: <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3 2-1-2.5-1-5 0-7z" />,
    retry: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
    check: <path d="M5 12l5 5 9-10" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
    cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === "check" ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>;
};

export function Mark({size = 34}) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" rx="26" fill="#1a3d63" />
      <rect x="30" y="28" width="15" height="64" rx="3" fill="#fff" />
      <rect x="66" y="28" width="15" height="64" rx="3" fill="#fff" />
      <rect x="30" y="53" width="51" height="13" fill="#fff" />
      <rect x="87" y="83" width="18" height="9" rx="2" fill="#ff5c8a" />
    </svg>
  );
}

export const Logo = ({size = 20}) => <span className="logo" style={{fontSize: size}}>Hired<span className="cur">_</span></span>;

// Text answer box with an optional microphone; value lives in the parent.
export function AnswerBox({id, value, onChange, rows = 3, placeholder, label}) {
  const sp = useSpeech();
  const on = sp.listening && sp.target === id;
  const toggle = () => {
    if (on) { stopMic(); return; }
    let cur = value;
    startMic(id, t => { cur = appendText(cur, t); onChange(cur); });
  };
  return (
    <div className="answer">
      {label && <label className="lbl" htmlFor={id}>{label}</label>}
      <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
      {sp.supported && (
        <div className="row">
          <button type="button" className={"btn line sm" + (on ? " on" : "")} aria-pressed={on} onClick={toggle}>
            <Icon name="mulakat" size={18} /> {on ? "Dinliyorum… durdur" : "Sesli cevapla"}
          </button>
          {on && sp.live && <span className="live">{sp.live}</span>}
        </div>
      )}
    </div>
  );
}

// Renders answer text: ``` blocks become code, `x` becomes inline code.
export function Rich({text}) {
  const parts = String(text || "").split("```");
  return (
    <div className="rich">
      {parts.map((p, i) => i % 2
        ? <pre key={i}><code>{p.replace(/^\n|\n$/g, "")}</code></pre>
        : p.replace(/^\n|\n$/g, "").split("\n").map((line, j) => <p key={i + "-" + j}>{inlineCode(line)}</p>))}
    </div>
  );
}

export function inlineCode(s) {
  return String(s).split(/(`[^`]+`)/g).map((x, i) => x.startsWith("`") && x.endsWith("`") && x.length > 1
    ? <code key={i}>{x.slice(1, -1)}</code> : x);
}

export function QuestionText({q}) {
  const [head, ...rest] = q.split("\n");
  return <>{inlineCode(head)}{rest.length > 0 && <pre><code>{rest.join("\n")}</code></pre>}</>;
}
