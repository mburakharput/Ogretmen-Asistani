import { NextResponse } from "next/server";
import { requireExamPreparation } from "../exam-preparation";
import { sameDistribution } from "../../sinavlar/exam-preparation";
export async function POST(request: Request) {
  try {
    if (request.headers.get("origin") && new URL(request.headers.get("origin")!).host !== new URL(request.url).host) throw Error("Geçersiz istek.");
    const body = await request.json();
    const checked = await requireExamPreparation(body.context);
    if (body.requirements && (!Array.isArray(body.requirements) || !sameDistribution(body.requirements, checked.scenario.requirements))) throw Error("Senaryo dağılımı değişti. Hazırlık akışına dönüp yeniden kontrol edin.");
    return NextResponse.json({ scenarioRevision: checked.scenario.revision, catalogRevision: checked.catalogRevision, teachingRevision: checked.teachingRevision }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kapsam doğrulanamadı." }, { status: 400, headers: { "Cache-Control": "no-store, private" } });
  }
}
