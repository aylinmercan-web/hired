const TIMEOUT_MS = 3000;

const harness = fnName => `
;const __eq = (a, b) => {
  if (a === b) return true;
  if (typeof a === "number" && typeof b === "number") return Number.isNaN(a) && Number.isNaN(b);
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && __eq(a[k], b[k]));
};
const __show = v => {
  try { return v === undefined ? "undefined" : typeof v === "function" ? "[fonksiyon]" : JSON.stringify(v); }
  catch (e) { return String(v); }
};
self.onmessage = e => {
  const fn = typeof ${fnName} === "function" ? ${fnName} : null;
  if (!fn) { postMessage({err: "${fnName} adında bir fonksiyon bulunamadı. Fonksiyonun adını değiştirme."}); return; }
  postMessage({out: e.data.map(t => {
    try { const r = fn(...structuredClone(t[0])); return {ok: __eq(r, t[1]), got: __show(r)}; }
    catch (err) { return {ok: false, got: "Hata: " + (err && err.message || err)}; }
  })});
};`;

export function runJS(problem, code) {
  return new Promise(resolve => {
    let worker, url, done = false;

    const finish = result => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (worker) worker.terminate();
      if (url) URL.revokeObjectURL(url);
      resolve(result);
    };

    const timer = setTimeout(
      () => finish({err: "Süre aşıldı: kod 3 saniyede bitmedi. Sonsuz döngü olabilir."}),
      TIMEOUT_MS
    );

    try {
      url = URL.createObjectURL(new Blob([code + "\n" + harness(problem.fn)], {type: "text/javascript"}));
      worker = new Worker(url);
      worker.onmessage = e => finish(e.data);
      worker.onerror = e => {
        e.preventDefault();
        finish({err: (e.message || "Kod çalıştırılamadı").replace(/^Uncaught /, "")});
      };
      worker.postMessage(problem.tests);
    } catch (e) {
      finish({err: "Kod bu tarayıcıda çalıştırılamadı."});
    }
  });
}
