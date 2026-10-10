import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import { yearKey } from "../planlama/plan-scope";

export const scenarioCatalogKey = "meb-scenario-catalog-v1";
export const scenarioCatalogMaxBytes = 180000;

export type ScenarioVerification = "unverified" | "verified";
export const verificationLabels: Record<ScenarioVerification, string> = {
  unverified: "Doğrulanmadı",
  verified: "Öğretmen kaynakla doğruladı",
};

export type ScenarioRequirement = { outcome: string; count: number };

// Kaynaktaki konu/içerik tanımı; kodla bire bir eşleşmiyorsa öğretmen onayı gerekir, sistem tahmin etmez.
export function sameScenarioRequirements(a:ScenarioRequirement[],b:ScenarioRequirement[]){
 return a.length===b.length&&new Set(a.map(item=>item.outcome)).size===a.length&&new Set(b.map(item=>item.outcome)).size===b.length&&a.every(item=>b.some(other=>other.outcome===item.outcome&&other.count===item.count));
}

export type ScenarioScopeItem = { id: string; text: string; outcomeCodes: string[]; mappingApproved: boolean };

export type ScenarioRecord = {
  id: string;
  year: string;
  grade: 5;
  subject: "Türkçe";
  term: number;
  examNumber: number;
  title: string;
  sourceUrl: string;
  sourceDocument: string;
  origin: "manual" | "existing-import";
  verification: ScenarioVerification;
  verifiedAt: string;
  requirements: ScenarioRequirement[];
  scopeItems: ScenarioScopeItem[];
  restrictions: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  history: ScenarioHistoryEntry[];
};

export type ScenarioSnapshot = Omit<ScenarioRecord, "history">;
export type ScenarioHistoryEntry = { revision: number; savedAt: string; reason: string; snapshot: ScenarioSnapshot };
export type ScenarioCatalog = { version: 1; records: ScenarioRecord[] };
export type ScenarioDraft = Omit<ScenarioRecord, "revision" | "createdAt" | "updatedAt" | "history" | "verification" | "verifiedAt">;

export const emptyScenarioCatalog = (): ScenarioCatalog => ({ version: 1, records: [] });

const outcomeCodes = new Set(officialGradeFiveOutcomes.map((outcome) => outcome.code));
const validTimestamp = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value));
const maxHistory = 20;

export function sourceUrlError(value: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "Kaynak bağlantısı https ile başlamalı.";
    return "";
  } catch {
    return "Kaynak bağlantısı geçerli bir adres değil.";
  }
}

export const isGovernmentSource = (value: string) => {
  try {
    return new URL(value).hostname.endsWith(".gov.tr");
  } catch {
    return false;
  }
};

// Keep older records readable, but require a traceable MEB/EBA source before use.
export function officialScenarioSourceError(sourceUrl:string):string {
 try {
  const url=new URL(sourceUrl),host=url.hostname.toLowerCase();
  if(url.protocol==="https:"&&!url.username&&!url.password&&!url.port&&["meb.gov.tr","eba.gov.tr"].some(domain=>host===domain||host.endsWith("."+domain)))return "";
 } catch { /* The draft can still be kept while its official link is located. */ }
 return "Doğrulama için MEB veya EBA alan adında https kaynak bağlantısı gerekli. Belge adı tek başına resmî kaynağı doğrulamaz; kayıt taslak olarak korunuyor.";
}

