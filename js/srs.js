export const INTERVALS = [2, 5, 12, 30, 70, 150];
export const FREQ_MULTIPLIER = {3: 1, 2: 1.4, 1: 2};
export const NEW_WEIGHT = {3: 9, 2: 3, 1: 1};
export const ASKED_WEIGHT = 20;

export const RATING = {WRONG: 0, HARD: 1, KNOWN: 2};

export const isLearned = (S, id) => { const c = S.c[id]; return !!c && c.b >= 2; };

export function status(S, id) {
  const c = S.c[id];
  if (!c) return -1;
  if (isLearned(S, id)) return 2;
  return c.s === 0 ? 0 : 1;
}

export function filterPool(Q, S) {
  const {t, f, s} = S.F;
  return Q.filter(q =>
    (t === "all" || q.t === t) &&
    (!f || (f === -1 ? S.asked[q.id] > 0 : q.f === f)) &&
    (!s || (s === 1 ? q.not : q.mine))
  );
}

export function applyRating(S, q, r) {
  const c = S.c[q.id] || {b: 0, d: 0, s: -1, k: 0};
  const m = FREQ_MULTIPLIER[q.f];
  if (r === RATING.WRONG) {
    c.b = 0;
    c.d = S.n + 3;
  } else if (r === RATING.HARD) {
    c.d = S.n + Math.max(4, Math.round(INTERVALS[c.b] * 0.6 * m));
  } else {
    c.b = Math.min(c.b + 1, INTERVALS.length - 1);
    c.d = S.n + Math.round(INTERVALS[c.b] * m);
  }
  c.s = r; c.k++;
  S.c[q.id] = c;
  S.n++;
}

export function weightedIndex(weights, rand = Math.random) {
  let r = rand() * weights.reduce((sum, w) => sum + w, 0);
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

export function pick(list, S, curId = null, rand = Math.random) {
  if (!list.length) return null;
  const notCur = list.filter(q => q.id !== curId);
  const base = notCur.length ? notCur : list;

  const due = base.filter(q => S.c[q.id] && S.c[q.id].d <= S.n);
  if (due.length) return due.sort((a, b) => S.c[a.id].d - S.c[b.id].d || b.f - a.f)[0];

  const unseen = base.filter(q => !S.c[q.id]);
  if (unseen.length) {
    const weights = unseen.map(q => S.asked[q.id] ? ASKED_WEIGHT : NEW_WEIGHT[q.f]);
    return unseen[weightedIndex(weights, rand)];
  }

  return base.slice().sort((a, b) => S.c[a.id].d - S.c[b.id].d)[0];
}

export function pickForInterview(list, S, count, rand = Math.random) {
  const items = list.map(q => ({
    q,
    w: ({3: 6, 2: 3, 1: 1})[q.f] *
       (status(S, q.id) === 0 ? 3 : 1) *
       (S.asked[q.id] ? 3 : 1) *
       (isLearned(S, q.id) ? 0.5 : 1)
  }));
  const out = [];
  while (out.length < count && items.length) {
    const k = weightedIndex(items.map(x => x.w), rand);
    out.push(items[k].q);
    items.splice(k, 1);
  }
  return out;
}
