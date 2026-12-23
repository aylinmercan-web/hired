export const TOPICS = {js: "JavaScript", react: "React", java: "Java", sql: "SQL", node: "Node.js", web: "HTML/CSS", git: "Git/GitHub", davranis: "Davranışsal"};
export const FREQ = {3: "Mutlaka çıkar", 2: "Sık çıkar", 1: "Ara sıra"};
export const LANGS = {js: "JavaScript", java: "Java", sql: "SQL"};

export const BASE = [];
export const CODE = [];
export const SEED = {types: {}, tables: {}};

async function getJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path} yüklenemedi (${res.status})`);
  return res.json();
}

export async function loadData() {
  const [questions, code, seed] = await Promise.all([
    getJSON("data/questions.json"),
    getJSON("data/code.json"),
    getJSON("data/seed.json")
  ]);
  BASE.push(...questions.map(x => ({id: x.id, t: x.topic, f: x.freq, q: x.question, a: x.answer, not: !!x.fromNotes})));
  CODE.push(...code.map(({freq, ...rest}) => ({...rest, f: freq})));
  Object.assign(SEED, seed);
}
