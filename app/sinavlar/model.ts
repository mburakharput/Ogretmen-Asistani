export type SharedPassage = {
  id: string;
  text: string;
};

export type Question = {
  id: string;
  subject: string;
  grade: number;
  program: string;
  outcome: string;

  // Yalnızca sorunun yönergesi ve soruya ait içerik.
  text: string;

  answer: string;
  rubric: string;
  points: number;
  source: string;
  approved: boolean;

  // Aynı metne bağlı sorularda aynı kimlik kullanılır.
  sharedPassage?: SharedPassage;

  // İçe aktarılan belgedeki soru numarası.
  // Yeni sınav çıktısının numarası bundan bağımsızdır.
  sourceQuestionNumber?: number;
};export type Requirement = { outcome: string; count: number };
export type Scenario = { id: string; title: string; source: string; subject: string; grade: number; program: string; requirements: Requirement[] };
export type Exam = { id: string; title: string; classId: string; date: string; year: string; term: string; number: string; duration: number; scenario: Scenario; questions: Question[]; createdAt: string };
export type Store = { version: 1; questions: Question[]; scenarios: Scenario[]; exams: Exam[] };
export type Student = { id: string; first_name: string; last_name: string; student_no: string; class_id: string };
export const emptyStore = (): Store => ({ version: 1, questions: [], scenarios: [], exams: [] });
export function questionErrors(q: Question): string[] {
  const errors: string[] = [];
  if (![q.id,q.subject,q.program,q.outcome,q.text,q.answer,q.rubric,q.source].every(v => typeof v === 'string' && v.trim())) errors.push('Soru, cevap, ölçüt, kaynak ve kazanım alanlarını doldur.');
  if (!Number.isInteger(q.grade) || q.grade < 5 || q.grade > 8) errors.push('Sınıf seviyesi 5–8 olmalı.');
  if (!Number.isInteger(q.points) || q.points < 1 || q.points > 100) errors.push('Bu sürümde soru puanı 1–100 arasında tam sayı olmalı.');
  return errors;
}
export function scenarioErrors(s: Scenario): string[] {
  const errors: string[] = [];
  if (![s.id,s.title,s.source,s.subject,s.program].every(v => typeof v === 'string' && v.trim())) errors.push('Senaryo başlığı, kaynak, ders ve program sürümünü doldur.');
  if (!Number.isInteger(s.grade) || s.grade < 5 || s.grade > 8) errors.push('Geçerli sınıf seviyesi seç.');
  if (!Array.isArray(s.requirements) || !s.requirements.length || s.requirements.some(r => !r.outcome?.trim() || !Number.isInteger(r.count) || r.count < 1 || r.count > 100)) errors.push('Kazanım ve soru adetleri geçersiz.');
  if (new Set(s.requirements.map(r => r.outcome)).size !== s.requirements.length) errors.push('Aynı kazanımı tek satırda belirt.');
  return errors;
}
export function candidates(pool: Question[], s: Scenario, outcome: string) {
  return pool.filter(q => q.approved && !questionErrors(q).length && q.subject === s.subject && q.grade === s.grade && q.program === s.program && q.outcome === outcome);
}
export function examErrors(questions: Question[], s: Scenario) {
  const errors = scenarioErrors(s);
  for (const r of s.requirements) if (questions.filter(q => q.outcome === r.outcome).length !== r.count) errors.push(`${r.outcome}: ${r.count} soru gerekli.`);
  if (new Set(questions.map(q => q.id)).size !== questions.length) errors.push('Aynı soru tekrar seçilmiş.');
  for (const q of questions) if (!candidates([q],s,q.outcome).length || !s.requirements.some(r => r.outcome === q.outcome)) errors.push('Uygun olmayan veya onaysız soru var.');
  if (questions.reduce((n,q) => n + q.points,0) !== 100) errors.push('Toplam puan 100 olmalı. Soru puanlarını havuzda düzenle.');
  return [...new Set(errors)];
}
export function selectQuestions(pool: Question[], s: Scenario) {
  return s.requirements.flatMap(r => candidates(pool,s,r.outcome).slice(0,r.count)).map(q => ({...q}));
}
export function parseRequirements(text: string): Requirement[] {
  return text.split('\n').filter(line => line.trim()).map(line => {
    const split = line.lastIndexOf('=');
    return { outcome: line.slice(0,split).trim(), count: split < 0 ? NaN : Number(line.slice(split+1).trim()) };
  });
}
export function decodeStore(raw: string): Store {
  const data = JSON.parse(raw) as Store;
  if (data.version !== 1 || !Array.isArray(data.questions) || !Array.isArray(data.scenarios) || !Array.isArray(data.exams)) throw new Error('Yedek dosyasının biçimi geçersiz.');
  if (data.questions.length > 10000 || data.scenarios.length > 1000 || data.exams.length > 1000) throw new Error('Dosya bu sürümün kapasitesini aşıyor.');
  for (const q of data.questions) {
  if (
    !q ||
    typeof q.id !== "string" ||
    !q.id.trim() ||
    typeof q.text !== "string" ||
    !q.text.trim() ||
    typeof q.subject !== "string" ||
    typeof q.program !== "string" ||
    typeof q.outcome !== "string" ||
    typeof q.answer !== "string" ||
    typeof q.rubric !== "string" ||
    typeof q.source !== "string" ||
    !Number.isInteger(q.grade) ||
    q.grade < 5 ||
    q.grade > 8 ||
    !Number.isInteger(q.points) ||
    q.points < 0 ||
    q.points > 100 ||
    typeof q.approved !== "boolean" ||
    (q.approved && questionErrors(q).length > 0)
  ) {
    throw new Error("Yedekte geçersiz soru var.");
  }
}
  for (const s of data.scenarios) if (scenarioErrors(s).length) throw new Error('Yedekte geçersiz senaryo var.');
  for (const list of [data.questions,data.scenarios,data.exams]) if (new Set(list.map(item => item.id)).size !== list.length) throw new Error('Yedekte yinelenen kimlik var.');
  for (const e of data.exams) if (!e.id || !e.title || !e.classId || !Array.isArray(e.questions) || examErrors(e.questions,e.scenario).length) throw new Error('Yedekte geçersiz sınav var.');
  return data;
}
