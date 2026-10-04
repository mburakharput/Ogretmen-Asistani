"use client";
import ReturnLink from "../../../../components/ReturnLink";

import { AppDisclosure, DisclosureTitle } from "../../../../components/AppDisclosure";



import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "../../../../../utils/supabase/client";

type Student = {
  id: string;
  first_name: string;
  last_name: string;
  student_no: string | number;
  class_id: string;
};

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  page_count_estimated: boolean | null;
};

type StudentBook = {
  id: number;
  student_id: number | string;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  status: string;
  started_at: string | null;
  finished_at: string | null;
};

type TransferType = "library" | "reading";

type LibraryTransferItem = {
  kitap_adi: string;
  yazar: string | null;
  sayfa_sayisi: number;
  sayfa_sayisi_tahmini: boolean;
};

type ReadingTransferItem = {
  okul_no: string;
  ogrenci_adi: string;
  kitap_adi: string;
  yazar: string | null;
  sayfa_sayisi: number | null;
  bitirme_tarihi: string | null;
};

type TransferPackage =
  | {
      version: 1;
      source: "ogretmen-asistani";
      kind: "class-library";
      class_id: string;
      created_at: string;
      books: LibraryTransferItem[];
    }
  | {
      version: 1;
      source: "ogretmen-asistani";
      kind: "student-reading";
      class_id: string;
      created_at: string;
      records: ReadingTransferItem[];
    };

const EOKUL_BRIDGE = "ogretmen-asistani:eokul:v1";
const READING_BRIDGE = "ogretmen-asistani:eokul-reading:v1";
type BridgeTarget = {
  tabId: number; frameId: number; nonce: string; context: string;
  classKey: string | null; ready: boolean; matches: boolean; error: string;
  progress: number; total: number;
  requestId?: string | null;
};
type TransferStatus = {
  requestId: string; classKey: string;
  phase: "ready" | "running" | "verifying" | "paused" | "needs-review" | "completed" | "completed-with-review";
  processed: number; total: number; added: number; skipped: number; reviewed: number; remaining: number;
  pending: string | null; message: string; updatedAt: number | null;
  recent: {title: string; result: string; time: string}[];
};
type TransferWatch = {tabId: number; frameId: number; requestId: string};
const phaseLabels: Record<TransferStatus["phase"], string> = {
  ready: "Liste hazır — e-Okul panelinden başlatılmayı bekliyor", running: "İşlem sürüyor",
  verifying: "Gönderilen kayıt doğrulanıyor", paused: "İşlem duraklatıldı / durduruldu",
  "needs-review": "Belirsiz kayıt var — e-Okul listesini kontrol edin", completed: "Liste tamamlandı",
  "completed-with-review": "Liste tamamlandı — elle kontrol edilerek atlanan kayıtlar var"
};
type BridgeReply = {
  ok: boolean; error?: string; version?: string; sourceClass?: string;
  tabCount?: number; candidates?: BridgeTarget[];
  count?: number; classKey?: string;
  status?: TransferStatus;
};
type ChromeWebRuntime = {
  lastError?: { message?: string };
  sendMessage: (extensionId: string, message: unknown, callback: (reply: BridgeReply | undefined) => void) => void;
};
function sendToExtension(extensionId: string, message: unknown): Promise<BridgeReply> {
  return new Promise((resolve, reject) => {
    if (!/^[a-p]{32}$/.test(extensionId)) {
      reject(new Error("Chrome eklenti kimliğini girin (chrome://extensions sayfasındaki 32 harfli kimlik).")); return;
    }
    const runtime = (window as Window & { chrome?: { runtime?: ChromeWebRuntime } }).chrome?.runtime;
    if (!runtime?.sendMessage) { reject(new Error("Bu sayfayı Chrome'da localhost:3000 üzerinden açın ve güncel eklentiyi yükleyin.")); return; }
    const timer = setTimeout(() => reject(new Error("Eklenti yanıt vermedi. Teslim denemesi yaptıysanız önce e-Okul panelini kontrol edin; kayıt otomatik başlamaz.")), 12000);
    try {
      runtime.sendMessage(extensionId, message, reply => {
        clearTimeout(timer);
        const error = runtime.lastError;
        if (error) { reject(new Error(error.message || "Eklentiye ulaşılamadı. Eklentiyi yeniden yükleyip sayfaları yenileyin.")); return; }
        if (!reply?.ok) { reject(new Error(reply?.error || "Eklenti yanıtı doğrulanamadı.")); return; }
        resolve(reply);
      });
    } catch (error) { clearTimeout(timer); reject(error); }
  });
}

