"use client";
import ReturnLink from "../../../../../components/ReturnLink";
import { StepFlowBar, StepNavFooter } from "../../../../../components/StepFlow";


import Link from "next/link";
import { ChangeEvent, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import mammoth from "mammoth";
import { createClient } from "../../../../../../utils/local-db/client";

type ImportedBook = {
  id: string;
  title: string;
  author: string;
  pageCount: number | null;
  selected: boolean;
  duplicate: boolean;
  warning: string;
};

type ExistingBook = {
  id: number;
  title: string;
  author: string | null;
  page_count: number | null;
};

type ExcelRow = Record<string, unknown>;

export default function ImportClassLibraryPage() {
  const params = useParams<{
    classId: string;
  }>();

  const router = useRouter();

  const classId = params.classId;

  const libraryUrl =
    `/siniflarim/${classId}/kitaplar/kitaplik`;

  const [books, setBooks] = useState<ImportedBook[]>([]);
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState("");
  const [fileType, setFileType] = useState("");

  const [reading, setReading] = useState(false);
  const [importing, setImporting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedBooks = useMemo(
    () =>
      books.filter(
        (book) =>
          book.selected &&
          !book.duplicate &&
          book.title.trim()
      ),
    [books]
  );

  const duplicateCount = useMemo(
    () => books.filter((book) => book.duplicate).length,
    [books]
  );

  const warningCount = useMemo(
    () =>
      books.filter(
        (book) => Boolean(book.warning)
      ).length,
    [books]
  );

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    setError("");
    setSuccess("");
    setBooks([]);
    setFileName(file.name);

    const extension =
      file.name.split(".").pop()?.toLowerCase() ?? "";

    setFileType(extension.toUpperCase());
    setReading(true);

    try {
      let parsedBooks: ImportedBook[] = [];

      if (extension === "xlsx" || extension === "xls") {
        parsedBooks = await readExcelFile(file);
      } else if (extension === "docx") {
        parsedBooks = await readWordFile(file);
      } else if (extension === "pdf") {
        parsedBooks = await readPdfFile(file);
      } else {
        setError(
          "Desteklenmeyen dosya türü. Excel (.xlsx/.xls), Word (.docx) veya PDF (.pdf) seç."
        );
        return;
      }

      parsedBooks = cleanImportedBooks(parsedBooks);

      if (parsedBooks.length === 0) {
        setError(
          "Dosyada aktarılabilecek kitap kaydı bulunamadı."
        );
        return;
      }

      const checkedBooks =
        await checkExistingBooks(parsedBooks);

      setBooks(checkedBooks);
    } catch (err) {
      console.error(err);

      const message =
        err instanceof Error
          ? err.message
          : "Dosya okunurken beklenmeyen bir hata oluştu.";

      setError(message);
    } finally {
      setReading(false);
    }
  }

  async function checkExistingBooks(
    importedBooks: ImportedBook[]
  ) {
    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error(
        "Oturum bilgisi alınamadı. Lütfen yeniden giriş yap."
      );
    }

    const { data, error: loadError } = await supabase
      .from("class_books")
      .select("id, title, author, page_count")
      .eq("class_id", classId);

    if (loadError) {
      throw new Error(
        `Mevcut sınıf kitaplığı kontrol edilemedi: ${loadError.message}`
      );
    }

    const existingBooks =
      (data ?? []) as ExistingBook[];

    return importedBooks.map((book) => {
      const duplicate = existingBooks.some(
        (existingBook) => {
          const sameTitle =
            normalizeText(existingBook.title) ===
            normalizeText(book.title);

          const existingAuthor =
            normalizeText(existingBook.author ?? "");

          const importedAuthor =
            normalizeText(book.author);

          if (!sameTitle) {
            return false;
          }

          if (
            !existingAuthor ||
            !importedAuthor
          ) {
            return true;
          }

          return existingAuthor === importedAuthor;
        }
      );

      return {
        ...book,
        duplicate,
        selected: !duplicate,
      };
    });
  }

  function toggleBook(id: string) {
    setBooks((currentBooks) =>
      currentBooks.map((book) =>
        book.id === id && !book.duplicate
          ? {
              ...book,
              selected: !book.selected,
            }
          : book
      )
    );
  }

  function selectAll() {
    setBooks((currentBooks) =>
      currentBooks.map((book) => ({
        ...book,
        selected: !book.duplicate,
      }))
    );
  }

  function clearSelection() {
    setBooks((currentBooks) =>
      currentBooks.map((book) => ({
        ...book,
        selected: false,
      }))
    );
  }

  function removeBook(id: string) {
    setBooks((currentBooks) =>
      currentBooks.filter((book) => book.id !== id)
    );
  }

  function updateBook(
    id: string,
    field: "title" | "author" | "pageCount",
    value: string
  ) {
    setBooks((currentBooks) =>
      currentBooks.map((book) => {
        if (book.id !== id) {
          return book;
        }

        if (field === "pageCount") {
          const numericValue =
            value.trim() === ""
              ? null
              : Number(value);

          return {
            ...book,
            pageCount:
              numericValue !== null &&
              Number.isInteger(numericValue) &&
              numericValue > 0
                ? numericValue
                : null,
            warning:
              value.trim() !== "" &&
              (!Number.isInteger(numericValue) ||
                numericValue !== null &&
numericValue <= 0)
                ? "Sayfa sayısı geçersiz."
                : "",
          };
        }

        return {
          ...book,
          [field]: value,
          warning:
            field === "title" && !value.trim()
              ? "Kitap adı boş olamaz."
              : book.warning ===
                  "Kitap adı boş olamaz."
                ? ""
                : book.warning,
        };
      })
    );
  }

  async function handleImport() {
    setError("");
    setSuccess("");

    const booksToImport = selectedBooks.filter(
      (book) =>
        book.title.trim() &&
        !book.warning
    );

    if (booksToImport.length === 0) {
      setError(
        "Aktarılacak geçerli bir kitap seçilmedi."
      );
      return;
    }

    setImporting(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError(
          "Oturum bilgisi alınamadı. Lütfen yeniden giriş yap."
        );
        return;
      }

      const rows = booksToImport.map((book) => ({
        class_id: classId,
        title: book.title.trim(),
        author: book.author.trim() || null,
        page_count: book.pageCount,
      }));

      const { error: insertError } = await supabase
        .from("class_books")
        .insert(rows);

      if (insertError) {
        console.error(insertError);

        setError(
          `Kitaplar aktarılamadı: ${insertError.message}`
        );

        return;
      }

      setSuccess(
        `${rows.length} kitap sınıf kitaplığına başarıyla aktarıldı.`
      );

      setBooks((currentBooks) =>
        currentBooks.filter(
          (book) =>
            !booksToImport.some(
              (importedBook) =>
                importedBook.id === book.id
            )
        )
      );

      router.refresh();
    } catch (err) {
      console.error(err);

      setError(
        "Aktarım sırasında beklenmeyen bir hata oluştu."
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
        <ReturnLink
          fallbackHref={libraryUrl}
          className="inline-flex text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          ← Sınıf Kitaplığına dön
        </ReturnLink>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-emerald-50 via-white to-white p-6 md:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-sm">
                📥
              </div>

              <div>
                <p className="text-sm font-semibold text-emerald-600">
                  Sınıf Kitaplığı
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                  Dosyadan Kitap Aktar
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Excel, Word veya PDF dosyasındaki kitapları
                  önce kontrol et, ardından sınıf kitaplığına
                  topluca aktar.
                </p>
              </div>
            </div>
          </div>
        </section>

        <StepFlowBar
          steps={[
            { id: "upload", title: "Dosya Yükle", description: "Excel, Word veya PDF" },
            { id: "preview", title: "Önizle & Aktar", badge: books.length },
          ]}
          currentIndex={step}
          onSelect={setStep}
          ariaLabel="Kitaplık içe aktarma adımları"
        />

        {/* DOSYA SEÇ */}
        {step === 0 && (
        <>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-5 md:grid-cols-3">
            <FormatCard
              icon="📊"
              title="Excel"
              detail=".xlsx ve .xls"
            />

            <FormatCard
              icon="📝"
              title="Word"
              detail=".docx"
            />

            <FormatCard
              icon="📄"
              title="PDF"
              detail=".pdf"
            />
          </div>

          <label className="mt-7 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 px-6 py-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50">
            <span className="text-4xl">📂</span>

            <span className="mt-4 text-base font-bold text-slate-900">
              Dosya Seç
            </span>

            <span className="mt-2 text-sm text-slate-500">
              Excel, Word veya PDF dosyanı buraya yükle
            </span>

            <input
              type="file"
              accept=".xlsx,.xls,.docx,.pdf"
              onChange={handleFileChange}
              disabled={reading || importing}
              className="hidden"
            />
          </label>

          {reading && (
            <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-blue-700">
              ⏳ Dosya okunuyor ve kitaplar hazırlanıyor...
            </div>
          )}

          {fileName && !reading && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <span className="text-xl">📎</span>

              <div>
                <p className="font-semibold text-slate-900">
                  {fileName}
                </p>

                <p className="text-xs text-slate-500">
                  {fileType} dosyası
                </p>
              </div>
            </div>
          )}
        </section>

        {/* BİLGİ */}
        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="font-bold text-blue-900">
            💡 Dosya düzeni
          </h2>

          <p className="mt-2 text-sm leading-6 text-blue-800">
            En iyi sonuç için Excel dosyasında sütunları
            <strong> Kitap Adı</strong>,
            <strong> Yazar</strong> ve
            <strong> Sayfa Sayısı</strong> şeklinde kullan.
            Word ve PDF dosyalarında ise her kitabın ayrı
            satırda olması algılamayı kolaylaştırır.
          </p>

          <p className="mt-2 text-sm leading-6 text-blue-800">
            Örnek:{" "}
            <strong>
              Küçük Prens | Antoine de Saint-Exupéry | 112
            </strong>
          </p>
        </section>

        {/* HATA */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700"
          >
            ❌ {error}
          </div>
        )}

        {/* BAŞARI */}
        {success && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm font-medium text-emerald-700"
          >
            ✅ {success}

            <div className="mt-4">
              <Link
                href={libraryUrl}
                className="inline-flex rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
              >
                Sınıf Kitaplığına Git →
              </Link>
            </div>
          </div>
        )}

        {/* ÖZET */}
        </>
        )}
        {step === 1 && books.length > 0 && (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard
                icon="📚"
                label="Bulunan Kitap"
                value={books.length}
              />

              <SummaryCard
                icon="✅"
                label="Aktarılacak"
                value={selectedBooks.length}
              />

              <SummaryCard
                icon="🔁"
                label="Tekrar"
                value={duplicateCount}
              />

              <SummaryCard
                icon="⚠️"
                label="Uyarı"
                value={warningCount}
              />
            </section>

            {/* ÖNİZLEME */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Aktarım Önizlemesi
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Bilgileri kontrol et. Gerekirse doğrudan
                    burada düzeltebilirsin.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={selectAll}
                    disabled={importing}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    ✓ Tümünü Seç
                  </button>

                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={importing}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Seçimi Kaldır
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="w-16 px-5 py-4">
                        Seç
                      </th>

                      <th className="px-5 py-4">
                        Kitap Adı
                      </th>

                      <th className="px-5 py-4">
                        Yazar
                      </th>

                      <th className="w-36 px-5 py-4">
                        Sayfa
                      </th>

                      <th className="w-36 px-5 py-4">
                        Durum
                      </th>

                      <th className="w-20 px-5 py-4">
                        Sil
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {books.map((book) => (
                      <tr
                        key={book.id}
                        className={
                          book.duplicate
                            ? "bg-amber-50/60"
                            : book.warning
                              ? "bg-red-50/50"
                              : ""
                        }
                      >
                        <td className="px-5 py-4 align-top">
                          <input
                            type="checkbox"
                            checked={book.selected}
                            disabled={
                              book.duplicate ||
                              importing
                            }
                            onChange={() =>
                              toggleBook(book.id)
                            }
                            className="h-5 w-5 rounded border-slate-300"
                          />
                        </td>

                        <td className="px-5 py-4 align-top">
                          <input
                            type="text"
                            value={book.title}
                            disabled={importing}
                            onChange={(event) =>
                              updateBook(
                                book.id,
                                "title",
                                event.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                          />
                        </td>

                        <td className="px-5 py-4 align-top">
                          <input
                            type="text"
                            value={book.author}
                            disabled={importing}
                            onChange={(event) =>
                              updateBook(
                                book.id,
                                "author",
                                event.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                          />
                        </td>

                        <td className="px-5 py-4 align-top">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={
                              book.pageCount ?? ""
                            }
                            disabled={importing}
                            onChange={(event) =>
                              updateBook(
                                book.id,
                                "pageCount",
                                event.target.value
                              )
                            }
                            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                          />
                        </td>

                        <td className="px-5 py-4 align-top">
                          {book.duplicate ? (
                            <span className="inline-flex rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-800">
                              🔁 Zaten Var
                            </span>
                          ) : book.warning ? (
                            <div>
                              <span className="inline-flex rounded-lg bg-red-100 px-2.5 py-1.5 text-xs font-bold text-red-700">
                                ⚠️ Kontrol Et
                              </span>

                              <p className="mt-2 max-w-40 text-xs text-red-600">
                                {book.warning}
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex rounded-lg bg-emerald-100 px-2.5 py-1.5 text-xs font-bold text-emerald-700">
                              ✓ Hazır
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top">
                          <button
                            type="button"
                            onClick={() =>
                              removeBook(book.id)
                            }
                            disabled={importing}
                            className="rounded-lg px-2 py-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            title="Satırı kaldır"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ALT BUTON */}
              <div className="flex flex-col gap-4 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
                <p className="text-sm text-slate-600">
                  <strong className="text-slate-900">
                    {selectedBooks.length}
                  </strong>{" "}
                  kitap aktarılacak.
                </p>

                <button
                  type="button"
                  onClick={handleImport}
                  disabled={
                    importing ||
                    selectedBooks.length === 0
                  }
                  className="ui-button ui-button-primary"
                >
                  {importing
                    ? "⏳ Aktarılıyor..."
                    : `📥 ${selectedBooks.length} Kitabı Kitaplığa Aktar`}
                </button>
              </div>
            </section>
          </>
        )}

        <StepNavFooter
          currentIndex={step}
          totalSteps={2}
          onPrev={() => setStep(0)}
          onNext={() => setStep(1)}
          nextDisabled={books.length === 0}
          nextLabel="Önizlemeye geç →"
          center={
            books.length > 0 ? (
              <span>
                <strong>{books.length}</strong> kitap bulundu ·{" "}
                <strong>{selectedBooks.length}</strong> seçili
              </span>
            ) : (
              <span>Önce Excel, Word veya PDF dosyası seç.</span>
            )
          }
        />
      </div>
    </main>
  );
}

/* =========================================================
   EXCEL
========================================================= */

async function readExcelFile(
  file: File
): Promise<ImportedBook[]> {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
  });

  const importedBooks: ImportedBook[] = [];

  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json<unknown[]>(
      worksheet,
      {
        header: 1,
        defval: "",
        raw: false,
      }
    );

    if (rows.length === 0) {
      return;
    }

    const headerInfo = findExcelHeaderRow(rows);

    if (!headerInfo) {
      return;
    }

    const {
      headerIndex,
      titleIndex,
      authorIndex,
      pageIndex,
    } = headerInfo;

    for (
      let rowIndex = headerIndex + 1;
      rowIndex < rows.length;
      rowIndex++
    ) {
      const row = rows[rowIndex];

      if (!Array.isArray(row)) {
        continue;
      }

      const title = cleanCellText(
        String(row[titleIndex] ?? "")
      );

      if (!title) {
        continue;
      }

      const author =
        authorIndex !== null
          ? cleanCellText(
              String(row[authorIndex] ?? "")
            )
          : "";

      const pageCount =
        pageIndex !== null
          ? parsePageCount(row[pageIndex])
          : null;

      importedBooks.push(
        createImportedBook({
          id: `excel-${sheetName}-${rowIndex}`,
          title,
          author,
          pageCount,
        })
      );
    }
  });

  if (importedBooks.length === 0) {
    throw new Error(
      "Excel dosyasında Kitap / Kitap Adı sütunu bulunan bir tablo bulunamadı."
    );
  }

  return importedBooks;
}

function findExcelHeaderRow(
  rows: unknown[][]
): {
  headerIndex: number;
  titleIndex: number;
  authorIndex: number | null;
  pageIndex: number | null;
} | null {
  const titleNames = [
    "kitap",
    "kitapadi",
    "kitapismi",
    "eser",
    "eseradi",
    "title",
    "book",
    "booktitle",
  ];

  const authorNames = [
    "yazar",
    "yazaradi",
    "yazarismi",
    "author",
    "writer",
  ];

  const pageNames = [
    "sayfa",
    "sayfasayisi",
    "sayfaadedi",
    "sayfasay",
    "pages",
    "page",
    "pagecount",
  ];

  for (
    let rowIndex = 0;
    rowIndex < rows.length;
    rowIndex++
  ) {
    const row = rows[rowIndex];

    if (!Array.isArray(row)) {
      continue;
    }

    const normalizedCells = row.map((cell) =>
      normalizeColumnName(String(cell ?? ""))
    );

    const titleIndex = normalizedCells.findIndex(
      (cell) => titleNames.includes(cell)
    );

    if (titleIndex === -1) {
      continue;
    }

    const foundAuthorIndex =
      normalizedCells.findIndex((cell) =>
        authorNames.includes(cell)
      );

    const foundPageIndex =
      normalizedCells.findIndex((cell) =>
        pageNames.includes(cell)
      );

    return {
      headerIndex: rowIndex,
      titleIndex,
      authorIndex:
        foundAuthorIndex === -1
          ? null
          : foundAuthorIndex,
      pageIndex:
        foundPageIndex === -1
          ? null
          : foundPageIndex,
    };
  }

  return null;
}


/* =========================================================
   WORD
========================================================= */

async function readWordFile(
  file: File
): Promise<ImportedBook[]> {
  const arrayBuffer = await file.arrayBuffer();

  /*
   * Word'ün otomatik numaralandırmaları extractRawText()
   * tarafından kaybolabildiği için önce HTML olarak okuyoruz.
   *
   * Böylece Word'deki gerçek liste maddeleri <li> olarak
   * korunuyor ve her kitap birbirine karışmadan ayrılabiliyor.
   */
  const htmlResult = await mammoth.convertToHtml({
    arrayBuffer,
  });

  const html = htmlResult.value;

  if (!html.trim()) {
    throw new Error(
      "Word dosyasından okunabilir içerik bulunamadı."
    );
  }

  const booksFromHtml = parseWordHtml(html);

  if (booksFromHtml.length > 0) {
    return booksFromHtml;
  }

  /*
   * Belgede gerçek Word listesi kullanılmamışsa
   * ikinci yöntem olarak düz metni deniyoruz.
   */
  const rawTextResult = await mammoth.extractRawText({
    arrayBuffer,
  });

  const text = rawTextResult.value;

  if (!text.trim()) {
    throw new Error(
      "Word dosyasından okunabilir metin bulunamadı."
    );
  }

  const booksFromText = parseWordTextFallback(text);

  if (booksFromText.length === 0) {
    throw new Error(
      "Word dosyasında aktarılabilecek kitap bulunamadı."
    );
  }

  return booksFromText;
}

function parseWordHtml(
  html: string
): ImportedBook[] {
  const parser = new DOMParser();

  const document = parser.parseFromString(
    html,
    "text/html"
  );

  /*
   * Öncelik Word'ün gerçek liste maddelerinde.
   * Mammoth otomatik numaralı Word listelerini çoğunlukla
   * <ol><li>...</li></ol> biçiminde korur.
   */
  const listItems = Array.from(
    document.querySelectorAll("li")
  );

  if (listItems.length > 0) {
    const books: ImportedBook[] = [];

    listItems.forEach((item, index) => {
      const text = cleanWordElementText(
        item.textContent ?? ""
      );

      if (
        !text ||
        isIgnoredDocumentLine(text)
      ) {
        return;
      }

      const parsed = parseBookLine(text);

      if (!parsed.title) {
        return;
      }

      books.push(
        createImportedBook({
          id: `word-list-${index}`,
          title: parsed.title,
          author: parsed.author,
          pageCount: parsed.pageCount,
        })
      );
    });

    if (books.length > 0) {
      return books;
    }
  }

  /*
   * Bazı DOCX dosyalarında liste yapısı yerine
   * normal paragraflar bulunabilir.
   */
  const paragraphs = Array.from(
    document.querySelectorAll("p")
  );

  const paragraphTexts = paragraphs
    .map((paragraph) =>
      cleanWordElementText(
        paragraph.textContent ?? ""
      )
    )
    .filter(Boolean);

  return parseWordParagraphs(paragraphTexts);
}

function parseWordParagraphs(
  paragraphs: string[]
): ImportedBook[] {
  const books: ImportedBook[] = [];

  for (
    let index = 0;
    index < paragraphs.length;
    index++
  ) {
    let line = paragraphs[index].trim();

    if (
      !line ||
      isIgnoredDocumentLine(line)
    ) {
      continue;
    }

    /*
     * Elle yazılmış numaralandırma varsa temizle:
     *
     * 1. Küçük Prens
     * 2) Şeker Portakalı
     * 3- Gulyabani
     */
    line = line
      .replace(/^\s*\d+\s*[.)-]\s*/, "")
      .trim();

    if (!line) {
      continue;
    }

    /*
     * Tek başına sıra numarası olan paragrafı alma.
     */
    if (/^\d+$/.test(line)) {
      continue;
    }

    /*
     * Başlık/kategori satırlarını kitap sanma.
     */
    if (
      isIgnoredDocumentLine(line) ||
      isLikelyWordSectionHeading(line)
    ) {
      continue;
    }

    const parsed = parseBookLine(line);

    if (!parsed.title) {
      continue;
    }

    books.push(
      createImportedBook({
        id: `word-paragraph-${index}`,
        title: parsed.title,
        author: parsed.author,
        pageCount: parsed.pageCount,
      })
    );
  }

  return books;
}

function parseWordTextFallback(
  text: string
): ImportedBook[] {
  const lines = text
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) =>
      cleanWordElementText(line)
    )
    .filter(Boolean);

  /*
   * Düz metinde açıkça numaralandırılmış satırlar varsa
   * önce onları kullanıyoruz.
   */
  const numberedLines = lines.filter((line) =>
    /^\s*\d+\s*[.)-]\s*\S/.test(line)
  );

  if (numberedLines.length > 0) {
    return numberedLines
      .map((line, index) => {
        const cleanedLine = line
          .replace(
            /^\s*\d+\s*[.)-]\s*/,
            ""
          )
          .trim();

        if (
          !cleanedLine ||
          isIgnoredDocumentLine(cleanedLine) ||
          isLikelyWordSectionHeading(cleanedLine)
        ) {
          return null;
        }

        const parsed =
          parseBookLine(cleanedLine);

        if (!parsed.title) {
          return null;
        }

        return createImportedBook({
          id: `word-text-numbered-${index}`,
          title: parsed.title,
          author: parsed.author,
          pageCount: parsed.pageCount,
        });
      })
      .filter(
        (book): book is ImportedBook =>
          book !== null
      );
  }

  /*
   * Numara Mammoth tarafından tamamen kaybedilmişse
   * her anlamlı paragrafı ayrı kayıt olarak değerlendiriyoruz.
   *
   * Burada satırları birbirine ASLA otomatik bağlamıyoruz.
   * Önceki hatanın temel sebebi buydu.
   */
  return parseWordParagraphs(lines);
}

