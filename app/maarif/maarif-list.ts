import { classes } from "../data/school";
import type { ToolArchive, ToolDocument } from "../evraklar/araclar/tool-model";

export const reportMonths = [
  "Eylül 2026",
  "Ekim 2026",
  "Kasım 2026",
  "Aralık 2026",
  "Ocak 2027",
  "Şubat 2027",
  "Mart 2027",
  "Nisan 2027",
  "Mayıs 2027",
  "Haziran 2027",
];

export const reportKey = (month: number) => `maarif-report:2026-2027:${month}`;

export type SavedReport = {
  version: 1;
  month: number;
  title: string;
  html: string;
  updatedAt: string;
};

export function validReport(value: unknown): value is SavedReport {
  if (!value || typeof value !== "object") return false;
  const r = value as SavedReport;
  return (
    r.version === 1 &&
    Number.isInteger(r.month) &&
    r.month >= 0 &&
    r.month < 10 &&
    typeof r.title === "string" &&
    r.title === reportMonths[r.month] &&
    typeof r.html === "string" &&
    r.html.length <= 170000 &&
    typeof r.updatedAt === "string" &&
    Number.isFinite(Date.parse(r.updatedAt))
  );
}

export function resolveMaarifRouteParams(params: {
  ay?: string | string[];
  id?: string | string[];
}): {
  startLegacy: boolean;
  initialDocumentId: string | undefined;
} {
  const ay = typeof params.ay === "string" ? params.ay : Array.isArray(params.ay) ? params.ay[0] : undefined;
  const id = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : undefined;
  const startLegacy = ay !== undefined && id === undefined;
  return {
    startLegacy,
    initialDocumentId: id,
  };
}

export function selectInitialDocument(
  archive: ToolDocument[],
  targetId?: string
): ToolDocument | undefined {
  if (targetId) {
    const match = archive.find((d) => d.id === targetId);
    if (match) return match;
  }
  return archive[0];
}

export type MaarifListItem = {
  id: string;
  rawId: string | number;
  type: "legacy" | "new";
  title: string;
  grade: string;
  academicYear: string;
  month: string;
  updatedAt: string;
  formattedUpdatedAt: string;
  href: string;
  badge: string;
};

export function formatClassLabel(doc: ToolDocument): string {
  const cls = classes.find((c) => c.id === doc.classId);
  const grade = doc.fields.grade?.trim() || (cls ? String(cls.grade) : "");
  if (grade && cls?.name) return `${grade}. Sınıf (${cls.name})`;
  if (grade) return `${grade}. Sınıf`;
  if (cls?.name) return cls.name;
  return doc.classId || "Belirtilmemiş";
}

export function buildMaarifList(params: {
  legacyReports: SavedReport[];
  toolArchive: ToolArchive | null;
}): MaarifListItem[] {
  const items: MaarifListItem[] = [];
  const seenIds = new Set<string>();

  // 1. New Maarif reports (ToolArchive: teacher-tool-v1:maarif-aylik)
  if (params.toolArchive?.documents) {
    for (const doc of params.toolArchive.documents) {
      if (!doc || doc.kind !== "maarif-aylik") continue;
      const itemId = `new-${doc.id}`;
      if (seenIds.has(itemId)) continue;
      seenIds.add(itemId);

      const grade = formatClassLabel(doc);
      const academicYear = doc.year || "2026–2027";
      const month = doc.fields.month?.trim() || (doc.date ? getMonthNameFromDate(doc.date) : "Belirtilmemiş");
      const title = doc.title?.trim() || "Ayrıntılı aylık Maarif raporu";
      const updatedAt = doc.updatedAt || doc.date || "";

      items.push({
        id: itemId,
        rawId: doc.id,
        type: "new",
        title,
        grade,
        academicYear,
        month,
        updatedAt,
        formattedUpdatedAt: formatDate(updatedAt),
        href: `/maarif/rapor-hazirla?id=${encodeURIComponent(doc.id)}`,
        badge: "Otomatik Maarif Raporu",
      });
    }
  }

  // 2. Legacy Maarif reports (SavedReport: maarif-report:2026-2027:${month})
  if (params.legacyReports) {
    for (const report of params.legacyReports) {
      if (!report) continue;
      const itemId = `legacy-${report.month}`;
      if (seenIds.has(itemId)) continue;
      seenIds.add(itemId);

      const monthLabel = reportMonths[report.month] || report.title || "Belirtilmemiş";
      const title = `${report.title} Türkçe Maarif Raporu`;
      const grade = "5. Sınıf";
      const academicYear = "2026–2027";
      const updatedAt = report.updatedAt || "";

      items.push({
        id: itemId,
        rawId: report.month,
        type: "legacy",
        title,
        grade,
        academicYear,
        month: monthLabel,
        updatedAt,
        formattedUpdatedAt: formatDate(updatedAt),
        href: `/maarif/rapor-hazirla?ay=${report.month}`,
        badge: "Önceki Maarif Raporu",
      });
    }
  }

  // Sort by updatedAt descending
  items.sort((a, b) => {
    const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    return (Number.isFinite(timeB) ? timeB : 0) - (Number.isFinite(timeA) ? timeA : 0);
  });

  return items;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "Tarih belirtilmedi";
  const parsed = Date.parse(dateStr);
  if (!Number.isFinite(parsed)) return dateStr;
  return new Date(parsed).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
}

function getMonthNameFromDate(dateStr: string): string {
  const parsed = Date.parse(dateStr);
  if (!Number.isFinite(parsed)) return "Belirtilmemiş";
  return new Intl.DateTimeFormat("tr-TR", { month: "long", timeZone: "Europe/Istanbul" }).format(new Date(parsed));
}
