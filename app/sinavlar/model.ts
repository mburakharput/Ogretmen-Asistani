import {keepPassageQuestionsTogether} from './question-order';
import {validPunctuationQuestion} from './punctuation-target';
import type { PlanAssessment } from "../planlama/plan-scope";
import {readingTextError,type ReadingText} from "./reading-bank";
import { gradeErrors, type ExamGrades } from "./exam-grades";
import type { QuestionImage, QuestionLayout } from "./question-layout";
import { validQuestionImage } from "./question-layout";
import {validVisualQuestion} from './reviewed-visual-questions';
import { crossword, puzzleError } from "./question-puzzle";
import { paperTaskEligible, archivedPaperTaskEligible, taskBindings } from "./question-task-adaptation";
import type {GenerationReview} from './reading-generation-pipeline';
import {compatibleReadingStimuli,selectCompatibleReadingQuestions} from './reading-stimulus-compatibility';
export type SharedPassage = {
  image?: QuestionImage;
  imagePosition?: "side" | "right" | "above" | "below";
  textColumns?: 1 | 2;
  imageWidth?: number;
  id: string;
  text: string;
};

export type Question = {
  id: string;
  subject: string;
  grade: number;
  program: string;
  outcome: string;
  skillIds?: string[];
  questionType?: string;
  expectedAnswerFormat?: string;
  name?: string;
  taskTemplateIds?: string[];
  questionVariationId?: import("./question-variations").QuestionVariationId;
  adaptation?: { version: "2026-10-10" | "approved-pattern-migration-2026-10-17"; adaptedAt: string; previousQuestion: Question };
  readingTextId?: string;
  pedagogicalReview?: { status: "reviewed" | "needs-revision"; reason: string; reviewedAt: string };
  generationReview?: GenerationReview;
  reviewedTarget?: {repeatGroup:string;sourceText:string};
  punctuationTarget?: import('./punctuation-target').PunctuationTarget;
  visualTarget?: {textId:string;taskId:string;candidateId:string;repeatGroup:string;sourceText:string;imageId:string;imageSrc:string};
  directTarget?: {targetId:string;direction:string;repeatGroup:string;sourceText:string;evidence:string;start:number;end:number};
  generationModel?: string;
  readingTaskPacket?: {candidateId:string;version:string;sourceText:string};
  characterEffect?: {record:import('./reading-evidence-records').CharacterEffectEvidence;forms:import('./character-effect-questions').CharacterEffectForms;mode:import('./character-effect-questions').CharacterEffectQuestionMode;sourceText:string;relationChecked:boolean};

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
  images?: QuestionImage[];
  layout?: QuestionLayout;
};export type Requirement = { outcome: string; count: number };
export type Scenario = { id: string; title: string; source: string; subject: string; grade: number; program: string; requirements: Requirement[] };
export type Exam = { planAssessment?: PlanAssessment; grades?: ExamGrades; id: string; title: string; classId: string; date: string; year: string; term: string; number: string; duration: number; scenario: Scenario; questions: Question[]; createdAt: string };
export type Store = { removedQuestions?: {question: Question; reason: string; removedAt: string}[]; passages?:ReadingText[]; version: 1; questions: Question[]; scenarios: Scenario[]; exams: Exam[] };
export type Student = { id: string; first_name: string; last_name: string; student_no: string; class_id: string };
export const emptyStore = (): Store => ({ version: 1, questions: [], scenarios: [], exams: [], passages:[] });
export function questionErrors(q: Question): string[] {
  const errors: string[] = [];
  if(q.punctuationTarget&&!validPunctuationQuestion(q))errors.push('Noktalama sorusunun kaynak bölümü veya soru biçimi değişmiş; yeniden inceleyin.');
  if(q.visualTarget&&!validVisualQuestion(q))errors.push('Görsel soru kaydı veya görsel değişmiş; yeniden inceleyin.');
  if(q.reviewedTarget&&(!q.reviewedTarget.repeatGroup||typeof q.reviewedTarget.sourceText!=='string'||q.reviewedTarget.sourceText!==q.sharedPassage?.text))errors.push('İncelenmiş soru hedefinin kaynağı değişmiş; yeniden inceleyin.');
  if(q.directTarget){
    const t=q.directTarget;
    if(!t.targetId||!t.repeatGroup||!['standard','explanation-to-concept','concept-to-explanation'].includes(t.direction)||t.sourceText!==q.sharedPassage?.text||!Number.isInteger(t.start)||!Number.isInteger(t.end)||t.start<0||t.end<=t.start||typeof t.sourceText!=='string'||t.end>t.sourceText.length||t.sourceText.slice(t.start,t.end)!==t.evidence)errors.push('Sorunun hedef ve kaynak dayanağı değişmiş; yeniden inceleyin.');
  }
  if (q.taskTemplateIds !== undefined && (!Array.isArray(q.taskTemplateIds) || !q.taskTemplateIds.length || q.taskTemplateIds.some(id=>typeof id!=="string") || new Set(q.taskTemplateIds).size!==q.taskTemplateIds.length || taskBindings(q).some(item=>!item) || taskBindings(q).some(item=>!q.skillIds?.includes(item!.layer==="pilot"?item!.template.pilotSkillId:item!.template.skillId)))) errors.push("Kurgu ve alt beceri eşleşmesini kontrol et.");
  if (![q.id,q.subject,q.program,q.outcome,q.text,q.answer,q.rubric,q.source].every(v => typeof v === 'string' && v.trim())) errors.push('Soru, cevap, ölçüt, kaynak ve kazanım alanlarını doldur.');
  if (!Number.isInteger(q.grade) || q.grade < 5 || q.grade > 8) errors.push('Sınıf seviyesi 5–8 olmalı.');
  if (!Number.isInteger(q.points) || q.points < 1 || q.points > 100) errors.push('Bu sürümde soru puanı 1–100 arasında tam sayı olmalı.');
  if (q.sharedPassage && (typeof q.sharedPassage.id !== 'string' || !q.sharedPassage.id.trim() || typeof q.sharedPassage.text !== 'string' || !q.sharedPassage.text.trim() || (q.sharedPassage.image && !validQuestionImage(q.sharedPassage.image)) || (q.sharedPassage.imagePosition && !['side','right','above','below'].includes(q.sharedPassage.imagePosition)) || (q.sharedPassage.textColumns !== undefined && ![1,2].includes(q.sharedPassage.textColumns)) || (q.sharedPassage.imageWidth !== undefined && (!Number.isFinite(q.sharedPassage.imageWidth) || q.sharedPassage.imageWidth < 35 || q.sharedPassage.imageWidth > 150)))) errors.push('Okuma metni veya metin görseli geçersiz.');
  if (q.images && (!Array.isArray(q.images) || q.images.length > 4 || q.images.some(i => !validQuestionImage(i)))) errors.push('Görseller geçersiz veya bir soruda 4 görsel sınırı aşıldı.');
  if (q.layout) {
    const layout = q.layout;
    if (!['standard','word-meanings','definition-words','text-types','puzzle-rows','puzzle-columns','puzzle-crossword'].includes(layout.kind) || typeof layout.prompt !== 'string' || !Array.isArray(layout.entries) || layout.entries.some(e => typeof e !== 'string') || !['auto','side','below'].includes(layout.imageLayout)) errors.push('Soru görünümü geçersiz.');
    else if (layout.kind.startsWith('puzzle-')) {
      if (!Array.isArray(layout.puzzle) || layout.puzzle.some(e => !e || typeof e.clue !== 'string' || typeof e.answer !== 'string' || !Array.isArray(e.revealed))) errors.push('Bulmaca verilerini doldur.');
      else { const error = puzzleError(layout.puzzle); if(error) errors.push(error); else if(layout.kind === 'puzzle-crossword' && !crossword(layout.puzzle)) errors.push('Bu sözcükler kesiştirilemedi.'); }
    } else if (layout.kind !== 'standard' && (!layout.prompt.trim() || !layout.entries.length || layout.entries.some(e => !e.trim()))) errors.push('Soru görünümündeki yönerge ve verilenleri doldur.');
  }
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
  return pool.filter(q => paperTaskEligible(q) && q.pedagogicalReview?.status !== "needs-revision" && q.approved && !questionErrors(q).length && q.subject === s.subject && q.grade === s.grade && q.program === s.program && q.outcome === outcome);
}
export function examErrors(questions: Question[], s: Scenario, context: 'creation' | 'archive' = 'creation') {
  const errors = scenarioErrors(s);
  if(context==='creation'&&questions.some((q,i)=>questions.slice(i+1).some(other=>!compatibleReadingStimuli(q,other))))errors.push('Seçilen sorular aynı bilgiyi tekrar soruyor veya bir tahmin sorusunun devamını açığa çıkarıyor. Aynı hedefin alternatiflerini aynı sınavda birlikte kullanmayın.');
  for (const r of s.requirements) if (questions.filter(q => q.outcome === r.outcome).length !== r.count) errors.push(`${r.outcome}: ${r.count} soru gerekli.`);
  if (new Set(questions.map(q => q.id)).size !== questions.length) errors.push('Aynı soru tekrar seçilmiş.');
  for (const q of questions) {
    const eligible = context === 'archive'
      ? archivedPaperTaskEligible(q) && q.pedagogicalReview?.status !== 'needs-revision' && q.approved && !questionErrors(q).length && q.subject === s.subject && q.grade === s.grade && q.program === s.program
      : candidates([q],s,q.outcome).length > 0;
    if (!eligible || !s.requirements.some(r => r.outcome === q.outcome)) errors.push('Uygun olmayan veya onaysız soru var.');
  }
  if (questions.reduce((n,q) => n + q.points,0) !== 100) errors.push('Toplam puan 100 olmalı. Soru puanlarını havuzda düzenle.');
  return [...new Set(errors)];
}
export function selectQuestions(pool: Question[], s: Scenario) {
  return keepPassageQuestionsTogether(selectCompatibleReadingQuestions(pool.filter(q=>candidates([q],s,q.outcome).length>0),s.requirements));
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
  for (const e of data.exams) if (!e.id || !e.title || !e.classId || !Array.isArray(e.questions) || examErrors(e.questions,e.scenario,'archive').length) throw new Error('Yedekte geçersiz sınav var.');
  for (const exam of data.exams) if (exam.grades && gradeErrors(exam,exam.grades).length) throw new Error("Yedekte geçersiz öğrenci puanları var.");
  if(data.passages!==undefined && (!Array.isArray(data.passages)||data.passages.length>1000||data.passages.some(t=>readingTextError(t))||new Set(data.passages.map(t=>t.id)).size!==data.passages.length))throw new Error("Yedekte geçersiz metin havuzu var.");
  if (data.removedQuestions !== undefined) {
    if (!Array.isArray(data.removedQuestions) || data.removedQuestions.length > 10000 || data.removedQuestions.some(r => !r || typeof r.reason !== "string" || !r.reason.trim() || typeof r.removedAt !== "string" || !Number.isFinite(Date.parse(r.removedAt)))) throw Error("Çıkarılan soru kayıtları geçersiz.");
    decodeStore(JSON.stringify({version:1, questions:data.removedQuestions.map(r=>r.question), scenarios:[], exams:[]}));
    if (data.removedQuestions.some(r => data.questions.some(q => q.id === r.question.id))) throw Error("Çıkarılan soru aynı anda aktif havuzda bulunamaz.");
  }
  for (const q of [...data.questions, ...(data.removedQuestions || []).map(r=>r.question)]) if (q.pedagogicalReview && (!["reviewed","needs-revision"].includes(q.pedagogicalReview.status) || typeof q.pedagogicalReview.reason !== "string" || !q.pedagogicalReview.reason.trim() || typeof q.pedagogicalReview.reviewedAt !== "string" || !Number.isFinite(Date.parse(q.pedagogicalReview.reviewedAt)))) throw Error("Pedagojik inceleme kaydı geçersiz.");
  for (const q of [...data.questions, ...(data.removedQuestions || []).map(r=>r.question)]) {
    if (q.name!==undefined && (typeof q.name!=="string"||!q.name.trim())) throw Error("Soru adı geçersiz.");
    if (q.taskTemplateIds!==undefined && questionErrors(q).includes("Kurgu ve alt beceri eşleşmesini kontrol et.")) throw Error("Kurgu kaydı geçersiz.");
    if (q.adaptation) {
      if (!["2026-10-10","approved-pattern-migration-2026-10-17"].includes(q.adaptation.version)||!Number.isFinite(Date.parse(q.adaptation.adaptedAt))||!q.adaptation.previousQuestion||q.adaptation.previousQuestion.adaptation||q.adaptation.previousQuestion.id!==q.id) throw Error("Soru önceki sürümü geçersiz.");
      decodeStore(JSON.stringify({version:1,questions:[q.adaptation.previousQuestion],scenarios:[],exams:[]}));
    }
  }
  return data;
}