export default function TransferPanel({classId, initialType = "library", embedded = false}: {classId: string; initialType?: TransferType; embedded?: boolean}) {

  const supabase = useMemo(() => createClient(), []);

  const [students, setStudents] = useState<Student[]>([]);
  const [classBooks, setClassBooks] = useState<ClassBook[]>([]);
  const [studentBooks, setStudentBooks] = useState<StudentBook[]>([]);

  const [transferType, setTransferType] =
    useState<TransferType>(initialType);

  const [selectedBookIds, setSelectedBookIds] = useState<Set<number>>(
    new Set()
  );
  const [selectedReadingIds, setSelectedReadingIds] = useState<Set<number>>(
    new Set()
  );

  const [bookSearch, setBookSearch] = useState("");
  const [readingSearch, setReadingSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setMessage("");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Oturum bulunamadı.");
        setLoading(false);
        return;
      }

      const [studentsResult, classBooksResult, studentBooksResult] =
        await Promise.all([
          supabase
            .from("students")
            .select(
  "id, first_name, last_name, student_no, class_id"
)
            .eq("class_id", classId),

          supabase
            .from("class_books")
.select(
  "id, class_id, title, author, page_count, page_count_estimated"
)
            .eq("class_id", classId)
            .order("title", { ascending: true }),

          supabase
            .from("student_books")
            .select(
              "id, student_id, class_id, title, author, page_count, status, started_at, finished_at"
            )
            .eq("class_id", classId)
            .eq("status", "completed")
            .order("finished_at", { ascending: false }),
        ]);

      if (studentsResult.error) {
        setMessage(studentsResult.error.message);
        setLoading(false);
        return;
      }

      if (classBooksResult.error) {
        setMessage(classBooksResult.error.message);
        setLoading(false);
        return;
      }

      if (studentBooksResult.error) {
        setMessage(studentBooksResult.error.message);
        setLoading(false);
        return;
      }

      const loadedStudents = (studentsResult.data ?? []) as Student[];
      const loadedClassBooks = (classBooksResult.data ?? []) as ClassBook[];
      const loadedStudentBooks =
        (studentBooksResult.data ?? []) as StudentBook[];

      loadedStudents.sort(
        (a, b) => Number(a.student_no) - Number(b.student_no)
      );

      setStudents(loadedStudents);
      setClassBooks(loadedClassBooks);
      setStudentBooks(loadedStudentBooks);

      setSelectedBookIds(
        new Set(
          loadedClassBooks
            .filter(
              (book) =>
                book.title.trim() &&
                book.page_count !== null &&
                book.page_count > 0
            )
            .map((book) => book.id)
        )
      );

      setSelectedReadingIds(
        new Set(loadedStudentBooks.map((book) => book.id))
      );

      setLoading(false);
    }

    void load();
  }, [classId, supabase]);

  const studentMap = useMemo(() => {
    return new Map(
      students.map((student) => [
        String(student.id),
        student,
      ])
    );
  }, [students]);

  const filteredBooks = useMemo(() => {
    const query = normalize(bookSearch);

    if (!query) return classBooks;

    return classBooks.filter((book) =>
      normalize(
        `${book.title} ${book.author ?? ""}`
      ).includes(query)
    );
  }, [classBooks, bookSearch]);

  const completedRecords = useMemo(() => {
    return studentBooks
      .map((book) => ({
        book,
        student: studentMap.get(String(book.student_id)),
      }))
      .filter(
        (
          item
        ): item is {
          book: StudentBook;
          student: Student;
        } => Boolean(item.student)
      );
  }, [studentBooks, studentMap]);

  const filteredReadings = useMemo(() => {
    const query = normalize(readingSearch);

    if (!query) return completedRecords;

    return completedRecords.filter(({ book, student }) =>
      normalize(
        `${student.student_no} ${student.first_name} ${student.last_name} ${book.title} ${book.author ?? ""}`
      ).includes(query)
    );
  }, [completedRecords, readingSearch]);
const estimatedLibraryBooks = useMemo(
  () =>
    classBooks.filter(
      (book) =>
        book.title.trim() &&
        book.page_count !== null &&
        book.page_count > 0 &&
        Boolean(book.page_count_estimated)
    ),
  [classBooks]
);