export function draftErrors(draft: ScenarioDraft): string[] {
  if (!draft || ![draft.id, draft.year, draft.title, draft.sourceUrl, draft.sourceDocument, draft.restrictions].every(v => typeof v === "string")
    || !Array.isArray(draft.requirements) || !Array.isArray(draft.scopeItems)
    || draft.requirements.some(r => !r || typeof r.outcome !== "string")
    || draft.scopeItems.some(s => !s || typeof s.id !== "string" || !s.id || typeof s.text !== "string" || typeof s.mappingApproved !== "boolean" || !Array.isArray(s.outcomeCodes) || s.outcomeCodes.some(c => typeof c !== "string"))) return ["Senaryo kayıt biçimi geçersiz."];
  const errors: string[] = [];
  if (draft.grade !== 5 || draft.subject !== "Türkçe") errors.push("Yalnızca 5. sınıf Türkçe senaryosu eklenebilir.");
  if (!/^\d{4}\s*[-–—]\s*\d{4}$/u.test(draft.year.trim())) errors.push("Eğitim öğretim yılı 2026-2027 biçiminde olmalı.");
  if (![1, 2].includes(draft.term)) errors.push("Dönem 1 veya 2 olmalı.");
  if (!Number.isInteger(draft.examNumber) || draft.examNumber < 1 || draft.examNumber > 4) errors.push("Yazılı sınav numarası 1–4 arasında olmalı.");
  if (!draft.title.trim() || draft.title.length > 160) errors.push("Senaryo adı/numarası gerekli (en fazla 160 karakter).");
  if (!draft.sourceUrl.trim() && !draft.sourceDocument.trim()) errors.push("Resmî kaynak bağlantısı veya kaynak belge bilgisi gerekli.");
  const urlError = sourceUrlError(draft.sourceUrl);
  if (urlError) errors.push(urlError);
  if (draft.sourceDocument.length > 400 || draft.restrictions.length > 1500) errors.push("Kaynak belge (400) veya kısıt (1500) alanı çok uzun.");
  if (!draft.requirements.length) errors.push("En az bir öğrenme çıktısı ve soru sayısı gerekli.");
  const seen = new Set<string>();
  for (const item of draft.requirements) {
    if (!outcomeCodes.has(item.outcome)) errors.push(`${item.outcome || "Boş kod"}: resmî 5. sınıf kataloğunda yok.`);
    if (seen.has(item.outcome)) errors.push(`${item.outcome}: aynı çıktı iki kez girilmiş.`);
    seen.add(item.outcome);
    if (!Number.isInteger(item.count) || item.count < 1 || item.count > 100) errors.push(`${item.outcome}: soru sayısı 1–100 arasında olmalı.`);
  }
  for (const item of draft.scopeItems) {
    if (!item.text.trim() || item.text.length > 400) errors.push("Konu/içerik tanımı boş veya çok uzun.");
    if (item.outcomeCodes.some((code) => !outcomeCodes.has(code))) errors.push(`"${item.text.slice(0, 40)}": eşleştirilen kod resmî kataloğda yok.`);
    if (item.mappingApproved && !item.outcomeCodes.length) errors.push(`"${item.text.slice(0, 40)}": kod seçilmeden onaylanamaz.`);
  }
  if (new Set(draft.scopeItems.map(item => item.id)).size !== draft.scopeItems.length) errors.push("Konu/içerik kimlikleri tekrarlanamaz.");
  return errors;
}

export function validScenarioCatalog(value: unknown): value is ScenarioCatalog {
  if (!value || typeof value !== "object") return false;
  const data = value as ScenarioCatalog;
  if (data.version !== 1 || !Array.isArray(data.records) || data.records.length > 100) return false;
  const ids = new Set<string>();
  return data.records.every((record) => {
    if (!record || typeof record.id !== "string" || !record.id.trim() || ids.has(record.id)) return false;
    ids.add(record.id);
    return !draftErrors(record).length
      && ["unverified", "verified"].includes(record.verification) && ["manual", "existing-import"].includes(record.origin)
      && Number.isInteger(record.revision) && record.revision >= 1 && validTimestamp(record.createdAt) && validTimestamp(record.updatedAt)
      && (record.verification === "unverified" ? record.verifiedAt === "" : validTimestamp(record.verifiedAt))
      && Array.isArray(record.history) && record.history.length <= maxHistory
      && record.history.every((entry) => entry && Number.isInteger(entry.revision) && typeof entry.reason === "string" && validTimestamp(entry.savedAt) && entry.snapshot && typeof entry.snapshot.id === "string");
  });
}

export const catalogBytes = (catalog: ScenarioCatalog) => new TextEncoder().encode(JSON.stringify(catalog)).length;

export function addScenario(catalog: ScenarioCatalog, draft: ScenarioDraft, now: string): ScenarioCatalog {
  const errors = draftErrors(draft);
  if (errors.length) throw new Error(errors[0]);
  if (catalog.records.some((record) => record.id === draft.id)) throw new Error("Bu kimlikle bir senaryo zaten var; var olan kaydı güncelleyin.");
  const record: ScenarioRecord = { ...draft, verification: "unverified", verifiedAt: "", revision: 1, createdAt: now, updatedAt: now, history: [] };
  return { ...catalog, records: [...catalog.records, record] };
}

const snapshotOf = ({ history: _history, ...rest }: ScenarioRecord): ScenarioSnapshot => rest;
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Kaynak, yıl, dönem/sınav veya dağılım değişince doğrulama düşer; eski sürüm geçmişte kalır.
export const changesVerifiedContent = (before: ScenarioDraft, after: ScenarioDraft) =>
  yearKey(before.year) !== yearKey(after.year) || before.term !== after.term || before.examNumber !== after.examNumber
  || before.sourceUrl !== after.sourceUrl || before.sourceDocument !== after.sourceDocument
  || before.restrictions !== after.restrictions
  || !sameJson(before.requirements, after.requirements) || !sameJson(before.scopeItems, after.scopeItems);