function cleanWordElementText(
  value: string
) {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyWordSectionHeading(
  line: string
) {
  const normalized =
    normalizeColumnName(line);

  if (!normalized) {
    return true;
  }

  const headings = [
    "turkedebiyati",
    "dunyaedebiyati",
    "hazirlatilacakeserler",
    "ornekkitaplistesi",
    "kitaplistesi",
    "okumakitaplari",
    "sinifkitapligi",
    "sinifkitaplistesi",
  ];

  if (headings.includes(normalized)) {
    return true;
  }

  if (
    normalized.includes("meb") &&
    normalized.includes("temeleser")
  ) {
    return true;
  }

  /*
   * Sayfa 1 / 3
   * Sayfa 2
   * vb.
   */
  if (
    /^sayfa\d+$/.test(normalized) ||
    /^sayfa\d+\d+$/.test(normalized)
  ) {
    return true;
  }

  return false;
}
/* =========================================================
   PDF
========================================================= */

async function readPdfFile(
  file: File
): Promise<ImportedBook[]> {
  const pdfjs = await import("pdfjs-dist");

  pdfjs.GlobalWorkerOptions.workerSrc =
    "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();

  let pdf;

  try {
    pdf = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
    }).promise;
  } catch (err) {
    console.error(err);

    throw new Error(
      "PDF açılamadı. Dosya bozuk, şifreli veya desteklenmeyen bir PDF olabilir."
    );
  }

  const lines: string[] = [];

  for (
    let pageNumber = 1;
    pageNumber <= pdf.numPages;
    pageNumber++
  ) {
    const page = await pdf.getPage(pageNumber);

    const content = await page.getTextContent();

    let currentLine = "";

    let previousY: number | null = null;

    for (const item of content.items) {
      if (!("str" in item)) {
        continue;
      }

      const textItem = item as {
        str: string;
        transform: number[];
      };

      const text = textItem.str.trim();

      if (!text) {
        continue;
      }

      const y = textItem.transform[5];

      if (
        previousY !== null &&
        Math.abs(y - previousY) > 4
      ) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }

        currentLine = text;
      } else {
        currentLine +=
          currentLine.length > 0
            ? ` ${text}`
            : text;
      }

      previousY = y;
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
  }

  if (lines.length === 0) {
    throw new Error(
      "PDF'de okunabilir metin bulunamadı. Bu dosya taranmış/görüntü tabanlı bir PDF olabilir."
    );
  }

  return parseTextIntoBooks(
    lines.join("\n"),
    "pdf"
  );
}

