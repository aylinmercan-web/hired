// Technologies we look for in job posts and CVs.
// topic: which bank topic covers it; terms: what to search in question texts; null topic = no questions yet.
export const SKILLS = [
  {name: "Java", re: /\bjava\b(?!\s*script)/i, topic: "java"},
  {name: "Spring Boot", re: /spring/i, topic: "java", terms: ["spring", "bean", "@transactional", "jpa", "hibernate"]},
  {name: "JavaScript", re: /javascript|\bjs\b|ecmascript/i, topic: "js"},
  {name: "TypeScript", re: /typescript|\bts\b/i, topic: null},
  {name: "React", re: /react(?!\s*native)/i, topic: "react"},
  {name: "Node.js", re: /node(\.js|js)?\b|express/i, topic: "node"},
  {name: "HTML/CSS", re: /\bhtml|\bcss|tailwind|sass|scss/i, topic: "web"},
  {name: "SQL", re: /\bsql\b|veritaban|database/i, topic: "sql"},
  {name: "PostgreSQL", re: /postgre/i, topic: "sql", terms: ["postgre", "index", "join"]},
  {name: "MySQL", re: /mysql/i, topic: "sql"},
  {name: "REST API", re: /\brest\b|restful|\bapi\b/i, topic: "java", terms: ["rest", "http", "endpoint", "status", "api"]},
  {name: "Git/GitHub", re: /\bgit\b|github|gitlab|versiyon kontrol/i, topic: "git"},
  {name: "Mikroservis", re: /mikroservis|microservice/i, topic: "java", terms: ["microservice", "mikroservis", "monolit", "cqrs"]},
  {name: "OOP / SOLID", re: /\boop\b|nesne yönelimli|solid|clean code|design pattern/i, topic: "java", terms: ["polymorphism", "inheritance", "kalıtım", "abstract", "interface", "solid", "pattern"]},
  {name: "JWT / güvenlik", re: /jwt|oauth|authentication|kimlik doğrulama|security/i, topic: "node", terms: ["jwt", "token", "auth", "güvenlik", "cors"]},
  {name: "Docker", re: /docker|container/i, topic: null},
  {name: "Kubernetes", re: /kubernetes|\bk8s\b/i, topic: null},
  {name: "Bulut (AWS / Azure / GCP)", re: /\baws\b|azure|\bgcp\b|google cloud|bulut/i, topic: null},
  {name: "CI/CD", re: /ci\/cd|\bci\b|jenkins|github actions|pipeline/i, topic: "git", terms: ["ci", "actions", "pipeline"]},
  {name: "Kafka", re: /kafka|rabbitmq|message queue|mesaj kuyru/i, topic: null},
  {name: "Redis", re: /redis|cache/i, topic: null},
  {name: "Python", re: /python|django|flask|fastapi/i, topic: null},
  {name: "C# / .NET", re: /c#|\.net|dotnet/i, topic: null},
  {name: "Agile / Scrum", re: /agile|scrum|kanban|jira/i, topic: "davranis", terms: ["takım", "öncelik", "ekip", "geri bildirim"]},
  {name: "İletişim ve takım çalışması", re: /iletişim|takım çalışma|team player|ekip çalışma|communication/i, topic: "davranis"}
];

export const findSkills = text => SKILLS.filter(s => s.re.test(text || ""));

// Questions for a skill: topic questions, narrowed by search terms when given.
export function questionsFor(skill, Q) {
  if (!skill.topic) return [];
  const inTopic = Q.filter(q => q.t === skill.topic);
  if (!skill.terms) return inTopic;
  const hits = Q.filter(q => skill.terms.some(t => (q.q + " " + q.a).toLocaleLowerCase("tr").includes(t)));
  return hits.length ? hits : inTopic;
}
