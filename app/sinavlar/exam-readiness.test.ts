import assert from "node:assert/strict";
import test from "node:test";
import { MEB_SCENARIOS } from "./meb-curriculum";
import type { PlanScope } from "../planlama/plan-scope";
import { preferenceKeyAllowed } from "../api/hesap-ayar/key-policy";
import {
  emptyClassRecords,
  planPresence,
  recordError,
  teachingKey,
  upsertTeachingRecord,
  validClassTeachingRecords,
} from "./teaching-outcomes-model";
import {
  addScenario,
  changesVerifiedContent,
  draftFromExisting,
  draftOf,
  eligibleScenarios,
  emptyScenarioCatalog,
  reviseScenario,
  validScenarioCatalog,
  verifyScenario,
  officialScenarioSourceError,
  type ScenarioDraft,
} from "./meb-scenario-catalog-model";
import { checkScenarioScope, paperMeasurable } from "./exam-scope-check";

const now = "2026-10-10T08:00:00.000Z";
const validRecords = (value: unknown, id: string): boolean => validClassTeachingRecords(value, id);
const draft = (over: Partial<ScenarioDraft> = {}): ScenarioDraft => ({
  id: "s1", year: "2026–2027", grade: 5, subject: "Türkçe", term: 1, examNumber: 1, title: "Senaryo 1",
  sourceUrl: "https://odsgm.meb.gov.tr/belge.xlsx", sourceDocument: "Deneme belge", origin: "manual",
  requirements: [{ outcome: "T.O.5.8", count: 4 }, { outcome: "T.O.5.20", count: 3 }], scopeItems: [], restrictions: "", ...over,
});
const withTeaching = (classId: string, rows: Array<[string, "not-started" | "in-progress" | "done", string]>) =>
  rows.reduce((data, [outcome, status, date]) => upsertTeachingRecord(data, { outcome, status, date, note: "" }, now), emptyClassRecords(classId));
const plan: PlanScope = {
  version: 1, fileId: "p", year: "2026-2027", grade: 5, revision: "r", warnings: [],
  themes: [{ id: "1", title: "Tema", outcomes: ["T.O.5.8"], verified: true, warning: "" }],
  weeks: [{ id: "w1", number: 1, start: "2026-12-07", end: "2026-12-11", themeIds: ["1"], text: "", hours: "", outcomes: [], explicit: false }],
};

test("teaching records validate, stay per class, and require a date for done", () => {
  assert.equal(teachingKey("5-a"), "teaching-outcomes-v1:5-a");
  assert.ok(recordError({ outcome: "T.O.5.8", status: "done", date: "", note: "" }));
  assert.ok(recordError({ outcome: "T.O.5.8", status: "not-started", date: "2026-10-01", note: "" }));
  assert.ok(recordError({ outcome: "T.X.5.9", status: "in-progress", date: "", note: "" }));
  assert.equal(recordError({ outcome: "T.O.5.8", status: "in-progress", date: "", note: "" }), "");
  const a = withTeaching("5-a", [["T.O.5.8", "done", "2026-10-01"]]);
  const b = withTeaching("5-b", [["T.O.5.8", "in-progress", "2026-10-05"]]);
  assert.ok(validRecords(a, "5-a") && validRecords(b, "5-b"));
  assert.ok(!validRecords(a, "5-b"), "başka şube için geçerli sayılmamalı");
  assert.equal(a.records[0].status, "done");
  assert.equal(b.records[0].status, "in-progress");
  const updated = upsertTeachingRecord(a, { outcome: "T.O.5.8", status: "in-progress", date: "", note: " not " }, "2026-10-11T08:00:00.000Z");
  assert.equal(updated.records.length, 1);
  assert.equal(updated.records[0].note, "not");
  assert.equal(updated.records[0].updatedAt, "2026-10-11T08:00:00.000Z");
  assert.equal(a.records[0].status, "done", "özgün veri değişmemeli");
  assert.throws(() => upsertTeachingRecord(a, { outcome: "T.O.5.8", status: "done", date: "bozuk", note: "" }, now));
  assert.ok(!validRecords({ ...a, records: [...a.records, ...a.records] }, "5-a"));
});

test("an annual plan only reports planned time and never marks an outcome as taught", () => {
  const presence = planPresence("T.O.5.8", plan);
  assert.equal(presence.state, "present");
  assert.equal(presence.start, "2026-12-07");
  assert.equal(planPresence("T.O.5.20", plan).state, "absent");
  assert.equal(planPresence("T.O.5.8", null).state, "no-plan");
  const empty = emptyClassRecords("5-a");
  assert.equal(empty.records.length, 0);
  const check = checkScenarioScope({ scenario: addScenario(emptyScenarioCatalog(), draft(), now).records[0], examDate: "2027-01-15", records: empty, plan });
  assert.equal(check.rows.find((row) => row.outcome === "T.O.5.8")?.state, "not-taught");
});

