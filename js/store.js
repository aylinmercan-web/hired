import {BASE} from "./data.js";

const KEY = "mulakat-kartlari-v1";

export const S = {n: 0, c: {}, asked: {}, custom: [], gone: [], sims: [], code: {}, F: {t: "all", s: 0}};
export const Q = [];
export let canSave = true;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) Object.assign(S, JSON.parse(raw));
  } catch (e) {
    canSave = false;
  }
  normalize();
  rebuild();
}

function normalize() {
  S.c = S.c || {}; S.asked = S.asked || {}; S.custom = S.custom || []; S.gone = S.gone || [];
  S.sims = S.sims || []; S.code = S.code || {}; S.n = S.n || 0;
  S.F = Object.assign({t: "all", s: 0}, S.F || {});
  if (S.F.f === -1) S.F.s = 3;
  delete S.F.f;
}

export function rebuild() {
  const mine = S.custom.filter(x => !S.gone.includes(x.id)).map(x => ({...x, mine: true}));
  Q.length = 0;
  Q.push(...BASE, ...mine);
}

export function save() {
  if (!canSave) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; }
}

export function markAsked(id, delta) {
  S.asked[id] = Math.max(0, (S.asked[id] || 0) + delta);
  if (!S.asked[id]) delete S.asked[id];
  save();
}

export function addQuestion({t, f, q, a, asked}) {
  const id = "u-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  S.custom.push({id, t, f, q, a});
  if (asked) S.asked[id] = 1;
  save(); rebuild();
  return id;
}

export function deleteQuestion(id) {
  S.custom = S.custom.filter(x => x.id !== id);
  S.gone.push(id);
  delete S.c[id]; delete S.asked[id];
  save(); rebuild();
}

export const codeState = id => {
  const c = S.code[id] || (S.code[id] = {draft: null, solved: false, tries: 0});
  if (!Array.isArray(c.steps)) c.steps = ["", "", "", ""];
  if (c.rating === undefined) c.rating = c.solved ? 2 : null;
  return c;
};

export function resetProgress() {
  S.n = 0; S.c = {};
  save();
}

export function recordSim(sim) {
  S.sims.unshift({at: Date.now(), ...sim});
  S.sims = S.sims.slice(0, 20);
  save();
}