const exactLibraryBooks = useMemo(
  () =>
    classBooks.filter(
      (book) =>
        book.title.trim() &&
        book.page_count !== null &&
        book.page_count > 0 &&
        !book.page_count_estimated
    ),
  [classBooks]
);
  const invalidLibraryBooks = useMemo(
    () =>
      classBooks.filter(
        (book) =>
          !book.title.trim() ||
          book.page_count === null ||
          book.page_count <= 0
      ),
    [classBooks]
  );

  const selectedLibraryCount = [...selectedBookIds].filter((id) =>
    classBooks.some(
      (book) =>
        book.id === id &&
        book.title.trim() &&
        book.page_count !== null &&
        book.page_count > 0
    )
  ).length;

  const selectedReadingCount = [...selectedReadingIds].filter((id) =>
    studentBooks.some((book) => book.id === id)
  ).length;

  function toggleBook(id: number) {
    setSelectedBookIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function toggleReading(id: number) {
    setSelectedReadingIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function selectAllVisibleBooks() {
    setSelectedBookIds((current) => {
      const next = new Set(current);

      for (const book of filteredBooks) {
        if (
          book.title.trim() &&
          book.page_count !== null &&
          book.page_count > 0
        ) {
          next.add(book.id);
        }
      }

      return next;
    });
  }

  function clearVisibleBooks() {
    setSelectedBookIds((current) => {
      const next = new Set(current);

      for (const book of filteredBooks) {
        next.delete(book.id);
      }

      return next;
    });
  }
function selectEstimatedBooks() {
  setSelectedBookIds((current) => {
    const next = new Set(current);

    for (const book of estimatedLibraryBooks) {
      next.add(book.id);
    }

    return next;
  });
}

function clearEstimatedBooks() {
  setSelectedBookIds((current) => {
    const next = new Set(current);

    for (const book of estimatedLibraryBooks) {
      next.delete(book.id);
    }

    return next;
  });
}
  function selectAllVisibleReadings() {
    setSelectedReadingIds((current) => {
      const next = new Set(current);

      for (const { book } of filteredReadings) {
        next.add(book.id);
      }

      return next;
    });
  }

  function clearVisibleReadings() {
    setSelectedReadingIds((current) => {
      const next = new Set(current);

      for (const { book } of filteredReadings) {
        next.delete(book.id);
      }

      return next;
    });
  }

  function buildPackage(): TransferPackage {
    if (transferType === "library") {
      const books: LibraryTransferItem[] = classBooks
        .filter(
          (book) =>
            book.class_id === classId &&
            selectedBookIds.has(book.id) &&
            book.title.trim() &&
            book.page_count !== null &&
            book.page_count > 0
        )
        .map((book) => ({
  kitap_adi: book.title.trim(),
  yazar: book.author?.trim() || null,
  sayfa_sayisi: book.page_count as number,
  sayfa_sayisi_tahmini: Boolean(book.page_count_estimated),
}));

      if (!books.length) {
        throw new Error(
          "Aktarılacak en az bir geçerli kitap seçmelisiniz."
        );
      }

      return {
        version: 1,
        source: "ogretmen-asistani",
        kind: "class-library",
        class_id: classId,
        created_at: new Date().toISOString(),
        books,
      };
    }

    const records: ReadingTransferItem[] = completedRecords
      .filter(({ book }) => selectedReadingIds.has(book.id))
      .map(({ book, student }) => ({
        okul_no: String(student.student_no).trim(),
        ogrenci_adi:
          `${student.first_name} ${student.last_name}`.trim(),
        kitap_adi: book.title.trim(),
        yazar: book.author?.trim() || null,
        sayfa_sayisi: book.page_count,
        bitirme_tarihi: book.finished_at,
      }));

    if (!records.length) {
      throw new Error(
        "Aktarılacak en az bir tamamlanmış okuma kaydı seçmelisiniz."
      );
    }

    return {
      version: 1,
      source: "ogretmen-asistani",
      kind: "student-reading",
      class_id: classId,
      created_at: new Date().toISOString(),
      records,
    };
  }

  const [extensionId, setExtensionId] = useState("");
  const [bridgeBusy, setBridgeBusy] = useState(false);
  const bridgeLock = useRef(false);
  const bridgeGeneration = useRef(0);
  const [bridgeStatus, setBridgeStatus] = useState("");
  const [targets, setTargets] = useState<BridgeTarget[]>([]);
  const [targetId, setTargetId] = useState("");
  const [preview, setPreview] = useState<{packet: TransferPackage; requestId: string} | null>(null);
  const [deliveryConfirmed, setDeliveryConfirmed] = useState(false);
  const [watch, setWatch] = useState<TransferWatch | null>(null);
  const [transferStatus, setTransferStatus] = useState<TransferStatus | null>(null);
  const [trackingError, setTrackingError] = useState("");
  const [lastReceived, setLastReceived] = useState<string | null>(null);
  const [refreshStatus, setRefreshStatus] = useState(0);
  const watchKey = `ogretmen-asistani:eokul-watch:${classId}:${extensionId.trim()}`;
  useEffect(() => {
    setWatch(null); setTransferStatus(null); setTrackingError(""); setLastReceived(null);
    try {
      const saved = JSON.parse(localStorage.getItem(watchKey) || "null");
      if (saved && Number.isInteger(saved.tabId) && Number.isInteger(saved.frameId) &&
          typeof saved.requestId === "string" && /^[a-zA-Z0-9-]{16,80}$/.test(saved.requestId)) setWatch(saved);
    } catch {}
  }, [watchKey]);
  function followTransfer(next: TransferWatch) {
    try {localStorage.setItem(watchKey, JSON.stringify(next));} catch {}
    setTransferStatus(null); setTrackingError(""); setLastReceived(null); setWatch(next);
  }
  useEffect(() => {
    if (!watch || !extensionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      let complete = false;
      try {
        const reply = await sendToExtension(extensionId.trim(), {bridge: EOKUL_BRIDGE, action: "status", target: watch, requestId: watch?.requestId});
        if (cancelled) return;
        if (!reply.status || reply.status.requestId !== watch?.requestId) throw new Error("İşlem durumu doğrulanamadı.");
        setTransferStatus(reply.status); setTrackingError(""); setLastReceived(new Date().toLocaleTimeString("tr-TR"));
        complete = ["completed", "completed-with-review"].includes(reply.status.phase);
      } catch (error) {
        if (!cancelled) setTrackingError(error instanceof Error ? error.message : "Durum alınamadı.");
      }
      if (!cancelled && !complete) timer = setTimeout(poll, 3000);
    }
    void poll();
    return () => {cancelled = true; if (timer) clearTimeout(timer);};
  }, [watch, extensionId, classId, refreshStatus]);
  const targetKey = (target: BridgeTarget) => `${target.tabId}:${target.frameId}`;
  useEffect(() => {
    try { setExtensionId(localStorage.getItem("ogretmen-asistani:eokul-extension-id") || ""); } catch {}
  }, []);
  useEffect(() => {
    bridgeGeneration.current++;
    setPreview(null); setTargets([]); setTargetId(""); setDeliveryConfirmed(false); setBridgeStatus("");
  }, [classId, selectedBookIds, extensionId, transferType]);
  async function checkBridge(withPreview = false) {
    if (bridgeLock.current) return;
    bridgeLock.current = true; setBridgeBusy(true);
    const generation = bridgeGeneration.current;
    setPreview(null); setDeliveryConfirmed(false); setTargets([]); setTargetId("");
    try {
      const packet = withPreview ? buildPackage() : null;

      const response = await sendToExtension(extensionId.trim(), {bridge: transferType === "reading" ? READING_BRIDGE : EOKUL_BRIDGE, action: "check"});
      if (generation !== bridgeGeneration.current) return;
      try { localStorage.setItem("ogretmen-asistani:eokul-extension-id", extensionId.trim()); } catch {}
      const candidates = response.candidates || [];
      setTargets(candidates);
      const resumable = candidates.filter(t => t.matches && t.requestId);
      if (resumable.length === 1) followTransfer({tabId: resumable[0].tabId, frameId: resumable[0].frameId, requestId: resumable[0].requestId!});
      const suitable = candidates.filter(t => t.ready && t.matches);
      if (suitable.length === 1) setTargetId(targetKey(suitable[0]));
      setBridgeStatus(`Eklenti bağlı (${response.version}). ${response.tabCount || 0} e-Okul sekmesi, ${candidates.length} uygun ekran bulundu. ` +
        (!response.tabCount ? "e-Okul'u aynı Chrome profilinde açın." : !candidates.length ? "İlgili e-Okul kitaplık / öğrenci kitap bilgileri ekranını açıp sınıfı seçin ve sayfayı yenileyin." :
          !suitable.length ? `${response.sourceClass} için hazır ve eşleşen ekran yok. Aşağıdaki açıklamayı kontrol edin.` :
            suitable.length > 1 ? "Birden fazla uygun ekran var; hedefi aşağıdan seçin." : "Sınıf eşleşti. Kayıt başlatılmadı."));
      if (packet && suitable.length) setPreview({packet, requestId: crypto.randomUUID()});
    } catch (error) {
      if (generation === bridgeGeneration.current) setBridgeStatus(error instanceof Error ? error.message : "Bağlantı kontrolü başarısız.");
    } finally { bridgeLock.current = false; setBridgeBusy(false); }
  }
  async function deliverLibrary() {
    if (bridgeLock.current || !preview || !deliveryConfirmed) return;
    const target = targets.find(t => targetKey(t) === targetId && t.ready && t.matches);
    if (!target) { setBridgeStatus("Önce eşleşen hedef ekranı seçin."); return; }
    bridgeLock.current = true; setBridgeBusy(true);
    const generation = bridgeGeneration.current;
    try {
      const current = buildPackage();
      if (current.kind !== preview.packet.kind || current.class_id !== preview.packet.class_id ||
          JSON.stringify(current.kind === "class-library" ? current.books : current.records) !== JSON.stringify(preview.packet.kind === "class-library" ? preview.packet.books : preview.packet.records))
        throw new Error("Kitap seçimi değişti. e-Okul'a Aktar ile yeniden kontrol edin.");
      const response = await sendToExtension(extensionId.trim(), {bridge: preview.packet.kind === "student-reading" ? READING_BRIDGE : EOKUL_BRIDGE, action: "prepare", target,
        packet: preview.packet, requestId: preview.requestId});
      if (generation !== bridgeGeneration.current) return;
      setBridgeStatus(preview.packet.kind === "class-library" ? `${response.classKey}: ${response.count} kitap eklentiye teslim edildi. Kayıt başlamadı; e-Okul panelinde sınıfı onaylayıp bir kitabı deneyin.` : `${response.classKey}: ${response.count} öğrenci–kitap kaydı eklentiye teslim edildi. Kayıt başlamadı; e-Okul panelinde eşleşmeleri onaylayıp bir öğrenciyi deneyin. Öğrenci işlem raporu mevcut panelden alınabilir.`);
      if (preview.packet.kind === "class-library") followTransfer({tabId: target.tabId, frameId: target.frameId, requestId: preview.requestId});
      setPreview(null); setDeliveryConfirmed(false); setTargets([]); setTargetId("");
    } catch (error) {
      if (generation === bridgeGeneration.current) setBridgeStatus(error instanceof Error ? error.message : "Paket teslim edilemedi.");
    } finally { bridgeLock.current = false; setBridgeBusy(false); }
  }

  function downloadPackage() {
    try {
      const data = buildPackage();

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        {
          type: "application/json;charset=utf-8",
        }
      );

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download =
        transferType === "library"
          ? `eokul-sinif-kitapligi-${classId}.json`
          : `eokul-okuma-kayitlari-${classId}.json`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(
        transferType === "library"
          ? `${selectedLibraryCount} kitaplık e-Okul aktarım paketi hazırlandı.`
          : `${selectedReadingCount} okuma kaydından oluşan e-Okul aktarım paketi hazırlandı.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Aktarım paketi hazırlanamadı."
      );
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          e-Okul aktarım verileri hazırlanıyor...
        </div>
      </main>
    );
  }

  return (
    <main className={embedded ? "space-y-5 p-4 md:p-6" : "mx-auto max-w-6xl space-y-6 p-6"}>
      <div className={`${embedded ? "hidden" : "flex"} flex-wrap items-center justify-between gap-4`}>
        <div>
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar`}
            className="text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            ← Kitap & Okuma Merkezi
          </ReturnLink>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            🔗 e-Okul Aktarımı
          </h1>

          <p className="mt-2 text-slate-600">
            Öğretmen Asistanı&apos;ndaki kitap ve okuma
            kayıtlarını e-Okul yardımcısı için hazırla.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm text-blue-800">
          Sınıf: <strong>{classId.toUpperCase()}</strong>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setTransferType("library");
            setMessage("");
          }}
          className={`rounded-2xl border p-5 text-left transition ${
            transferType === "library"
              ? "border-amber-400 bg-amber-50 ring-2 ring-amber-100"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <div className="text-lg font-bold text-slate-900">
            📚 Sınıf Kitaplığını Aktar
          </div>

          <div className="mt-2 text-sm text-slate-600">
            Sınıf kitaplığındaki kitapları e-Okul Sınıf
            Kitaplığı ekranına hazırlar.
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
  <span className="text-slate-700">
    {classBooks.length} kitap
  </span>

  <span className="text-amber-700">
    · 🟡 {estimatedLibraryBooks.length} tahmini
  </span>

  <span className="text-emerald-700">
    · 🟢 {exactLibraryBooks.length} kesin
  </span>

  <span className="text-blue-700">
    · {selectedLibraryCount} seçili
  </span>
</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setTransferType("reading");
            setMessage("");
          }}
          className={`rounded-2xl border p-5 text-left transition ${
            transferType === "reading"
              ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-100"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <div className="text-lg font-bold text-slate-900">
            📖 Okuma Kayıtlarını Aktar
          </div>

          <div className="mt-2 text-sm text-slate-600">
            Yalnızca tamamlanmış öğrenci okuma kayıtlarını
            aktarım için hazırlar.
          </div>

          <div className="mt-4 text-sm font-semibold text-emerald-700">
            {completedRecords.length} tamamlanmış kayıt ·{" "}
            {selectedReadingCount} seçili
          </div>
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium">
          Chrome eklenti kimliği
          <input value={extensionId} disabled={bridgeBusy} onChange={e => setExtensionId(e.target.value.trim())}
            placeholder="chrome://extensions sayfasındaki kimlik" autoComplete="off" spellCheck={false}
            className="mt-1 w-full rounded-lg border px-3 py-2" />
        </label>
        <p className="text-sm text-slate-600">Seçili bölümün listesi mevcut eklenti motoruna teslim edilir. Kayıt, e-Okul panelindeki onay ve tek kitap / tek öğrenci denemesiyle başlar.</p>
        <button type="button" disabled={bridgeBusy} onClick={() => checkBridge()}
          className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">{bridgeBusy ? "Kontrol / teslim sürüyor…" : "Bağlantıyı kontrol et"}</button>
        {bridgeStatus && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{bridgeStatus}</p>}
        {targets.map(target => (
          <label key={targetKey(target)} className="flex items-start gap-2 rounded-lg border p-3 text-sm">
            <input type="radio" name="eokul-target" value={targetKey(target)} checked={targetId === targetKey(target)}
              disabled={bridgeBusy || !target.ready || !target.matches}
              onChange={() => {setTargetId(targetKey(target)); setDeliveryConfirmed(false);}} />
            <span>Sekme {target.tabId}, ekran {target.frameId}: {target.classKey || "Sınıf okunamadı"}
              {" · "}{target.matches ? "Sınıf eşleşti" : "Kaynak sınıfla eşleşmiyor"}
              {target.error && <span className="block text-amber-800">{target.error}</span>}
              {target.progress > 0 && <span className="block">Önceki ilerleme: {target.progress}/{target.total}. Önce raporu alın; yeni paket için panelde Hazır listeye dön seçin.</span>}
              {target.matches && target.requestId && <button type="button" className="mt-2 rounded border px-2 py-1"
                onClick={() => followTransfer({tabId: target.tabId, frameId: target.frameId, requestId: target.requestId!})}>Bu işlemi takip et</button>}
            </span>
          </label>
        ))}
        {preview && <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold">{preview.packet.class_id.toUpperCase()} → e-Okul: {preview.packet.kind === "class-library" ? `${preview.packet.books.length} kitap` : `${preview.packet.records.length} öğrenci–kitap kaydı`}</p>
          <p className="text-sm">{preview.packet.kind === "class-library" ? `${preview.packet.books.filter(b => b.sayfa_sayisi_tahmini).length} kitabın sayfa sayısı tahmini.` : "Öğrenciler okul numarasıyla, kitaplar e-Okul kitap listesindeki adlarıyla eşleştirilecek."} Seçilen hedefe yalnızca liste teslim edilecek.</p>
          {preview.packet.kind === "student-reading" && <AppDisclosure><DisclosureTitle>Öğrenci–kitap eşleşmelerini göster</DisclosureTitle><ul className="max-h-60 overflow-auto text-sm">{preview.packet.records.map((r,i) => <li key={i}>{r.okul_no} · {r.ogrenci_adi} → {r.kitap_adi}</li>)}</ul></AppDisclosure>}
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={deliveryConfirmed} disabled={bridgeBusy}
            onChange={e => setDeliveryConfirmed(e.target.checked)} />Sınıf ve kitap seçimini kontrol ettim.</label>
          <button type="button" onClick={deliverLibrary} disabled={bridgeBusy || !deliveryConfirmed || !targetId}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-40">Listeyi eklentiye teslim et</button>
        </div>}
      </section>

      {watch && transferType === "library" && <section className="space-y-3 rounded-2xl border bg-white p-5 shadow-sm" aria-label="Aktarım durumu">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">e-Okul aktarım durumu</h2>
          <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => setRefreshStatus(v => v + 1)}>Durumu yenile</button>
        </div>
        {trackingError && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Durum güncel değil: {trackingError} {transferStatus ? "Aşağıdaki bilgiler son alınan durumdur." : "Henüz durum alınamadı."}</p>}
        {!transferStatus && !trackingError && <p>İşlem durumu alınıyor…</p>}
        {transferStatus && <>
          <p role="status" className="font-semibold">{transferStatus.classKey} · {phaseLabels[transferStatus.phase]}</p>
          <progress className="h-3 w-full" value={transferStatus.processed} max={transferStatus.total || 1} aria-label="Kontrol edilen kitaplar" />
          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <p>Kontrol edilen: <strong>{transferStatus.processed}/{transferStatus.total}</strong></p>
            <p>Mevcut, atlandı: <strong>{transferStatus.skipped}</strong></p>
            <p>Yeni eklendi ve doğrulandı: <strong>{transferStatus.added}</strong></p>
            <p>Kalan: <strong>{transferStatus.remaining}</strong></p>
          </div>
          {transferStatus.pending && <p className="rounded-lg bg-amber-50 p-3">Doğrulama / kontrol bekleyen kitap: <strong>{transferStatus.pending}</strong>. Bu kitap henüz tamamlanan kayıtlara dahil değildir.</p>}
          {transferStatus.reviewed > 0 && <p className="text-amber-800">{transferStatus.reviewed} belirsiz sonuç kullanıcı kontrolüyle atlandı; yeni eklenen ve doğrulanan sayısına dahil değildir.</p>}
          {transferStatus.message && <p className="text-sm text-slate-600">{transferStatus.message}</p>}
          {transferStatus.recent.length > 0 && <AppDisclosure><DisclosureTitle>Son işlemler</DisclosureTitle><ul className="mt-2 space-y-1 text-sm">
            {transferStatus.recent.map((row, index) => <li key={`${row.time}:${index}`}>{row.title} — {row.result}</li>)}
          </ul></AppDisclosure>}
          <p className="text-xs text-slate-500">Son durum alımı: {lastReceived || "—"}. İşlem sürerken yaklaşık 3 saniyede bir yenilenir.</p>
        </>}
        <p className="text-sm text-slate-600">Başlatma, tek kitap denemesi ve durdurma e-Okul panelinden yapılır.</p>
      </section>}

      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {message}
        </div>
      )}

      {transferType === "library" ? (
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Sınıf Kitaplığı
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                e-Okul&apos;a gönderilecek kitapları seç.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={selectAllVisibleBooks}
                className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Görünenleri Seç
              </button>

              <button
                type="button"
                onClick={clearVisibleBooks}
                className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Görünen Seçimi Kaldır
              </button>
            </div>
          </div>
<button
  type="button"
  onClick={selectEstimatedBooks}
  disabled={estimatedLibraryBooks.length === 0}
  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-40"
>
  🟡 Tahminileri Seç
</button>

<button
  type="button"
  onClick={clearEstimatedBooks}
  disabled={estimatedLibraryBooks.length === 0}
  className="rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-50 disabled:opacity-40"
>
  🟡 Tahminilerin Seçimini Kaldır
</button>
          <input
            value={bookSearch}
            onChange={(event) => setBookSearch(event.target.value)}
            placeholder="Kitap veya yazar ara..."
            className="mt-4 w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-400"
          />
{estimatedLibraryBooks.length > 0 && (
  <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
    <div className="font-bold">
      ⚠️ {estimatedLibraryBooks.length} kitabın sayfa sayısı tahmini
    </div>

    <p className="mt-1">
      Bu kitapların sayfa sayıları gerçek baskı bilgisinden
      doğrulanmamıştır. Tahmini kayıtlar e-Okul aktarımına
      seçilebilir, ancak aktarmadan önce kontrol edilmesi önerilir.
    </p>

    <p className="mt-2 font-semibold">
      Tahmini kayıtlar listede 🟡 Tahmini etiketiyle gösterilir.
    </p>
  </div>
)}
          {invalidLibraryBooks.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              ⚠️ {invalidLibraryBooks.length} kitapta geçerli
              sayfa sayısı bulunmadığı için bu kitaplar aktarım
              paketine alınamaz.
            </div>
          )}

          <div className="mt-4 max-h-[520px] space-y-2 overflow-y-auto">
            {filteredBooks.map((book) => {
              const valid =
                Boolean(book.title.trim()) &&
                book.page_count !== null &&
                book.page_count > 0;

              return (
                <label
                  key={book.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                    valid
                      ? "hover:bg-slate-50"
                      : "cursor-not-allowed bg-slate-50 opacity-60"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedBookIds.has(book.id)}
                    disabled={!valid}
                    onChange={() => toggleBook(book.id)}
                    className="mt-1 h-4 w-4"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900">
                      {book.title}
                    </div>

                    <div className="mt-1 text-sm text-slate-500">
                      {book.author || "Yazar belirtilmemiş"}
                      {" · "}
                      <span>
  {book.page_count
    ? `${book.page_count} sayfa`
    : "Sayfa sayısı yok"}
</span>

{book.page_count !== null &&
  book.page_count > 0 &&
  (book.page_count_estimated ? (
    <span className="ml-2 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
      🟡 Tahmini
    </span>
  ) : (
    <span className="ml-2 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
      🟢 Kesin
    </span>
  ))}
                    </div>
                  </div>
                </label>
              );
            })}

            {!filteredBooks.length && (
              <div className="py-10 text-center text-slate-500">
                Kitap bulunamadı.
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Tamamlanmış Okuma Kayıtları
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Yalnızca durumu tamamlandı olan kayıtlar burada
                gösterilir.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={selectAllVisibleReadings}
                className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Görünenleri Seç
              </button>

              <button
                type="button"
                onClick={clearVisibleReadings}
                className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Görünen Seçimi Kaldır
              </button>
            </div>
          </div>

          <input
            value={readingSearch}
            onChange={(event) =>
              setReadingSearch(event.target.value)
            }
            placeholder="Öğrenci no, öğrenci adı veya kitap ara..."
            className="mt-4 w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-400"
          />

          <div className="mt-4 max-h-[520px] space-y-2 overflow-y-auto">
            {filteredReadings.map(({ book, student }) => (
              <label
                key={book.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={selectedReadingIds.has(book.id)}
                  onChange={() => toggleReading(book.id)}
                  className="mt-1 h-4 w-4"
                />

                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900">
                    {student.student_no} · {student.first_name}{" "}
                    {student.last_name}
                  </div>

                  <div className="mt-1 text-sm text-slate-600">
                    📖 {book.title}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {book.author || "Yazar belirtilmemiş"}
                    {book.page_count
                      ? ` · ${book.page_count} sayfa`
                      : ""}
                    {book.finished_at
                      ? ` · Bitirme: ${formatDate(book.finished_at)}`
                      : ""}
                  </div>
                </div>
              </label>
            ))}

            {!filteredReadings.length && (
              <div className="py-10 text-center text-slate-500">
                Tamamlanmış okuma kaydı bulunamadı.
              </div>
            )}
          </div>
        </section>
      )}

      <section className="sticky bottom-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-slate-900">
              {transferType === "library"
                ? `${selectedLibraryCount} kitap aktarılacak`
                : `${selectedReadingCount} okuma kaydı aktarılacak`}
            </div>

            <div className="mt-1 text-xs text-slate-500">
              Sınıf kitaplığı doğrudan eklentiye hazırlanabilir.
              Her iki bölümde doğrudan eklentiye teslim kullanılabilir; JSON indirme yedek yöntemdir.
            </div>
          </div>

          {<button type="button" onClick={() => checkBridge(true)}
            disabled={bridgeBusy || (transferType === "library" ? selectedLibraryCount === 0 : selectedReadingCount === 0)}
            className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">
            🏫 e-Okul&apos;a Aktar
          </button>}
          <button
            type="button"
            onClick={downloadPackage}
            disabled={
              transferType === "library"
                ? selectedLibraryCount === 0
                : selectedReadingCount === 0
            }
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            JSON indir (yedek)
          </button>
        </div>
      </section>
    </main>
  );
}

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("tr-TR")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");

  if (!year || !month || !day) return value;

  return `${day}.${month}.${year}`;
}