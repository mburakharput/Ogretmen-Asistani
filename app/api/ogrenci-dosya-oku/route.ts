import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { isSameLocalOrigin } from "../local-origin";
import { parseRosterFromRows, parseRosterFromText } from "../../data/smart-roster-parser";

export const runtime = "nodejs";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store, private" } });

export async function POST(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) return json({ error: "Geçersiz istek." }, 403);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "Bir dosya seçin." }, 400);
    if (file.size > 10 * 1024 * 1024) return json({ error: "Dosya en fazla 10 MB olabilir." }, 413);

    const ext = file.name.toLowerCase().split(".").pop() || "";
    const buffer = Buffer.from(await file.arrayBuffer());

    if (ext === "xlsx" || ext === "xls" || ext === "ods" || ext === "csv" || ext === "tsv") {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheets = workbook.SheetNames.map((name) => {
        const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], { header: 1, defval: "" });
        return { name, students: parseRosterFromRows(rows) };
      });
      return json({ sheets });
    }

    if (ext === "docx") {
      const result = await mammoth.extractRawText({ buffer });
      return json({
        sheets: [{ name: "Word Belgesi", students: parseRosterFromText(result.value) }],
      });
    }

    if (ext === "txt" || ext === "md" || ext === "rtf") {
      const raw = buffer.toString("utf8");
      const text = ext === "rtf" ? raw.replace(/\\[a-z]+-?\d*\s?/gi, " ").replace(/[{}]/g, " ") : raw;
      return json({
        sheets: [{ name: "Metin Dosyası", students: parseRosterFromText(text) }],
      });
    }

    return json({ error: `Desteklenmeyen dosya türü: .${ext}` }, 400);
  } catch (error) {
    console.error("[ogrenci-dosya-oku]", error);
    return json({ error: "Dosya okunamadı. Dosyanın şifresiz ve okunabilir olduğunu kontrol edin." }, 500);
  }
}