test("scenario catalog starts empty and only accepts valid 5th-grade Turkish records", () => {
  assert.equal(MEB_SCENARIOS.length, 0);
  const catalog = emptyScenarioCatalog();
  assert.ok(validScenarioCatalog(catalog));
  const added = addScenario(catalog, draft(), now);
  assert.equal(added.records[0].verification, "unverified");
  assert.equal(added.records[0].revision, 1);
  assert.ok(validScenarioCatalog(added));
  assert.equal(catalog.records.length, 0);
  assert.throws(() => addScenario(added, draft(), now), /zaten var/);
  assert.throws(() => addScenario(catalog, draft({ grade: 6 as never }), now));
  assert.throws(() => addScenario(catalog, draft({ requirements: [{ outcome: "T.O.6.1", count: 2 }] }), now));
  assert.throws(() => addScenario(catalog, draft({ requirements: [{ outcome: "T.O.5.8", count: 2 }, { outcome: "T.O.5.8", count: 1 }] }), now));
  assert.throws(() => addScenario(catalog, draft({ requirements: [] }), now));
  assert.throws(() => addScenario(catalog, draft({ sourceUrl: "http://example.com/x", sourceDocument: "" }), now));
  assert.throws(() => addScenario(catalog, draft({ sourceUrl: "", sourceDocument: "" }), now));
  assert.throws(() => addScenario(catalog, draft({ term: 3 }), now));
});

test("changes are never silent: history is kept and verification resets when content changes", () => {
  const added = addScenario(emptyScenarioCatalog(), draft(), now);
  const verified = verifyScenario(added, "s1", now);
  assert.equal(verified.records[0].verification, "verified");
  const titleOnly = reviseScenario(verified, { ...draftOf(verified.records[0]), title: "Yeni ad" }, "Ad düzeltildi", "2026-10-12T08:00:00.000Z");
  assert.equal(titleOnly.records[0].verification, "verified");
  assert.equal(titleOnly.records[0].history.at(-1)?.snapshot.title, "Senaryo 1");
  const changed = reviseScenario(titleOnly, { ...draftOf(titleOnly.records[0]), requirements: [{ outcome: "T.O.5.8", count: 9 }] }, "Dağılım düzeltildi", "2026-10-13T08:00:00.000Z");
  assert.equal(changed.records[0].verification, "unverified");
  assert.equal(changed.records[0].verifiedAt, "");
  assert.equal(changed.records[0].revision, 4);
  assert.deepEqual(changed.records[0].history.at(-1)?.snapshot.requirements, [{ outcome: "T.O.5.8", count: 4 }, { outcome: "T.O.5.20", count: 3 }]);
  assert.equal(changed.records[0].history.length, 3);
  assert.ok(validScenarioCatalog(changed));
  assert.throws(() => reviseScenario(verified, draftOf(verified.records[0]), "  ", now), /gerekçe/);
  assert.ok(changesVerifiedContent(draft(), draft({ sourceUrl: "https://odsgm.meb.gov.tr/baska.xlsx" })));
  assert.ok(changesVerifiedContent(draft(), draft({ year: "2027–2028" })));
  assert.ok(!changesVerifiedContent(draft(), draft({ title: "başka" })));
  assert.ok(changesVerifiedContent(draft(), draft({ restrictions: "Yeni kapsam kısıtı" })));
});

test("source topics that do not map to outcome codes need teacher approval and block verification", () => {
  const withScope = draft({ scopeItems: [{ id: "a", text: "Metinde anlam", outcomeCodes: [], mappingApproved: false }] });
  const added = addScenario(emptyScenarioCatalog(), withScope, now);
  assert.throws(() => verifyScenario(added, "s1", now), /onaylan/);
  assert.throws(() => addScenario(emptyScenarioCatalog(), draft({ id: "x", scopeItems: [{ id: "a", text: "Konu", outcomeCodes: [], mappingApproved: true }] }), now));
  const approved = reviseScenario(added, draft({ scopeItems: [{ id: "a", text: "Metinde anlam", outcomeCodes: ["T.O.5.8"], mappingApproved: true }] }), "Eşleşme kaynakla kontrol edildi", now);
  assert.equal(verifyScenario(approved, "s1", now).records[0].verification, "verified");
});