/* =========================================================
   METİN → KİTAP
========================================================= */

function parseTextIntoBooks(
  text: string,
  source: "word" | "pdf"
): ImportedBook[] {
  const rawLines = text
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const preparedLines: string[] = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    if (isIgnoredDocumentLine(line)) {
      continue;
    }

    const numberedMatch = line.match(
      /^\s*(\d+)[.)-]\s*(.+)$/
    );

    if (numberedMatch) {
      preparedLines.push(numberedMatch[2].trim());
      continue;
    }

    // Önceki kitap satırı belge içinde iki satıra bölünmüşse
    // ve bu satır yeni bir başlık/kitap gibi görünmüyorsa
    // önceki satıra eklemeyi dene.
    if (
      preparedLines.length > 0 &&
      shouldJoinWithPreviousLine(line)
    ) {
      preparedLines[preparedLines.length - 1] =
        `${preparedLines[preparedLines.length - 1]} ${line}`.trim();

      continue;
    }

    preparedLines.push(line);
  }

  const books: ImportedBook[] = [];

  preparedLines.forEach((line, index) => {
    const parsed = parseBookLine(line);

    if (!parsed.title) {
      return;
    }

    books.push(
      createImportedBook({
        id: `${source}-${index}`,
        title: parsed.title,
        author: parsed.author,
        pageCount: parsed.pageCount,
      })
    );
  });

  return books;
}

