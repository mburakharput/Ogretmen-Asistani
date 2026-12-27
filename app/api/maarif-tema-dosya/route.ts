import { readFile } from "node:fs/promises";
import path from "node:path";
import { unzipSync } from "fflate";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

export const runtime = "nodejs";

const THEME_FILES: Record<string, string> = {
  "tema-1": "tema-1-oyun-dunyasi.zip",
  "tema-2": "tema-2-ataturku-tanimak.zip",
  "tema-3": "tema-3-duygularimi-taniyorum.zip",
};

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store, private" } });

function classifyEntry(name: string): "student" | "teacher" | "example" | "excel" {
  const parts = name.split("/");
  const folder = parts.length > 1 ? parts[0] : "";
  const base = parts[parts.length - 1] || name;

  if (/\.xlsx$/i.test(base)) {
    return /örnek/i.test(name) ? "example" : "excel";
  }
  if (/örnek/i.test(name)) return "example";
  if (/^02-/i.test(folder) || /öğretmen/i.test(folder) || /\(öğretmen\)/i.test(base)) return "teacher";
  if (/^01-/i.test(folder) || /\(öğrenci\)/i.test(base)) return "student";
  return "student";
}

function cleanDisplayName(rawPath: string): string {
  const base = rawPath.split("/").pop() || rawPath;
  // Windows CP857/mojibake filename fix for the single corrupted entry in Theme 2 zip
  return base
    .replace(/™§/g, "ğ")
    .replace(/€al Ÿma Kƒ§ tlar /g, "Çalışma Kâğıtları")
    .replace(/G”revi/g, "Görevi")
    .replace(/Uygulamas /g, "Uygulaması")
    .replace(/\s+\(/g, " (")
    .replace(/\.docx$/i, "")
    .replace(/\.xlsx$/i, " (Excel)")
    .trim();
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const themeId = url.searchParams.get("theme") || "tema-1";
    const zipFile = THEME_FILES[themeId];
    if (!zipFile) return json({ error: "Tema paketi bulunamadı." }, 404);

    const zipPath = path.join(process.cwd(), "public", "maarif-tema", zipFile);
    const zipBytes = new Uint8Array(await readFile(zipPath));
    const entries = unzipSync(zipBytes);
    const entryKeys = Object.keys(entries).filter((k) => /\.(docx|xlsx)$/i.test(k));

    const indexParam = url.searchParams.get("index");
    if (indexParam === null) {
      return json({
        themeId,
        files: entryKeys.map((name, index) => ({
          index,
          title: cleanDisplayName(name),
          format: name.toLowerCase().endsWith(".xlsx") ? "xlsx" : "docx",
          group: classifyEntry(name),
        })),
      });
    }

    const idx = Number(indexParam);
    if (!Number.isInteger(idx) || idx < 0 || idx >= entryKeys.length) {
      return json({ error: "Belge bulunamadı." }, 404);
    }

    const key = entryKeys[idx];
    const data = entries[key];
    const format = key.toLowerCase().endsWith(".xlsx") ? "xlsx" : "docx";

    if (format === "xlsx") {
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const html = XLSX.utils.sheet_to_html(sheet, { editable: false });
      return json({
        title: cleanDisplayName(key),
        format,
        sheetNames: workbook.SheetNames,
        html,
      });
    }

    const result = await mammoth.convertToHtml(
      { buffer: Buffer.from(data) },
      {
        convertImage: mammoth.images.imgElement(async (image) => {
          const base64 = await image.read("base64");
          return { src: `data:${image.contentType};base64,${base64}` };
        }),
      }
    );

    return json({
      title: cleanDisplayName(key),
      format,
      html: result.value,
    });
  } catch (error) {
    console.error("[maarif-tema-dosya]", error);
    return json({ error: "Tema dosyası açılamadı." }, 500);
  }
}