test("existing Excel imports convert only when year, term, and exam are readable from the id", () => {
  const input = { id: "meb-2026-2027-turkce-5-1-2-3", title: "5. Sınıf Türkçe · Senaryo 3", source: "Yüklenen Excel: x.xlsx · Referans kaynak: https://cdn.eba.gov.tr/yardimcikaynaklar/2026/09/KSDT/turkce2.xlsx", subject: "Türkçe", grade: 5, requirements: [{ outcome: "T.O.5.8", count: 2 }] };
  const converted = draftFromExisting(input)!;
  assert.equal(converted.term, 1);
  assert.equal(converted.examNumber, 2);
  assert.equal(converted.year, "2026–2027");
  assert.equal(converted.sourceUrl, "https://cdn.eba.gov.tr/yardimcikaynaklar/2026/09/KSDT/turkce2.xlsx");
  assert.equal(addScenario(emptyScenarioCatalog(), converted, now).records[0].verification, "unverified");
  assert.equal(draftFromExisting({ ...input, id: "kullanici-senaryosu" }), null);
  assert.equal(draftFromExisting({ ...input, id: "meb-2026-2027-turkce-6-1-2-3", grade: 6 }), null);
});

test("eligible scenarios match year, term, and exam number exactly", () => {
  let catalog = addScenario(emptyScenarioCatalog(), draft(), now);
  catalog = addScenario(catalog, draft({ id: "s2", term: 2 }), now);
  catalog = addScenario(catalog, draft({ id: "s3", examNumber: 2 }), now);
  assert.deepEqual(eligibleScenarios(catalog, { year: "2026-2027", term: 1, examNumber: 1 }).map((item) => item.id), ["s1"]);
  assert.deepEqual(eligibleScenarios(catalog, { year: "2027-2028", term: 1, examNumber: 1 }), []);
  assert.deepEqual(eligibleScenarios(null, { year: "2026-2027", term: 1, examNumber: 1 }), []);
});

test("scope check reports each state and never substitutes outcomes", () => {
  assert.ok(paperMeasurable("T.O.5.8"));
  assert.ok(!paperMeasurable("T.O.5.2"));
  assert.ok(!paperMeasurable("T.K.5.8"));
  const scenario = draft({ requirements: [{ outcome: "T.O.5.8", count: 4 }, { outcome: "T.O.5.20", count: 3 }, { outcome: "T.O.5.1", count: 2 }, { outcome: "T.O.5.2", count: 1 }] });
  const catalog = verifyScenario(addScenario(emptyScenarioCatalog(), scenario, now), "s1", now);
  const records = withTeaching("5-a", [["T.O.5.8", "done", "2026-11-01"], ["T.O.5.20", "in-progress", "2026-12-01"]]);
  const check = checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records, plan: null });
  const byCode = Object.fromEntries(check.rows.map((row) => [row.outcome, row.state]));
  assert.deepEqual(byCode, { "T.O.5.8": "compatible", "T.O.5.20": "in-progress", "T.O.5.1": "not-taught", "T.O.5.2": "not-paper" });
  assert.deepEqual(check.rows.map((row) => row.outcome), scenario.requirements.map((row) => row.outcome));
  assert.equal(check.totalQuestions, 10);
  assert.equal(check.verdict, "has-issues");
  assert.ok(check.issues.some((issue) => issue.startsWith("T.O.5.1")));
});

test("an outcome taught on or after the exam date is never treated as taught on the exam date", () => {
  const catalog = verifyScenario(addScenario(emptyScenarioCatalog(), draft({ requirements: [{ outcome: "T.O.5.8", count: 4 }] }), now), "s1", now);
  const run = (date: string, status: "done" | "in-progress") => checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records: withTeaching("5-a", [["T.O.5.8", status, date]]), plan: null }).rows[0];
  assert.equal(run("2027-01-14", "done").state, "compatible");
  assert.equal(run("2027-01-15", "done").state, "not-taught");
  assert.equal(run("2027-02-01", "done").state, "not-taught");
  assert.match(run("2027-02-01", "done").reason, /sonra/);
  assert.equal(run("2027-02-01", "in-progress").state, "not-taught");
  assert.equal(run("2027-01-10", "in-progress").state, "in-progress");
  const ok = checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records: withTeaching("5-a", [["T.O.5.8", "done", "2027-01-10"]]), plan: null });
  assert.equal(ok.verdict, "compatible");
});

test("classes are compared independently for the same scenario", () => {
  const catalog = verifyScenario(addScenario(emptyScenarioCatalog(), draft({ requirements: [{ outcome: "T.O.5.8", count: 4 }] }), now), "s1", now);
  const a = checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records: withTeaching("5-a", [["T.O.5.8", "done", "2026-11-01"]]), plan: null });
  const b = checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records: withTeaching("5-b", [["T.O.5.8", "in-progress", "2026-12-01"]]), plan: null });
  assert.equal(a.rows[0].state, "compatible");
  assert.equal(b.rows[0].state, "in-progress");
});

