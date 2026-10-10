import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildMaarifList,
  formatClassLabel,
  resolveMaarifRouteParams,
  selectInitialDocument,
  type SavedReport,
} from "./maarif-list";
import type { ToolArchive, ToolDocument } from "../evraklar/araclar/tool-model";

const sampleLegacyReports: SavedReport[] = [
  {
    version: 1,
    month: 1,
    title: "Ekim 2026",
    html: "<article>Ekim raporu</article>",
    updatedAt: "2026-10-15T10:00:00.000Z",
  },
  {
    version: 1,
    month: 0,
    title: "Eylül 2026",
    html: "<article>Eylül raporu</article>",
    updatedAt: "2026-09-30T09:00:00.000Z",
  },
];

const sampleNewDocument1: ToolDocument = {
  version: 1,
  id: "doc-uuid-1",
  kind: "maarif-aylik",
  context: "",
  title: "5/A Ekim Ayı Maarif Raporu",
  school: "Karacailyas Ortaokulu",
  teacher: "Mehmet Burak HARPUT",
  year: "2026–2027",
  date: "2026-10-20",
  classId: "5-a",
  studentId: "",
  fields: {
    grade: "5",
    month: "Ekim",
    themes: "Tema",
    outcomes: "Çıktı",
  },
  rows: [],
  students: [],
  updatedAt: "2026-10-20T14:30:00.000Z",
};

const sampleNewDocument2: ToolDocument = {
  version: 1,
  id: "doc-uuid-2",
  kind: "maarif-aylik",
  context: "",
  title: "6/B Kasım Ayı Maarif Raporu",
  school: "Karacailyas Ortaokulu",
  teacher: "Mehmet Burak HARPUT",
  year: "2026–2027",
  date: "2026-11-20",
  classId: "5-b",
  studentId: "",
  fields: {
    grade: "6",
    month: "Kasım",
  },
  rows: [],
  students: [],
  updatedAt: "2026-11-20T16:00:00.000Z",
};

const sampleNewArchive: ToolArchive = {
  version: 1,
  documents: [sampleNewDocument1, sampleNewDocument2],
};

test("buildMaarifList lists legacy reports with grade, academicYear, month, and title", () => {
  const items = buildMaarifList({
    legacyReports: sampleLegacyReports,
    toolArchive: null,
  });

  assert.equal(items.length, 2);
  const ekim = items.find((i) => i.rawId === 1);
  assert.ok(ekim);
  assert.equal(ekim.type, "legacy");
  assert.equal(ekim.title, "Ekim 2026 Türkçe Maarif Raporu");
  assert.equal(ekim.grade, "5. Sınıf");
  assert.equal(ekim.academicYear, "2026–2027");
  assert.equal(ekim.month, "Ekim 2026");
  assert.equal(ekim.href, "/maarif/rapor-hazirla?ay=1");
  assert.equal(ekim.badge, "Önceki Maarif Raporu");
});

test("buildMaarifList lists new reports with grade, academicYear, month, and title", () => {
  const items = buildMaarifList({
    legacyReports: [],
    toolArchive: sampleNewArchive,
  });

  assert.equal(items.length, 2);
  const doc1 = items.find((i) => i.rawId === "doc-uuid-1");
  assert.ok(doc1);
  assert.equal(doc1.type, "new");
  assert.equal(doc1.title, "5/A Ekim Ayı Maarif Raporu");
  assert.equal(doc1.grade, "5. Sınıf (5/A)");
  assert.equal(doc1.academicYear, "2026–2027");
  assert.equal(doc1.month, "Ekim");
  assert.equal(doc1.href, "/maarif/rapor-hazirla?id=doc-uuid-1");
  assert.equal(doc1.badge, "Otomatik Maarif Raporu");
});

