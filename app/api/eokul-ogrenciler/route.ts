import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { isSameLocalOrigin } from "../local-origin";
import { classes, school } from "../../data/school";
import {
  missingRosterStudents,
  rosterChanges,
  validateRosterApproval,
  validateRosterSource,
} from "../../e-okul/roster-sync-model";
import { getLocalDb } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store, private" } });

export async function POST(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return json({ error: "Geçersiz istek." }, 403);
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 100000) return json({ error: "Liste çok büyük." }, 413);
    const body = JSON.parse(raw);

    // 5-8. sınıfların tamamını destekler (eski grade===5 kısıtı kaldırıldı)
    if (
      !["preview", "apply"].includes(body.action) ||
      !classes.some((c) => c.id === body.classId) ||
      typeof body.year !== "string" ||
      ![1, 2].includes(body.term)
    ) {
      return json({ error: "Sınıf, yıl veya dönem geçersiz." }, 400);
    }

    const source = validateRosterSource(body.source);
    const db = getLocalDb();
    const profile = db.getPreference("profile");
    const year = profile.payload?.academicYear ?? school.academicYear;
    if (body.year.replace(/\D/g, "") !== String(year).replace(/\D/g, "")) {
      return json({ error: "Öğretim yılı değişti. Sayfayı yenile." }, 409);
    }

    const existing: Array<{ id: string; student_no: string; first_name: string; last_name: string }> = db
      .listStudents(body.classId)
      .map((s: { id: string; student_no: string; first_name: string; last_name: string }) => ({
        id: String(s.id),
        student_no: String(s.student_no),
        first_name: s.first_name,
        last_name: s.last_name,
      }));

    const changes = rosterChanges(source, existing);
    const fingerprint = createHash("sha256")
      .update(JSON.stringify({ user: "local-teacher", classId: body.classId, year, term: body.term, source, existing }))
      .digest("hex");
    const missingStudents = missingRosterStudents(source, existing);
    const missing = missingStudents.length;

    if (body.action === "preview") {
      return json({ changes, fingerprint, missing, missingStudents });
    }
    if (body.fingerprint !== fingerprint) {
      return json({ error: "Liste değişti. Yeniden önizle; kayıtlar korunuyor." }, 409);
    }

    const review =
      body.automatic === true
        ? changes.map((change) => ({ ...change, approved: change.kind !== "conflict" }))
        : body.review;
    if (!Array.isArray(review) || review.length !== changes.length) {
      return json({ error: "Önizlemeyi kontrol et." }, 400);
    }

    const removeMissing = body.automatic === true || body.syncOfficialRoster === true;
    const approvedList: Array<{ no: string; firstName: string; lastName: string }> = [];
    for (let i = 0; i < changes.length; i++) {
      const change = changes[i];
      if (change.kind === "same") {
        const cur = existing.find((s) => s.student_no === change.no);
        if (cur) approvedList.push({ no: cur.student_no, firstName: cur.first_name, lastName: cur.last_name });
        continue;
      }
      const names = validateRosterApproval(change, review[i]);
      if (names) {
        approvedList.push({ no: change.no, firstName: names.first_name, lastName: names.last_name });
      }
    }

    const syncResult = db.syncRoster(body.classId, approvedList, { removeMissing });
    return json({
      applied: syncResult.inserted + syncResult.updated,
      removed: syncResult.removed,
      missing: Math.max(0, missing - syncResult.removed),
      skipped: Math.max(0, changes.filter((c) => c.kind !== "same").length - (syncResult.inserted + syncResult.updated)),
    });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Öğrenci aktarımı tamamlanamadı.", applied: 0, removed: 0, partial: false },
      400
    );
  }
}