test("plan information is compared separately and flags conflicts without changing the state", () => {
  const catalog = verifyScenario(addScenario(emptyScenarioCatalog(), draft({ requirements: [{ outcome: "T.O.5.8", count: 4 }] }), now), "s1", now);
  const early = checkScenarioScope({ scenario: catalog.records[0], examDate: "2026-11-20", records: withTeaching("5-a", [["T.O.5.8", "done", "2026-11-01"]]), plan });
  assert.equal(early.rows[0].state, "compatible");
  assert.equal(early.rows[0].planConflict, true, "plan sınavdan sonra ama işlendi kaydı var");
  assert.equal(early.verdict, "compatible", "yıllık plan uyarısı fiilî kaydı değiştirmez");
  assert.ok(early.warnings.length);
  const late = checkScenarioScope({ scenario: catalog.records[0], examDate: "2027-01-15", records: emptyClassRecords("5-a"), plan });
  assert.equal(late.rows[0].state, "not-taught");
  assert.equal(late.rows[0].planConflict, true, "plan bitti ama fiilî kayıt yok");
  assert.match(late.rows[0].plan, /Planda/);
});

test("unmatched codes, unverified sources, unresolved topics, and invalid dates block a clean verdict", () => {
  const stray = { ...addScenario(emptyScenarioCatalog(), draft({ requirements: [{ outcome: "T.O.5.8", count: 4 }] }), now).records[0], requirements: [{ outcome: "T.O.5.999", count: 2 }, { outcome: "T.O.5.8", count: 1 }] };
  const check = checkScenarioScope({ scenario: stray, examDate: "2027-01-15", records: withTeaching("5-a", [["T.O.5.8", "done", "2026-11-01"]]), plan: null });
  assert.equal(check.rows[0].state, "unmatched");
  assert.equal(check.rows[0].title, "Resmî katalogda bulunamadı");
  assert.ok(check.issues.includes("Senaryo kaynakla doğrulanmadı."));
  const unresolved = { ...stray, requirements: [{ outcome: "T.O.5.8", count: 1 }], verification: "verified" as const, scopeItems: [{ id: "a", text: "Bir konu", outcomeCodes: [], mappingApproved: false }] };
  const second = checkScenarioScope({ scenario: unresolved, examDate: "2027-01-15", records: withTeaching("5-a", [["T.O.5.8", "done", "2026-11-01"]]), plan: null });
  assert.equal(second.verdict, "has-issues");
  assert.equal(second.unresolvedScope.length, 1);
  assert.equal(checkScenarioScope({ scenario: unresolved, examDate: "", records: emptyClassRecords("5-a"), plan: null }).ready, false);
  assert.equal(checkScenarioScope({ scenario: unresolved, examDate: "2027-01-15", records: null, plan: null }).ready, false);
});

test("preference keys for the new modules are limited to the teacher's grade-5 classes and the single catalog", () => {
  assert.ok(preferenceKeyAllowed("teaching-outcomes-v1:5-a"));
  assert.ok(preferenceKeyAllowed("teaching-outcomes-v1:5-d"));
  assert.ok(!preferenceKeyAllowed("teaching-outcomes-v1:6-a"));
  assert.ok(!preferenceKeyAllowed("teaching-outcomes-v1:5-z"));
  assert.ok(!preferenceKeyAllowed("teaching-outcomes-v1:"));
  assert.ok(preferenceKeyAllowed("meb-scenario-catalog-v1"));
  assert.ok(!preferenceKeyAllowed("meb-scenario-catalog-v2"));
  assert.ok(preferenceKeyAllowed("annual-turkish-plans-v1"));
  assert.ok(preferenceKeyAllowed("teaching-progress-v1:5-a:file"));
});

test("nonofficial and disguised sources stay readable but cannot verify or pass scope",()=>{
 const records=withTeaching("5-a", [["T.O.5.8","done","2026-10-01"],["T.O.5.20","done","2026-10-01"]]);
 for(const sourceUrl of ["https://example.com/x","https://meb.gov.tr.example.com/x","https://other.gov.tr/x","http://meb.gov.tr/x","https://user:pass@meb.gov.tr/x",""]){
  assert.ok(officialScenarioSourceError(sourceUrl));
  if(sourceUrl.startsWith("http:"))continue;
  const catalog=addScenario(emptyScenarioCatalog(),draft({sourceUrl}),now);
  assert.ok(validScenarioCatalog(catalog));assert.throws(()=>verifyScenario(catalog,"s1",now));
  const legacy={...catalog.records[0],verification:"verified" as const,verifiedAt:now};
  assert.equal(checkScenarioScope({scenario:legacy,examDate:"2026-10-12",records,plan:null}).verdict,"has-issues");
 }
 for(const url of ["https://meb.gov.tr/x","https://odsgm.meb.gov.tr/x","https://cdn.eba.gov.tr/x"])assert.equal(officialScenarioSourceError(url),"");
});
