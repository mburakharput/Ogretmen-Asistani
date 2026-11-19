/* eslint-disable @typescript-eslint/no-require-imports -- Test harness intentionally mocks CommonJS require() to isolate route modules. */
import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { classes } from "../data/school";
import { preparationCheck, sameDistribution, scenarioForBuilder, type PreparationContext } from "./exam-preparation";
import { addScenario, emptyScenarioCatalog, verifyScenario, reviseScenario, draftOf, type ScenarioDraft } from "./meb-scenario-catalog-model";
import { emptyClassRecords, upsertTeachingRecord } from "./teaching-outcomes-model";
import { legacyTeachingCandidates, transferLegacyTeaching } from "./legacy-teaching-transfer";
import { preparationPayloadAllowed } from "../api/hesap-ayar/key-policy";
import { requireExamPreparation } from "../api/exam-preparation";
import { POST as generateBasic } from "../api/metin-sorulari/route";
import { POST as generateSkill } from "../api/metin-alt-beceriler/route";
import { textSkills } from "./text-skill-generation";

const classId = classes.find(c => c.grade === 5 && c.branch === "Türkçe")!.id;
const now = "2026-10-10T10:00:00.000Z";
const context: PreparationContext = { classId, year: "2026–2027", term: 1, examNumber: 1, examDate: "2026-11-10", scenarioId: "s1" };
const draft: ScenarioDraft = { id: "s1", year: context.year, term: 1, examNumber: 1, grade: 5, subject: "Türkçe", title: "Senaryo 1", sourceUrl: "https://odsgm.meb.gov.tr/", sourceDocument: "Kaynak", origin: "manual", restrictions: "", requirements: [{ outcome: "T.O.5.8", count: 4 }], scopeItems: [] };
const unverified = addScenario(emptyScenarioCatalog(), draft, now);
const verified = verifyScenario(unverified, "s1", now);
const done = upsertTeachingRecord(emptyClassRecords(classId), { outcome: "T.O.5.8", status: "done", date: "2026-10-01", note: "Tam kapsam" }, now);

