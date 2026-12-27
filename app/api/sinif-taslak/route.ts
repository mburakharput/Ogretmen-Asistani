import { readFile } from "node:fs/promises";
import path from "node:path";
import { isSameLocalOrigin } from "../local-origin";
import catalog from "../../data/class-templates.json";
import { validDraft, type Template } from "../../data/class-template-model";
import { renderTemplate } from "../../../lib/class-templates/render";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return Response.json({ error: "Geçersiz istek." }, { status: 403 });
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 500000) return Response.json({ error: "Form çok büyük." }, { status: 413 });
    const draft = JSON.parse(raw);
    if (!validDraft(draft)) return Response.json({ error: "Form bilgileri geçersiz." }, { status: 400 });
    const template = catalog.find((t) => t.id === draft.templateId) as Template | undefined;
    if (!template) return Response.json({ error: "Taslak bulunamadı." }, { status: 404 });
    const bytes = await readFile(path.join(process.cwd(), "lib", "class-templates", "assets", template.asset));
    const result = renderTemplate(bytes, template, draft);
    const filename = template.id + "." + template.format;
    return new Response(result, {
      headers: {
        "Content-Type":
          template.format === "docx"
            ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Belge oluşturulamadı." }, { status: 400 });
  }
}