export function reviseScenario(catalog: ScenarioCatalog, draft: ScenarioDraft, reason: string, now: string): ScenarioCatalog {
  const current = catalog.records.find((record) => record.id === draft.id);
  if (!current) throw new Error("Güncellenecek senaryo bulunamadı.");
  if (current.history.length >= maxHistory) throw new Error("Senaryo geçmişi sınırına ulaşıldı. Önceki kayıtlar silinmedi; değişiklik kaydedilmedi.");
  if (!reason.trim()) throw new Error("Değişiklik gerekçesi gerekli.");
  const errors = draftErrors(draft);
  if (errors.length) throw new Error(errors[0]);
  const reset = changesVerifiedContent(current, draft);
  const next: ScenarioRecord = {
    ...current, ...draft,
    verification: reset ? "unverified" : current.verification,
    verifiedAt: reset ? "" : current.verifiedAt,
    revision: current.revision + 1,
    updatedAt: now,
    history: [...current.history, { revision: current.revision, savedAt: now, reason: reason.trim().slice(0, 300), snapshot: snapshotOf(current) }].slice(-maxHistory),
  };
  return { ...catalog, records: catalog.records.map((record) => (record.id === next.id ? next : record)) };
}

export function verifyScenario(catalog: ScenarioCatalog, id: string, now: string): ScenarioCatalog {
  const current = catalog.records.find((record) => record.id === id);
  if (!current) throw new Error("Senaryo bulunamadı.");
  if (current.history.length >= maxHistory) throw new Error("Senaryo geçmişi sınırına ulaşıldı. Önceki kayıtlar silinmedi; doğrulama kaydedilmedi.");
  const errors = draftErrors(current);
  if (errors.length) throw new Error(errors[0]);
  const sourceError=officialScenarioSourceError(current.sourceUrl);if(sourceError)throw Error(sourceError);
  if (current.scopeItems.some((item) => !item.mappingApproved)) throw new Error("Eşleşmesi onaylanmamış konu/içerik tanımları var; önce onaylayın.");
  const next: ScenarioRecord = {
    ...current, verification: "verified", verifiedAt: now, revision: current.revision + 1, updatedAt: now,
    history: [...current.history, { revision: current.revision, savedAt: now, reason: "Öğretmen kaynakla karşılaştırıp doğruladı.", snapshot: snapshotOf(current) }].slice(-maxHistory),
  };
  return { ...catalog, records: catalog.records.map((record) => (record.id === id ? next : record)) };
}

export const unresolvedScopeItems = (record: ScenarioRecord) => record.scopeItems.filter((item) => !item.mappingApproved);

export const scopeItemStatus = (item: ScenarioScopeItem) =>
  item.mappingApproved ? "Eşleşme onaylandı" : item.outcomeCodes.length ? "Öğretmen onayı bekliyor" : "Kodla eşleşmiyor — öğretmen onayı gerekir";

// Önceki Senaryolar ekranına aktarılmış resmî tablo kayıtları; yıl/dönem/sınav bilgisi yalnızca kimlikten okunur.
const existingId = /^meb-(\d{4})-(\d{4})-turkce-5-(\d)-(\d)-(\d+)$/u;

export type ExistingScenarioInput = { id: string; title: string; source: string; subject: string; grade: number; requirements: ScenarioRequirement[] };

export function draftFromExisting(scenario: ExistingScenarioInput): ScenarioDraft | null {
  const match = scenario.id.match(existingId);
  if (!match || scenario.grade !== 5 || scenario.subject !== "Türkçe") return null;
  const url = scenario.source.match(/https:\/\/[^\s·]+/u)?.[0] ?? "";
  return {
    id: scenario.id,
    year: `${match[1]}–${match[2]}`,
    grade: 5,
    subject: "Türkçe",
    term: Number(match[3]),
    examNumber: Number(match[4]),
    title: scenario.title,
    sourceUrl: url,
    sourceDocument: scenario.source.slice(0, 400),
    origin: "existing-import",
    requirements: scenario.requirements.map((item) => ({ outcome: item.outcome, count: item.count })),
    scopeItems: [],
    restrictions: "",
  };
}

export const draftOf = (record: ScenarioRecord): ScenarioDraft => ({
  id: record.id, year: record.year, grade: 5, subject: "Türkçe", term: record.term, examNumber: record.examNumber, title: record.title,
  sourceUrl: record.sourceUrl, sourceDocument: record.sourceDocument, origin: record.origin,
  requirements: record.requirements.map((item) => ({ ...item })),
  scopeItems: record.scopeItems.map((item) => ({ ...item, outcomeCodes: [...item.outcomeCodes] })),
  restrictions: record.restrictions,
});

export function eligibleScenarios(catalog: ScenarioCatalog | null, query: { year: string; term: number; examNumber: number }): ScenarioRecord[] {
  return (catalog?.records ?? []).filter((record) => yearKey(record.year) === yearKey(query.year) && record.term === query.term && record.examNumber === query.examNumber);
}
