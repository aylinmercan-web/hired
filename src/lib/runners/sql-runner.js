let SEED = {types: {}, tables: {}};
export const setSeed = s => { SEED = s; schema = null; };

let enginePromise = null;
let schema = null;

function loadEngine() {
  if (enginePromise) return enginePromise;
  enginePromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = import.meta.env.BASE_URL + "lib/sql-asm.js";
    s.onload = () => window.initSqlJs ? window.initSqlJs().then(resolve, reject) : reject(new Error("initSqlJs yok"));
    s.onerror = () => reject(new Error("lib/sql-asm.js yüklenemedi"));
    document.head.appendChild(s);
  });
  enginePromise.catch(() => { enginePromise = null; });
  return enginePromise;
}

const sqlLiteral = v => v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";

function buildSchema() {
  return Object.entries(SEED.tables).map(([table, d]) =>
    `CREATE TABLE ${table} (${d.cols.map(c => c + " " + SEED.types[c]).join(", ")});\n` +
    d.rows.map(r => `INSERT INTO ${table} VALUES (${r.map(sqlLiteral).join(", ")});`).join("\n")
  ).join("\n");
}

const normRow = row => JSON.stringify(row.map(v => typeof v === "number" ? Math.round(v * 100) / 100 : v));

function compare(got, exp, ordered) {
  if (got.columns.length !== exp.columns.length)
    return `Beklenen ${exp.columns.length} sütun, senin sorgun ${got.columns.length} sütun döndürdü.`;
  if (got.values.length !== exp.values.length)
    return `Beklenen ${exp.values.length} satır, senin sorgun ${got.values.length} satır döndürdü.`;
  const g = got.values.map(normRow), x = exp.values.map(normRow);
  if (JSON.stringify(g.slice().sort()) !== JSON.stringify(x.slice().sort()))
    return "Satır sayısı doğru ama değerler farklı. Filtreni, JOIN'ini ve sütun sırasını kontrol et.";
  if (ordered && JSON.stringify(g) !== JSON.stringify(x))
    return "Değerler doğru ama sıralama farklı.";
  return "";
}

export async function runSQL(problem, query) {
  let SQL;
  try { SQL = await loadEngine(); } catch (e) { return {err: "SQL motoru yüklenemedi. Sayfayı yenileyip tekrar dene."}; }
  schema = schema || buildSchema();

  const run = q => {
    const db = new SQL.Database();
    try {
      db.run(schema);
      const r = db.exec(q);
      return r[r.length - 1] || {columns: [], values: []};
    } finally {
      db.close();
    }
  };

  let got;
  try { got = run(query); } catch (e) { return {err: "SQL hatası: " + e.message}; }
  const why = compare(got, run(problem.sol), problem.ordered);
  return {ok: !why, why, got};
}
