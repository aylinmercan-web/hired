const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

let supported = !!SR;
let rec = null;
let target = null;
let listening = false;
const handlers = {};
let onUnavailable = () => {};

export const isSupported = () => supported;

export function onSpeech(name, fn) { handlers[name] = fn; }

export function onSpeechUnavailable(fn) { onUnavailable = fn; }

export const micBtn = name => {
  if (!supported) return "";
  const on = listening && target === name;
  return `<button class="mic" type="button" data-mic="${name}" aria-pressed="${on}">${on ? "Dinliyorum… durdur" : "Sesli cevapla"}</button><span class="live" id="live-${name}"></span>`;
};

function setLive(text) {
  const el = document.getElementById("live-" + target);
  if (el) el.textContent = text;
}

function updateButtons() {
  for (const b of document.querySelectorAll("[data-mic]")) {
    const on = listening && target === b.dataset.mic;
    b.textContent = on ? "Dinliyorum… durdur" : "Sesli cevapla";
    b.setAttribute("aria-pressed", on);
  }
}

function start(name) {
  target = name;
  rec = new SR();
  rec.lang = "tr-TR";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onstart = () => { listening = true; updateButtons(); };
  rec.onresult = e => {
    let live = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript;
      if (e.results[i].isFinal) {
        const t = text.trim();
        if (t && handlers[target]) handlers[target](t);
        setLive("");
      } else {
        live += text;
      }
    }
    if (live) setLive(live);
  };
  rec.onerror = e => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      supported = false;
      onUnavailable();
    }
  };
  rec.onend = () => { rec = null; listening = false; updateButtons(); };
  try { rec.start(); } catch (e) { rec = null; }
}

export function stopMic() { if (rec && listening) rec.stop(); }

export function appendText(prev, text) { return (prev ? prev.replace(/\s*$/, " ") : "") + text; }

export function initSpeech() {
  if (!supported) return;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-mic]");
    if (!b || !supported) return;
    if (listening) { stopMic(); return; }
    start(b.dataset.mic);
  });
}
