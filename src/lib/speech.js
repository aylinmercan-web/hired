import {useEffect, useState} from "react";

const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

const state = {supported: !!SR, listening: false, target: null, live: ""};
let rec = null;
let onFinal = null;
const subs = new Set();
const emit = () => subs.forEach(fn => fn({...state}));

export function startMic(target, handler) {
  if (!state.supported) return;
  if (rec) rec.stop();
  onFinal = handler;
  state.target = target;
  rec = new SR();
  rec.lang = "tr-TR";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onstart = () => { state.listening = true; emit(); };
  rec.onresult = e => {
    let live = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript;
      if (e.results[i].isFinal) { const t = text.trim(); if (t && onFinal) onFinal(t); }
      else live += text;
    }
    state.live = live; emit();
  };
  rec.onerror = e => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") { state.supported = false; emit(); }
  };
  rec.onend = () => { rec = null; state.listening = false; state.live = ""; emit(); };
  try { rec.start(); } catch (e) { rec = null; }
}

export function stopMic() { if (rec) rec.stop(); }

export const appendText = (prev, text) => (prev ? prev.replace(/\s*$/, " ") : "") + text;

export function useSpeech() {
  const [s, set] = useState({...state});
  useEffect(() => { subs.add(set); return () => { subs.delete(set); }; }, []);
  return s;
}
