import {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from "react";
import {loadData} from "../lib/data.js";
import {applyRating, status} from "../lib/srs.js";
import {setSeed} from "../lib/runners/sql-runner.js";
import {dayKey} from "../lib/format.js";

// Same key as the old app, so existing progress carries over.
const KEY = "mulakat-kartlari-v1";

const empty = () => ({
  n: 0, c: {}, asked: {}, custom: [], gone: [], sims: [], code: {},
  F: {t: "all", s: 0}, days: {}, name: "", tourDone: false, prep: null
});

function read() {
  const S = empty();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) Object.assign(S, JSON.parse(raw));
  } catch (e) { /* storage blocked */ }
  S.F = Object.assign({t: "all", s: 0}, S.F || {});
  S.days = S.days || {};
  // Without accounts yet, "entered" decides landing page vs app. People with progress go straight in.
  if (S.entered === undefined) S.entered = S.n > 0;
  return S;
}

const AppContext = createContext(null);

export function AppProvider({children}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const S = useRef(read()).current;
  const [version, setVersion] = useState(0);

  useEffect(() => {
    loadData().then(d => { setSeed(d.seed); setData(d); }).catch(e => setError(e.message));
  }, []);

  const commit = useCallback(() => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    setVersion(v => v + 1);
  }, [S]);

  const Q = useMemo(() => {
    if (!data) return [];
    const mine = S.custom.filter(x => !S.gone.includes(x.id)).map(x => ({...x, mine: true}));
    return [...data.base, ...mine];
  }, [data, version, S]);

  const bumpDay = () => { const k = dayKey(); S.days[k] = (S.days[k] || 0) + 1; };

  const actions = useMemo(() => ({
    rate(q, r) { applyRating(S, q, r); bumpDay(); commit(); },
    rateMany(pairs) { pairs.forEach(([q, r]) => { applyRating(S, q, r); bumpDay(); }); commit(); },
    markAsked(id, delta) {
      S.asked[id] = Math.max(0, (S.asked[id] || 0) + delta);
      if (!S.asked[id]) delete S.asked[id];
      commit();
    },
    addQuestion({t, f, q, a}) {
      const id = "u-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      S.custom.push({id, t, f, q, a});
      commit();
      return id;
    },
    deleteQuestion(id) {
      S.custom = S.custom.filter(x => x.id !== id);
      S.gone.push(id);
      delete S.c[id]; delete S.asked[id];
      commit();
    },
    codeState(id) {
      const c = S.code[id] || (S.code[id] = {draft: null, solved: false, tries: 0});
      if (!Array.isArray(c.steps)) c.steps = ["", "", "", ""];
      if (c.rating === undefined) c.rating = c.solved ? 2 : null;
      return c;
    },
    updateCode(id, patch, {silent = false} = {}) {
      const c = actions.codeState(id);
      Object.assign(c, patch);
      if (patch.rating !== undefined && patch.rating !== null) bumpDay();
      if (silent) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
      else commit();
    },
    recordSim(sim) { S.sims.unshift({at: Date.now(), ...sim}); S.sims = S.sims.slice(0, 20); commit(); },
    resetProgress() { S.n = 0; S.c = {}; S.days = {}; commit(); },
    setName(name) { S.name = name.trim().slice(0, 30); commit(); },
    setTourDone(v = true) { S.tourDone = v; commit(); },
    setFilter(F) { S.F = {...S.F, ...F}; commit(); },
    savePrep(prep) { S.prep = prep; commit(); },
    // Demo sign-in until the backend exists: nothing is checked, the password is never stored.
    enter(name, email) { if (name) S.name = name.trim().slice(0, 30); if (email) S.email = email.trim(); S.entered = true; commit(); },
    leave() { S.entered = false; commit(); }
  }), [S, commit]);

  const stats = useMemo(() => {
    const st = id => status(S, id);
    return {st};
  }, [S, version]);

  const value = {data, error, Q, S, version, actions, stats};
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