function isIgnoredDocumentLine(line: string) {
  const normalized = normalizeColumnName(line);

  if (!normalized) {
    return true;
  }

  // PDF sayfa numarası:
  // "Sayfa 1 / 3", "Sayfa 2/3" vb.
  if (/^sayfa\d+\d+$/.test(normalized)) {
    return true;
  }

  const exactIgnored = [
    "ornekkitaplistesi",
    "kitaplistesi",
    "sinifkitapligi",
    "sinifkitaplistesi",
    "okumakitaplari",
    "turkedebiyati",
    "dunyaedebiyati",
    "hazirlatilacakeserler",
  ];

  if (exactIgnored.includes(normalized)) {
    return true;
  }

  // "MEB 100 TEMEL ESER (Ortaokul)" gibi bölüm başlıkları
  if (
    normalized.includes("temeleser") &&
    normalized.includes("meb")
  ) {
    return true;
  }

  // Yalnızca "Sayfa 1", "Sayfa 2" vb.
  if (/^sayfa\d+$/.test(normalized)) {
    return true;
  }

  return false;
}

function shouldJoinWithPreviousLine(line: string) {
  // Yeni numaralı kayıt zaten parseTextIntoBooks içinde
  // daha önce yakalanıyor.
  if (/^\d+[.)-]\s*/.test(line)) {
    return false;
  }

  if (isIgnoredDocumentLine(line)) {
    return false;
  }

  // Küçük harfle başlayan satır büyük ihtimalle
  // önceki satırın devamıdır.
  const firstCharacter = line.charAt(0);

  if (
    firstCharacter &&
    firstCharacter ===
      firstCharacter.toLocaleLowerCase("tr-TR") &&
    firstCharacter !==
      firstCharacter.toLocaleUpperCase("tr-TR")
  ) {
    return true;
  }

  // Önceki satırdaki açık parantezin devamı olabilir.
  if (
    line.endsWith(")") ||
    line.endsWith("]") ||
    line.startsWith("(")
  ) {
    return true;
  }

  return false;
}

