"use client";

import { useState } from "react";
import type { Scenario } from "./model";
import { scenarioErrors } from "./model";

type Props = {
  disabled: boolean;
  grade?: number;
  onImport: (scenarios: Scenario[]) => boolean | Promise<boolean>;
};

type MebScenario = Scenario & {
  term: number;
  examNumber: number;
  scenarioNumber: number;
};

const SOURCE =
  "https://cdn.eba.gov.tr/yardimcikaynaklar/2026/09/KSDT/turkce2.xlsx";

const NOTE =
  "7. sınıf 1. dönem 2. sınav için bu dosyada senaryo dağılımı bulunmuyor.";

const button =
  "rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50";

export default function MebScenarioImport({
  disabled,
  grade,
  onImport,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(scenarios: Scenario[], note = "") {
    if (grade) scenarios = scenarios.filter(row=>row.grade===grade);
    if (
      !scenarios.length ||
      scenarios.some(
        (scenario) => scenarioErrors(scenario).length > 0
      ) ||
      new Set(scenarios.map((scenario) => scenario.id)).size !==
        scenarios.length
    ) {
      throw new Error(
        "Senaryo dağılımları geçersiz. Mevcut kayıtlar değiştirilmedi."
      );
    }

    if (!await onImport(scenarios)) {
      throw new Error(
        "Senaryolar kaydedilemedi. Mevcut kayıtlar korunuyor."
      );
    }

    setMessage(
      `${scenarios.length} senaryo kaydedildi. ` + note
    );
  }

  async function load() {
    if (busy || disabled) return;

    setBusy(true);
    setMessage("MEB dosyası indiriliyor…");

    try {
      const response = await fetch("/api/meb-senaryolar", {
        cache: "no-store",
        signal: AbortSignal.timeout(40000),
      });

      const result = (await response.json()) as {
        scenarios?: Scenario[];
        note?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.error || "MEB bağlantısı kurulamadı."
        );
      }

      if (!Array.isArray(result.scenarios)) {
        throw new Error("Gelen dosyada senaryo bulunamadı.");
      }

      await save(result.scenarios, result.note);
    } catch (error) {
      setMessage(
        (error instanceof Error
          ? error.message
          : "Senaryolar alınamadı.") +
          " İndirdiğin dosyayı Excel yükleme düğmesiyle seçebilirsin."
      );
    } finally {
      setBusy(false);
    }
  }

  async function upload(file?: File) {
    if (!file || busy || disabled) return;

    setBusy(true);
    setMessage("Excel dosyası okunuyor…");

    try {
      if (!/\.(xlsx|xls|ods|csv)$/i.test(file.name)) {
        throw new Error("MEB'in Excel (.xlsx/.xls/.ods) veya .csv dosyasını seç.");
      }

      if (file.size > 25 * 1024 * 1024) {
        throw new Error("Dosya en fazla 25 MB olabilir.");
      }

      const XLSX = await import("xlsx");

            const fileBuffer = await file.arrayBuffer();

      // Eğitim yılı başlıkta yoksa doğruladığımız
      // resmî dosyanın parmak iziyle kontrol et.
      const digest = await crypto.subtle.digest(
        "SHA-256",
        fileBuffer
      );

      const fingerprint = Array.from(
        new Uint8Array(digest)
      )
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");

      const verifiedFingerprint =
        "6405d02aaaadaa4d25a3ce54954dd256a045da9f35d49ee806a3b29565a82cee";

      const workbook = XLSX.read(fileBuffer, {
        type: "array",
      });

      const scenarios: MebScenario[] = [];

      let matchingYear =
        fingerprint === verifiedFingerprint;

      for (const sheetName of workbook.SheetNames) {
        const grade = Number(
          sheetName.match(/^\s*([5-8])\s*[. ]/u)?.[1]
        );

        if (!grade) continue;

        const sheet = workbook.Sheets[sheetName];

        if (!sheet["!ref"]) continue;

        const range = XLSX.utils.decode_range(sheet["!ref"]);

        if (range.e.r > 1000 || range.e.c > 100) {
          throw new Error(
            "Excel tablosunun yapısı beklenenden farklı."
          );
        }

        const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
          header: 1,
          defval: null,
          blankrows: true,
        });

        if (
          rows.slice(0, 9).some((row) =>
            row.some(
              (value) =>
                typeof value === "string" &&
                /2026\s*[-–—]\s*2027/u.test(value)
            )
          )
        ) {
          matchingYear = true;
        }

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

        for (
          let column = 0;
          column < columnCount;
          column++
        ) {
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
                "Senaryonun dönem veya sınav numarası okunamadı."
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
                  `${grade}. sınıf tablosunda geçersiz soru adedi bulundu.`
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
              source:
                `Yüklenen Excel: ${file.name} · ` +
                `Referans kaynak: ${SOURCE}`,
              requirements,
            });
          }
        }
      }

      if (!matchingYear) {
        throw new Error(
          "Bu okuyucu 2026–2027 dosyası içindir. Dosyadaki eğitim yılı doğrulanamadı."
        );
      }

      if (!scenarios.length) {
        throw new Error(
          "Senaryo bulunamadı. MEB'in Türkçe konu-soru dağılım Excel dosyasını seç."
        );
      }

      await save(scenarios, NOTE);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Excel dosyası okunamadı."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
      <h2 className="text-lg font-bold text-blue-950">
        📥 MEB senaryolarını ekle
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        2026–2027 birinci dönem Türkçe senaryolarını
        internetten getir veya indirdiğin Excel dosyasını
        yükle. Kazanımlar ve soru adetleri otomatik ayrılır.
        Aynı senaryo tekrar eklenirse güncellenir.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy || disabled}
          onClick={() => void load()}
          className={button}
        >
          MEB senaryolarını getir
        </button>

        <label
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700 ${
            busy || disabled
              ? "pointer-events-none opacity-50"
              : ""
          }`}
        >
          📂 MEB Excel dosyasını yükle

          <input
            type="file"
            className="sr-only"
            aria-label="MEB senaryo Excel dosyası"
            accept=".xlsx,.xls,.ods,.csv"
            disabled={busy || disabled}
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      </div>

      <a
        href={SOURCE}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
      >
        Resmî Excel dosyasını aç / indir →
      </a>

      {busy && (
        <p className="mt-3 text-sm text-blue-800">
          İşlem sürüyor…
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-white p-3 text-sm text-blue-900"
        >
          {message}
        </p>
      )}
    </section>
  );
}