test("generation requires a verified exact exam context and actual earlier instruction", () => {
  assert.equal(preparationCheck(context, verified, done, ["T.O.5.8"]).scenario.id, "s1");
  assert.throws(() => preparationCheck(context, unverified, done), /doğrulanmadı/);
  for (const patch of [{ year: "2025–2026" }, { term: 2 }, { examNumber: 2 }, { scenarioId: "old-id" }, { classId: "not-a-class" }, { examDate: "" }]) assert.throws(() => preparationCheck({ ...context, ...patch }, verified, done));
  assert.throws(() => preparationCheck(context, verified, emptyClassRecords(classId)), /Henüz işlenmedi/);
  assert.throws(() => preparationCheck(context, verified, { ...done, classId: "other" }));
  assert.throws(() => preparationCheck(context, verified, null));
  for (const date of [context.examDate, "2026-12-01"]) assert.throws(() => preparationCheck(context, verified, { ...done, records: [{ ...done.records[0], date }] }), /Henüz işlenmedi/);
  assert.throws(() => preparationCheck(context, verified, { ...done, records: [{ ...done.records[0], status: "in-progress" }] }), /İşleniyor/);
});
test("no output substitution, unapproved topic mapping, or performance-only scope can authorize production", () => {
  assert.throws(() => preparationCheck(context, verified, done, ["T.O.5.20"]), /senaryosunda yok/);
  const topic = { ...verified, records: [{ ...verified.records[0], scopeItems: [{ id: "topic", text: "Konu", outcomeCodes: ["T.O.5.8"], mappingApproved: false }] }] };
  assert.throws(() => preparationCheck(context, topic, done), /onaylanmadı/);
  const oral = verifyScenario(addScenario(emptyScenarioCatalog(), { ...draft, requirements: [{ outcome: "T.O.5.2", count: 4 }] }, now), "s1", now);
  const oralDone = upsertTeachingRecord(done, { outcome: "T.O.5.2", status: "done", date: "2026-10-01", note: "" }, now);
  assert.throws(() => preparationCheck(context, oral, oralDone), /Kâğıt/);
  const changed = reviseScenario(verified, { ...draftOf(verified.records[0]), requirements: [{ outcome: "T.O.5.20", count: 4 }] }, "Kaynak değişti", now);
  assert.throws(() => preparationCheck(context, changed, done));
  assert.equal(sameDistribution(draft.requirements, [{ outcome: "T.O.5.8", count: 3 }]), false);
  assert.equal(sameDistribution(draft.requirements, [{ outcome: "T.O.5.20", count: 4 }]), false);
  assert.deepEqual(scenarioForBuilder(verified.records[0]).requirements, draft.requirements);
});
test("explicit legacy transfer preserves observations and existing canonical history", () => {
  const log = { version: 1, entries: [
    { outcome: "T.O.5.8", status: "partial", date: "2026-10-03", note: "Kısmi kapsam" },
    { outcome: "T.O.6.8", status: "done", date: "2026-10-03", note: "6. sınıf" },
    { outcome: "T.O.5.8", status: "done", date: "2026-10-04", note: "Tamamlandı" },
  ] };
  const snapshot = structuredClone(log);
  const candidates = legacyTeachingCandidates(log);
  assert.equal(candidates.length, 2);
  const partial = transferLegacyTeaching(done, candidates[0], now);
  assert.equal(partial.records[0].status, "in-progress");
  assert.deepEqual(partial.history, done.records);
  const completed = transferLegacyTeaching(partial, candidates[1], now);
  assert.equal(completed.records[0].date, "2026-10-04");
  assert.equal(completed.history?.length, 2);
  assert.deepEqual(log, snapshot);
  assert.equal(done.records[0].status, "done");
  assert.throws(() => legacyTeachingCandidates({ ...log, entries: [{ ...candidates[0], date: "" }] }));
});
test("server payload validation rejects corrupt preparation data but preserves unrelated preference formats", () => {
  assert.equal(preparationPayloadAllowed(`teaching-outcomes-v1:${classId}`, done), true);
  assert.equal(preparationPayloadAllowed(`teaching-outcomes-v1:${classId}`, { ...done, records: [{ ...done.records[0], date: "" }] }), false);
  assert.equal(preparationPayloadAllowed("meb-scenario-catalog-v1", { version: 1, records: [{ id: "broken" }] }), false);
  assert.equal(preparationPayloadAllowed("annual-turkish-plans-v1", { arbitrary: true }), true);
});
test("server preparation guard reads owner-filtered account state and fails closed without authentication or database access", async () => {
  const server = require("../../utils/supabase/server") as { createClient: () => Promise<unknown> };
  const filters: unknown[][] = [];
  let authError = false, queryError = false;
  let catalog = verified;
  const query = {
    select: (fields: string) => { filters.push(["select", fields]); return query; },
    eq: (field: string, value: string) => { filters.push(["eq", field, value]); return query; },
    in: (field: string, values: string[]) => { filters.push(["in", field, values]); return query; },
    abortSignal: async () => ({ error: queryError ? { message: "offline" } : null, data: [{ key: "meb-scenario-catalog-v1", payload: catalog, revision: 4 }, { key: `teaching-outcomes-v1:${classId}`, payload: done, revision: 7 }] }),
  };
  const client = { auth: { getUser: async () => ({ error: authError, data: { user: authError ? null : { id: "owner" } } }) }, from: (table: string) => { filters.push(["from", table]); return query; } };
  const mocked = mock.method(server, "createClient", async () => client);
  try {
    const checked = await requireExamPreparation(context, ["T.O.5.8"]);
    assert.equal(checked.teachingRevision, 7);
    assert.ok(filters.some(f => f[0] === "eq" && f[1] === "user_id" && f[2] === "owner"));
    catalog = unverified;
    await assert.rejects(requireExamPreparation(context), /doğrulanmadı/);
    queryError = true;
    await assert.rejects(requireExamPreparation(context), /başlatılmadı/);
    authError = true;
    await assert.rejects(requireExamPreparation(context), /giriş yap/);
  } finally { mocked.mock.restore(); }
});
test("both real generation endpoints reject missing preparation and unauthenticated requests before calling the model", async () => {
  const server = require("../../utils/supabase/server") as { createClient: () => Promise<unknown> };
  const auth = mock.method(server, "createClient", async () => ({ auth: { getUser: async () => ({ error: true, data: { user: null } }) } }));
  const model = mock.method(globalThis, "fetch", async () => { throw Error("Model must not be called"); });
  const passage = { id: "p", title: "Başlık", text: "Çocuklar okul kütüphanesinde kitapları düzenledi. Her biri sevdiği kitabı arkadaşına anlattı. Birlikte okumanın yeni fikirler getirdiğini fark ettiler.", source: "Kendi metnim", author: "", grade: 5, genre: "story", tags: "", createdAt: now };
  const skillId = textSkills(5).find(s => s.outcomeCode === "T.O.5.8")!.id;
  try {
    for (const handler of [generateBasic, generateSkill]) {
      for (const preparation of [undefined, context]) {
        const response = await handler(new Request("http://localhost:3000/api/generation", { method: "POST", headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" }, body: JSON.stringify({ passage, kinds: ["title"], skillId, preparation, verified: true, done: true }) }));
        assert.equal(response.status, 400);
        assert.match((await response.json()).error, /hazırlık|giriş yap/);
      }
    }
    assert.equal(model.mock.callCount(), 0);
  } finally { auth.mock.restore(); model.mock.restore(); }
});