function parseBookLine(line: string): {
  title: string;
  author: string;
  pageCount: number | null;
} {
  let cleanLine = line
    .replace(/^[•●▪◦*-]\s*/, "")
    .replace(/^\d+[.)-]\s*/, "")
    .trim();

  if (!cleanLine) {
    return {
      title: "",
      author: "",
      pageCount: null,
    };
  }

  // ---------------------------------------------------------
  // 1) AYRAÇLI YAPI
  // Küçük Prens | Antoine de Saint-Exupéry | 112
  // ---------------------------------------------------------

  const separators = ["|", "\t", ";"];

  for (const separator of separators) {
    if (!cleanLine.includes(separator)) {
      continue;
    }

    const parts = cleanLine
      .split(separator)
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length < 2) {
      continue;
    }

    let pageCount: number | null = null;
    let authorParts = parts.slice(1);

    const lastPart = parts[parts.length - 1];
    const parsedLastPart = parseStrictPageCount(lastPart);

    if (
      parts.length >= 3 &&
      parsedLastPart !== null
    ) {
      pageCount = parsedLastPart;
      authorParts = parts.slice(1, -1);
    }

    return {
      title: parts[0] ?? "",
      author: authorParts.join(" "),
      pageCount,
    };
  }

  // ---------------------------------------------------------
  // 2) SATIR SONUNDA SAYFA BİLGİSİ
  // Küçük Prens - Antoine de Saint-Exupéry - 112
  // veya "... 112 sayfa"
  // ---------------------------------------------------------

  let pageCount: number | null = null;

  const explicitPageMatch = cleanLine.match(
    /(?:\s+|[-–—,:]\s*)(\d{1,4})\s*(?:sayfa|sf\.?|s\.)\s*$/i
  );

  if (explicitPageMatch) {
    pageCount = parsePageCount(explicitPageMatch[1]);

    cleanLine = cleanLine
      .slice(0, explicitPageMatch.index)
      .replace(/[-–—,:]\s*$/, "")
      .trim();
  }

  // ---------------------------------------------------------
  // 3) KİTAP ADI (YAZAR)
  //
  // Vatan Yahut Silistre (Namık Kemal)
  // Gulyabani (Hüseyin Rahmi Gürpınar)
  //
  // Son parantezi yazar olarak değerlendiriyoruz.
  // ---------------------------------------------------------

  const parenthesisMatch = cleanLine.match(
    /^(.*?)\s*\(([^()]+)\)\s*(?:\[.*?\])?\s*$/
  );

  if (parenthesisMatch) {
    const possibleTitle =
      parenthesisMatch[1]?.trim() ?? "";

    const possibleAuthor =
      parenthesisMatch[2]?.trim() ?? "";

    if (
      possibleTitle &&
      possibleAuthor &&
      isLikelyAuthorText(possibleAuthor)
    ) {
      return {
        title: possibleTitle,
        author: possibleAuthor,
        pageCount,
      };
    }
  }

  // ---------------------------------------------------------
  // 4) TİRE İLE AYRILMIŞ KİTAP - YAZAR
  // ---------------------------------------------------------

  const dashParts = cleanLine
    .split(/\s[-–—]\s/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (dashParts.length >= 2) {
    const possibleAuthor =
      dashParts[dashParts.length - 1];

    if (isLikelyAuthorText(possibleAuthor)) {
      return {
        title: dashParts.slice(0, -1).join(" - "),
        author: possibleAuthor,
        pageCount,
      };
    }
  }

  // ---------------------------------------------------------
  // 5) YAZARI BELİRTİLMEMİŞ KİTAP
  // ---------------------------------------------------------

  return {
    title: cleanLine
      .replace(/\s*\[çıkarıldı\]\s*$/i, "")
      .trim(),
    author: "",
    pageCount,
  };
}

