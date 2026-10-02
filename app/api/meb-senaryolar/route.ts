import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import type { Scenario } from "../../sinavlar/model";

export const runtime = "nodejs";

const SOURCE =
  "https://cdn.eba.gov.tr/yardimcikaynaklar/2026/09/KSDT/turkce2.xlsx";

const SOURCE_PAGE =
  "https://odsgm.meb.gov.tr/www/1donem-konu-soru-dagilim-tablolari-2026-2027/icerik/1724";

type MebScenario = Scenario & {
  term: number;
  examNumber: number;
  scenarioNumber: number;
};

export async function GET() {
  try {
    const response = await fetch(SOURCE, {
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(
        "MEB dosyası şu anda indirilemiyor. Biraz sonra tekrar dene."
      );
    }

    const buffer = await response.arrayBuffer();

    if (buffer.byteLength > 5 * 1024 * 1024) {
      throw new Error("Kaynak dosya beklenen boyutu aşıyor.");
    }

    const workbook = XLSX.read(buffer, {
      type: "array",
    });

    const scenarios: MebScenario[] = [];

    for (const sheetName of workbook.SheetNames) {
      const grade = Number(sheetName.match(/[5-8]/)?.[0]);

      if (!grade) continue;

      const sheet = workbook.Sheets[sheetName];

      if (!sheet["!ref"]) continue;

      const range = XLSX.utils.decode_range(sheet["!ref"]);

      if (range.e.r > 1000 || range.e.c > 100) {
        throw new Error("MEB tablosunun yapısı beklenenden farklı.");
      }

      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: null,
        blankrows: true,
      });

      const outcomes: Array<{
        row: number;
        code: string;
      }> = [];

      rows.forEach((row, rowIndex) => {
        for (const value of row) {
          if (typeof value !== "string") continue;

          const match = value
            .trim()
            .match(
              /^(T\.(?:[OY]\.)?\d+\.(?:\d+\.)?\d+)\.\s*/u
            );

          if (match) {
            outcomes.push({
              row: rowIndex,
              code: match[1],
            });
            break;
          }
        }
      });

      let examNumber = 0;

      const columnCount = Math.max(
        0,
        ...rows.map((row) => row.length)
      );

      for (let column = 0; column < columnCount; column++) {
        for (
          let rowIndex = 0;
          rowIndex < Math.min(9, rows.length);
          rowIndex++
        ) {
          const value = rows[rowIndex][column];

          if (typeof value !== "string") continue;

          const examHeader = value.match(
            /1\.\s*Dönem\s*([12])\.\s*Ortak/iu
          );

          if (examHeader) {
            examNumber = Number(examHeader[1]);
          }

          const scenarioHeader = value
            .trim()
            .match(/^Senaryo\s+(\d+)/iu);

          if (!scenarioHeader) continue;

          if (!examNumber) {
            throw new Error(
              "Bir senaryonun sınav numarası belirlenemedi."
            );
          }

          const requirements: Scenario["requirements"] = [];

          for (const outcome of outcomes) {
            const count = rows[outcome.row][column];

            if (
              count === null ||
              count === undefined ||
              count === ""
            ) {
              continue;
            }

            if (
              typeof count !== "number" ||
              !Number.isInteger(count) ||
              count < 1 ||
              count > 100
            ) {
              throw new Error(
                `${grade}. sınıf tablosunda geçersiz soru sayısı bulundu.`
              );
            }

            requirements.push({
              outcome: outcome.code,
              count,
            });
          }

          if (!requirements.length) {
            throw new Error(
              "Bir senaryonun kazanım dağılımı okunamadı."
            );
          }

          const scenarioNumber = Number(scenarioHeader[1]);

          scenarios.push({
            id:
              `meb-2026-2027-turkce-${grade}` +
              `-1-${examNumber}-${scenarioNumber}`,
            title:
              `${grade}. Sınıf Türkçe · ` +
              `1. Dönem ${examNumber}. Sınav · ` +
              `Senaryo ${scenarioNumber}`,
            subject: "Türkçe",
            grade,
            program: "2026–2027",
            term: 1,
            examNumber,
            scenarioNumber,
            source: SOURCE,
            requirements,
          });
        }
      }
    }

    if (
      !scenarios.length ||
      new Set(scenarios.map((item) => item.id)).size !==
        scenarios.length
    ) {
      throw new Error(
        "Senaryolar güvenilir biçimde okunamadı. Mevcut kayıtlar korunuyor."
      );
    }

    return NextResponse.json({
      scenarios,
      source: SOURCE,
      sourcePage: SOURCE_PAGE,
      fetchedAt: new Date().toISOString(),
      note:
        "7. sınıf 1. dönem 2. sınav için bu dosyada senaryo dağılımı bulunmuyor; bu sınav için senaryo oluşturulmadı.",
    });
    } catch (error) {
    const details = error as Error & {
      cause?: {
        code?: string;
        message?: string;
      };
    };

    const timedOut =
      details.name === "TimeoutError" ||
      details.name === "AbortError";

    return NextResponse.json(
      {
        error: timedOut
          ? "MEB bağlantısı 30 saniyede tamamlanamadı."
          : [
              "MEB dosyasına bağlantı kurulamadı.",
              details.message || "",
              details.cause?.code || "",
              details.cause?.message || "",
            ]
              .filter(Boolean)
              .join(" "),
      },
      { status: 503 }
    );
  }
}