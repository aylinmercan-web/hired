export const mmss = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
};

export const showVal = v => { try { return v === undefined ? "undefined" : JSON.stringify(v); } catch (e) { return String(v); } };

export const dayKey = (d = new Date()) => {
  const z = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

export function greeting(h = new Date().getHours()) {
  if (h >= 5 && h < 12) return "Günaydın";
  if (h >= 12 && h < 18) return "İyi günler";
  if (h >= 18 && h < 23) return "İyi akşamlar";
  return "İyi geceler";
}

export function streak(days) {
  let n = 0;
  const d = new Date();
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Simple word-overlap similarity for "did you mean" suggestions
const STOP = new Set("ve ile bir bu ne nedir nasıl mi mı mu mü da de için ki olarak arasındaki farkı fark hangi neden".split(" "));
export const words = s => s.toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü@#+.]+/gi, " ").split(" ").filter(w => w.length > 1 && !STOP.has(w));
export function similarity(a, b) {
  const A = new Set(words(a)), B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / Math.min(A.size, B.size);
}