function parseStrictPageCount(
  value: unknown
): number | null {
  const text = String(value ?? "").trim();

  const match = text.match(
    /^(\d{1,4})\s*(?:sayfa|sf\.?|s\.)?$/
  );

  if (!match) {
    return null;
  }

  return parsePageCount(match[1]);
}

function isLikelyAuthorText(value: string) {
  const text = value.trim();

  if (!text) {
    return false;
  }

  const normalized = normalizeColumnName(text);

  // Bunlar yazar değil; eser açıklaması.
  const descriptionWords = [
    "ilkogretim",
    "ortaokul",
    "roman",
    "hikaye",
    "hikayeler",
    "siir",
    "siirler",
    "masal",
    "masallar",
    "uyarlama",
    "secme",
    "cocuklari",
    "cocuklar",
  ];

  if (
    descriptionWords.some((word) =>
      normalized.includes(word)
    )
  ) {
    return false;
  }

  // Çok uzun parantezler genellikle açıklamadır.
  if (text.length > 60) {
    return false;
  }

  const words = text
    .split(/\s+/)
    .filter(Boolean);

  // Bir insan/yazar adı için makul bir aralık.
  if (words.length < 2 || words.length > 7) {
    return false;
  }

  // Sayısal/açıklama ağırlıklı ifadeleri yazar kabul etme.
  if (/\d/.test(text)) {
    return false;
  }

  return true;
}