test("buildMaarifList combines old and new reports in the same list sorted by updatedAt", () => {
  const items = buildMaarifList({
    legacyReports: sampleLegacyReports,
    toolArchive: sampleNewArchive,
  });

  // Total items: 2 legacy + 2 new = 4
  assert.equal(items.length, 4);

  // Check descending sorting by updatedAt
  // 1. doc-uuid-2 (2026-11-20)
  // 2. doc-uuid-1 (2026-10-20)
  // 3. legacy month 1 (2026-10-15)
  // 4. legacy month 0 (2026-09-30)
  assert.equal(items[0].id, "new-doc-uuid-2");
  assert.equal(items[1].id, "new-doc-uuid-1");
  assert.equal(items[2].id, "legacy-1");
  assert.equal(items[3].id, "legacy-0");

  // Every single item has grade, academicYear, month, and title
  for (const item of items) {
    assert.ok(item.grade && item.grade.trim().length > 0, `Grade should exist for ${item.id}`);
    assert.ok(item.academicYear && item.academicYear.trim().length > 0, `Academic year should exist for ${item.id}`);
    assert.ok(item.month && item.month.trim().length > 0, `Month should exist for ${item.id}`);
    assert.ok(item.title && item.title.trim().length > 0, `Title should exist for ${item.id}`);
  }
});

test("buildMaarifList deduplicates reports so the same report never appears twice", () => {
  const duplicateArchive: ToolArchive = {
    version: 1,
    documents: [sampleNewDocument1, sampleNewDocument1, sampleNewDocument2],
  };

  const duplicateLegacy: SavedReport[] = [
    sampleLegacyReports[0],
    sampleLegacyReports[0],
    sampleLegacyReports[1],
  ];

  const items = buildMaarifList({
    legacyReports: duplicateLegacy,
    toolArchive: duplicateArchive,
  });

  assert.equal(items.length, 4);
  const ids = items.map((i) => i.id);
  assert.equal(new Set(ids).size, 4);
});

test("formatClassLabel handles different combinations of grade and classId", () => {
  assert.equal(formatClassLabel(sampleNewDocument1), "5. Sınıf (5/A)");
  assert.equal(
    formatClassLabel({
      ...sampleNewDocument1,
      classId: "5-c",
      fields: { ...sampleNewDocument1.fields, grade: "5" },
    }),
    "5. Sınıf (5/C)"
  );
  assert.equal(
    formatClassLabel({
      ...sampleNewDocument1,
      classId: "custom-class",
      fields: { ...sampleNewDocument1.fields, grade: "7" },
    }),
    "7. Sınıf"
  );
});

test("buildMaarifList handles empty or null data gracefully", () => {
  assert.deepEqual(buildMaarifList({ legacyReports: [], toolArchive: null }), []);
  assert.deepEqual(
    buildMaarifList({ legacyReports: [], toolArchive: { version: 1, documents: [] } }),
    []
  );
});

test("resolveMaarifRouteParams opens legacy editor for old reports and new editor for new reports", () => {
  // Legacy report clicked: URL has ?ay=1
  const legacyRoute = resolveMaarifRouteParams({ ay: "1" });
  assert.equal(legacyRoute.startLegacy, true);
  assert.equal(legacyRoute.initialDocumentId, undefined);

  // New report clicked: URL has ?id=doc-uuid-1
  const newRoute = resolveMaarifRouteParams({ id: "doc-uuid-1" });
  assert.equal(newRoute.startLegacy, false);
  assert.equal(newRoute.initialDocumentId, "doc-uuid-1");

  // Default route without params
  const defaultRoute = resolveMaarifRouteParams({});
  assert.equal(defaultRoute.startLegacy, false);
  assert.equal(defaultRoute.initialDocumentId, undefined);
});

test("selectInitialDocument opens requested saved document with saved content intact", () => {
  // When targetId matches sampleNewDocument2
  const selected = selectInitialDocument(sampleNewArchive.documents, "doc-uuid-2");
  assert.ok(selected);
  assert.equal(selected.id, "doc-uuid-2");
  assert.equal(selected.title, "6/B Kasım Ayı Maarif Raporu");
  assert.equal(selected.fields.grade, "6");
  assert.equal(selected.fields.month, "Kasım");

  // When targetId matches sampleNewDocument1
  const selected1 = selectInitialDocument(sampleNewArchive.documents, "doc-uuid-1");
  assert.ok(selected1);
  assert.equal(selected1.id, "doc-uuid-1");
  assert.equal(selected1.title, "5/A Ekim Ayı Maarif Raporu");
  assert.equal(selected1.classId, "5-a");

  // Fallback when targetId not found
  const fallback = selectInitialDocument(sampleNewArchive.documents, "non-existent-id");
  assert.equal(fallback?.id, "doc-uuid-1");

  // Default when no targetId provided
  const first = selectInitialDocument(sampleNewArchive.documents);
  assert.equal(first?.id, "doc-uuid-1");
});
