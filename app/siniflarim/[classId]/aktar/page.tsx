"use client";
import ReturnLink from "../../../components/ReturnLink";


import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import readExcelFile, { type Sheet } from "read-excel-file/browser";
import { getClassById } from "../../../data/school";
import { createClient } from "../../../../utils/supabase/client";

type PreviewStudent = {
  row: number;
  first_name: string;
  last_name: string;
  student_no: number;
  bep: boolean;
  inclusion: boolean;
  issues: string[];
};

function text(value: unknown) {
  return value === null || value === undefined
    ? ""
    : String(value).trim();
}

function normalize(value: unknown) {
  return text(value).toLocaleLowerCase("tr-TR");
}

function parseFlag(value: unknown): boolean | null {
  const valueText = normalize(value);

  if (["", "hayır", "hayir", "false", "0", "yok"].includes(valueText)) {
    return false;
  }

  if (["evet", "true", "1", "var", "x"].includes(valueText)) {
    return true;
  }

  return null;
}

export default function OgrenciAktarPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const currentClass = getClassById(classId);
  const busy = useRef(false);

  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [students, setStudents] = useState<PreviewStudent[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function checkSheet(sheet: Sheet) {
    const rows = sheet.data;
    const headers = (rows[0] ?? []).map(normalize);

    const numberColumn = headers.indexOf("öğrenci no");
    const firstNameColumn = headers.indexOf("ad");
    const lastNameColumn = headers.indexOf("soyad");
    const bepColumn = headers.indexOf("bep");
    const inclusionColumn = headers.indexOf("kaynaştırma");

    if (
      numberColumn < 0 ||
      firstNameColumn < 0 ||
      lastNameColumn < 0
    ) {
      setError(
        "Seçilen sayfanın ilk satırında Öğrenci No, Ad ve Soyad başlıkları bulunmalı."
      );
      return;
    }

    const preview: PreviewStudent[] = [];

    rows.slice(1).forEach((row, index) => {
      if (row.every((cell) => text(cell) === "")) return;

      const firstName = text(row[firstNameColumn]);
      const lastName = text(row[lastNameColumn]);
      const numberText = text(row[numberColumn]);
      const number = Number(numberText);
      const bep = parseFlag(bepColumn < 0 ? "" : row[bepColumn]);
      const inclusion = parseFlag(
        inclusionColumn < 0 ? "" : row[inclusionColumn]
      );
      const issues: string[] = [];

      if (!firstName) issues.push("Ad eksik");
      if (!lastName) issues.push("Soyad eksik");

      if (
        !numberText ||
        !Number.isSafeInteger(number) ||
        number < 1
      ) {
        issues.push("Öğrenci numarası geçersiz");
      }

      if (bep === null) issues.push("BEP: Evet veya Hayır yaz");
      if (inclusion === null) {
        issues.push("Kaynaştırma: Evet veya Hayır yaz");
      }

      preview.push({
        row: index + 2,
        first_name: firstName,
        last_name: lastName,
        student_no: number,
        bep: bep ?? false,
        inclusion: inclusion ?? false,
        issues,
      });
    });

    if (preview.length === 0) {
      setError("Seçilen sayfada aktarılacak öğrenci bulunamadı.");
      return;
    }

    if (preview.length > 500) {
      setError("Tek seferde en fazla 500 öğrenci aktarabilirsin.");
      return;
    }

    const frequencies = new Map<number, number>();

    for (const student of preview) {
      if (
        Number.isSafeInteger(student.student_no) &&
        student.student_no > 0
      ) {
        frequencies.set(
          student.student_no,
          (frequencies.get(student.student_no) ?? 0) + 1
        );
      }
    }

    const numbers = [...frequencies.keys()];
    const existingNumbers = new Set<number>();
    const supabase = createClient();

    for (let index = 0; index < numbers.length; index += 100) {
      const { data, error: queryError } = await supabase
        .from("students")
        .select("student_no")
        .eq("class_id", classId)
        .in("student_no", numbers.slice(index, index + 100));

      if (queryError) {
        setError("Mevcut öğrenciler kontrol edilemedi. Sayfayı yeniden seç.");
        return;
      }

      for (const student of data ?? []) {
        existingNumbers.add(Number(student.student_no));
      }
    }

    for (const student of preview) {
      if ((frequencies.get(student.student_no) ?? 0) > 1) {
        student.issues.push("Seçilen sayfada aynı numara tekrar ediyor");
      }

      if (existingNumbers.has(student.student_no)) {
        student.issues.push("Bu numara sınıfta zaten kayıtlı");
      }
    }

    setStudents(preview);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || busy.current) return;

    setSheets([]);
    setSelectedSheet("");
    setStudents([]);
    setError("");
    setFileName(file.name);

    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setError("Lütfen .xlsx biçiminde bir Excel dosyası seç.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Dosya boyutu en fazla 5 MB olabilir.");
      return;
    }

    busy.current = true;
    setReading(true);

    try {
      const workbook = await readExcelFile(file);

      if (workbook.length === 0) {
        setError("Dosyada Excel sayfası bulunamadı.");
        return;
      }

      setSheets(workbook);
    } catch {
      setError("Dosya okunamadı. Şifresiz bir .xlsx dosyası seç.");
    } finally {
      busy.current = false;
      setReading(false);
    }
  }

  async function handleSheetChange(
    event: ChangeEvent<HTMLSelectElement>
  ) {
    if (busy.current) return;

    const value = event.target.value;
    setSelectedSheet(value);
    setStudents([]);
    setError("");

    if (value === "") return;

    const sheet = sheets[Number(value)];
    if (!sheet) return;

    busy.current = true;
    setReading(true);

    try {
      await checkSheet(sheet);
    } catch {
      setError("Sayfa kontrol edilemedi. Lütfen yeniden seç.");
    } finally {
      busy.current = false;
      setReading(false);
    }
  }

  async function handleSave() {
    if (
      busy.current ||
      selectedSheet === "" ||
      students.length === 0 ||
      students.some((student) => student.issues.length > 0)
    ) {
      return;
    }

    busy.current = true;
    setSaving(true);
    setError("");

    try {
      const supabase = createClient();
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setError("Oturumun açık değil. Önce giriş yap.");
        return;
      }

      const records = students.map((student) => ({
        first_name: student.first_name,
        last_name: student.last_name,
        student_no: student.student_no,
        class_id: classId,
        bep: student.bep,
        inclusion: student.inclusion,
      }));

      const { error: insertError } = await supabase
        .from("students")
        .insert(records);

      if (insertError) {
        setError(
          insertError.code === "23505"
            ? "Numaralardan biri artık kayıtlı. Excel sayfasını yeniden seçerek kontrol et."
            : "Aktarım tamamlanamadı. Hesap izinlerini ve bağlantını kontrol et."
        );
        setStudents([]);
        return;
      }

      router.replace(`/siniflarim/${classId}`);
      router.refresh();
    } catch {
      setStudents([]);
      setError(
        "Bağlantı kesildi. Yeniden denemeden önce sınıf listesini kontrol et."
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  if (!currentClass) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <h1 className="text-xl font-bold">Sınıf bulunamadı</h1>
        <ReturnLink fallbackHref="/siniflarim" className="mt-4 inline-block text-blue-600">
          ← Sınıflarıma dön
        </ReturnLink>
      </main>
    );
  }

  const invalidCount = students.filter(
    (student) => student.issues.length > 0
  ).length;

  const sheetName =
    selectedSheet === ""
      ? ""
      : sheets[Number(selectedSheet)]?.sheet ?? "";

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <ReturnLink
          fallbackHref={`/siniflarim/${classId}`}
          className="mb-6 inline-block text-sm font-semibold text-blue-600"
        >
          ← {currentClass.name} sınıfına dön
        </ReturnLink>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ui-page-header">
          <h1 className="text-2xl font-bold">Excel’den Öğrenci Aktar</h1>
          <p className="mt-2 text-sm text-slate-500">
            Dosyayı ve içindeki öğrenci listesinin bulunduğu sayfayı seç.
          </p>

          <div className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
            <p>
              İlk satırın başlıkları: <strong>Öğrenci No, Ad, Soyad</strong>
            </p>
            <p className="mt-2">
              İsteğe bağlı sütunlar: <strong>BEP, Kaynaştırma</strong>.
              Evet veya Hayır yazabilirsin.
              Boş bırakılanlar Hayır kabul edilir.
            </p>
          </div>

          <label
            htmlFor="excelFile"
            className="mb-2 mt-6 block text-sm font-semibold"
          >
            Excel dosyası seç (.xlsx)
          </label>
          <input
            id="excelFile"
            type="file"
            accept=".xlsx"
            disabled={reading || saving}
            onChange={handleFile}
            className="block w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:font-semibold file:text-blue-700"
          />

          {fileName && (
            <p className="mt-3 text-sm text-slate-500">{fileName}</p>
          )}

          {sheets.length > 0 && (
            <div className="mt-5">
              <label
                htmlFor="sheetSelect"
                className="mb-2 block text-sm font-semibold"
              >
                Excel sayfası seç
              </label>
              <select
                id="sheetSelect"
                value={selectedSheet}
                disabled={reading || saving}
                onChange={handleSheetChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
              >
                <option value="">Bir sayfa seç…</option>
                {sheets.map((sheet, index) => (
                  <option key={index} value={String(index)}>
                    {sheet.sheet}
                  </option>
                ))}
              </select>
            </div>
          )}

          {reading && (
            <p role="status" className="mt-4 text-sm text-blue-600">
              Dosya veya seçilen sayfa kontrol ediliyor…
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{error}</p>
              <Link
                href="/giris"
                className="mt-2 inline-block font-semibold underline"
              >
                Giriş ekranını aç
              </Link>
            </div>
          )}

          {students.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-bold">Aktarım Önizlemesi</h2>

              <div className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                <p>
                  Excel sayfası: <strong>{sheetName}</strong>
                </p>
                <p className="mt-1">
                  Kaydedilecek sınıf: <strong>{currentClass.name}</strong>
                </p>
                <p className="mt-2">
                  Sayfa adı sınıfı değiştirmez. Listeyi doğru sınıfa
                  aktardığını kontrol et.
                </p>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {students.length} öğrenci • {invalidCount} sorunlu satır
              </p>

              {invalidCount > 0 && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  İşaretli satırları Excel’de düzeltip dosyayı yeniden seç.
                  Tüm satırlar uygun olduğunda aktarım açılacak.
                </p>
              )}

              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="p-3">Excel Satırı</th>
                      <th className="p-3">No</th>
                      <th className="p-3">Ad Soyad</th>
                      <th className="p-3">BEP</th>
                      <th className="p-3">Kaynaştırma</th>
                      <th className="p-3">Durum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.row}
                        className={
                          student.issues.length > 0
                            ? "border-t border-slate-100 bg-red-50"
                            : "border-t border-slate-100"
                        }
                      >
                        <td className="p-3">{student.row}</td>
                        <td className="p-3">
                          {Number.isFinite(student.student_no)
                            ? student.student_no
                            : "—"}
                        </td>
                        <td className="p-3">
                          {student.first_name} {student.last_name}
                        </td>
                        <td className="p-3">
                          {student.bep ? "Evet" : "Hayır"}
                        </td>
                        <td className="p-3">
                          {student.inclusion ? "Evet" : "Hayır"}
                        </td>
                        <td className="p-3">
                          {student.issues.length > 0 ? (
                            <span className="text-red-700">
                              {student.issues.join(" • ")}
                            </span>
                          ) : (
                            <span className="text-emerald-700">Uygun</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || reading || invalidCount > 0}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Aktarılıyor…"
                  : `${students.length} Öğrenciyi ${currentClass.name} Sınıfına Kaydet`}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}