/* =========================================================
   TEMİZLEME
========================================================= */

function cleanImportedBooks(
  books: ImportedBook[]
) {
  const seen = new Set<string>();

  const cleaned: ImportedBook[] = [];

  for (const book of books) {
    const title = cleanCellText(book.title);
    const author = cleanCellText(book.author);

    if (!title) {
      continue;
    }

    const key =
      `${normalizeText(title)}|${normalizeText(author)}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    cleaned.push({
      ...book,
      title,
      author,
      warning: "",
      selected: true,
      duplicate: false,
    });
  }

  return cleaned;
}

function createImportedBook({
  id,
  title,
  author,
  pageCount,
}: {
  id: string;
  title: string;
  author: string;
  pageCount: number | null;
}): ImportedBook {
  return {
    id:
      `${id}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
    title: cleanCellText(title),
    author: cleanCellText(author),
    pageCount,
    selected: true,
    duplicate: false,
    warning: "",
  };
}

function cleanCellText(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .trim();
}

function parsePageCount(
  value: unknown
): number | null {
  const text = String(value ?? "")
    .replace(/[^\d]/g, "")
    .trim();

  if (!text) {
    return null;
  }

  const number = Number(text);

  if (
    !Number.isInteger(number) ||
    number <= 0
  ) {
    return null;
  }

  return number;
}

function normalizeColumnName(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]/g, "");
}

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]/g, "");
}

function findColumnValue(
  entries: {
    key: string;
    value: string;
  }[],
  possibleNames: string[]
) {
  const match = entries.find((entry) =>
    possibleNames.includes(entry.key)
  );

  return match?.value ?? "";
}

function isLikelyHeader(value: string) {
  const normalized = normalizeColumnName(value);

  const headers = [
    "kitapadiyazarsayfasayisi",
    "kitapadiyazarsayfa",
    "kitapyazarsayfa",
    "kitaplistesi",
    "sinifkitapligi",
    "sinifkitaplistesi",
    "okumakitaplari",
  ];

  return headers.includes(normalized);
}

/* =========================================================
   KÜÇÜK BİLEŞENLER
========================================================= */

function FormatCard({
  icon,
  title,
  detail,
}: {
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="text-3xl">{icon}</div>

      <p className="mt-3 font-bold text-slate-900">
        {title}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {detail}
      </p>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {label}
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}