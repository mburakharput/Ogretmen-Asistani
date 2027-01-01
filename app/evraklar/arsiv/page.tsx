"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import { StepFlowBar, StepNavFooter } from "../../components/StepFlow";
import { useAccountProfile } from "../../components/AccountProfile";
import useAccountPreference from "../../sinavlar/useAccountPreference";
import { useEditExitGuard } from "../../sinavlar/edit-exit-guard";
import {
  documentLines,
  labels,
  months,
  newDocument,
  validDocument,
  type Kind,
  type TeacherDocument,
} from "../document-model";
import { download, exportWord, printDocument } from "../document-export";
import { suggestDocument, type DraftAction } from "../document-drafts";
import { expandDocument, sectionPrompt } from "../expanded-sections";

type Archive = { version: 1; documents: TeacherDocument[] };

function validArchive(v: unknown): v is Archive {
  if (!v || typeof v !== "object") return false;
  const a = v as Archive;
  return (
    a.version === 1 &&
    Array.isArray(a.documents) &&
    a.documents.length <= 100 &&
    a.documents.every(validDocument) &&
    new Set(a.documents.map((d) => d.id)).size === a.documents.length
  );
}

const EDITOR_STEPS = [
  { id: "meta", title: "Üst bilgiler", description: "Okul, tarih ve katılımcılar" },
  { id: "sections", title: "Bölümler & taslak", description: "Gündem, karar ve metinler" },
  { id: "preview", title: "Önizleme & çıktı", description: "Kaydet, Word veya PDF al" },
];

export default function DocumentsPage() {
  const profile = useAccountProfile();
  const account = useAccountPreference<Archive>("teacher-documents-v1");
  const [draft, setDraft] = useState<TeacherDocument | null>(null);
  const [editorStep, setEditorStep] = useState(0);
  const [baseline, setBaseline] = useState("");
  const [notice, setNotice] = useState("");
  const [generated, setGenerated] = useState(false);
  const [needsReview, setNeedsReview] = useState(false);
  const [filter, setFilter] = useState<Kind | "all">("all");

  const invalid = account.ready && account.value !== null && !validArchive(account.value);
  const archive = validArchive(account.value) ? account.value.documents : [];
  const dirty = !!draft && JSON.stringify(draft) !== baseline;
  const current = useRef(draft);
  current.current = draft;

  useEditExitGuard(
    dirty,
    () => {
      setDraft(null);
      setBaseline("");
    },
    "teacher-documents"
  );

  useEffect(() => {
    const listener = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", listener);
    return () => window.removeEventListener("beforeunload", listener);
  }, [dirty]);

  function switchDraft(next: TeacherDocument | null) {
    if (account.busy) return;
    if (
      dirty &&
      !window.confirm(
        "Kaydedilmemiş değişiklikler var. Çıkarsanız bu bilgiler kaybolacak. Çıkmak istiyor musunuz?"
      )
    )
      return;
    const extended = next ? expandDocument(structuredClone(next)) : null;
    setDraft(extended);
    setBaseline(next ? JSON.stringify(next) : "");
    setEditorStep(0);
    setNotice(
      next && extended && extended.sections.length > next.sections.length
        ? "Mevcut metinler korunarak eksik ayrıntılı başlıklar eklendi. Kalıcı olması için evrakı kaydedin."
        : ""
    );
    setNeedsReview(false);
    setGenerated(false);
  }

  function patch(key: keyof TeacherDocument, value: string) {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
    setNotice("");
  }

  function suggest(action: DraftAction) {
    if (!draft || account.busy) return;
    const result = suggestDocument(draft, action);
    if (result.error) {
      setNotice(result.error);
      return;
    }
    const changed = result.sections.filter(
      (s, i) => s.text !== draft.sections[i]?.text && draft.sections[i]?.text.trim()
    );
    if (
      changed.length &&
      !window.confirm(
        "Taslak oluşturulunca ilgili alanlardaki mevcut metinler değişecek. Devam etmek istiyor musunuz?"
      )
    )
      return;
    setDraft({ ...draft, sections: result.sections });
    setNeedsReview(true);
    setGenerated(true);
    setNotice(
      "Taslak oluşturuldu. Önerileri gerçek toplantı ve çalışmalarına göre düzenle; sorumlu kişileri ve tarihleri tamamla."
    );
  }

  async function save() {
    if (needsReview || !draft || !account.ready || invalid || account.busy) return;
    if (!draft.title.trim() || !draft.school.trim() || !draft.teacher.trim()) {
      setNotice("Belge adı, okul ve öğretmen adını doldur.");
      return;
    }
    const saved = { ...draft, updatedAt: new Date().toISOString() };
    const next = [saved, ...archive.filter((d) => d.id !== saved.id)];
    if (
      next.length > 100 ||
      new TextEncoder().encode(JSON.stringify({ version: 1, documents: next })).length > 180000
    ) {
      setNotice(
        "Evrak arşivi sınırına ulaşıldı. Bu belgeyi Word veya koruma kopyası olarak indir; önceki kayıtların korunuyor."
      );
      return;
    }
    const original = draft;
    if (await account.save({ version: 1, documents: next })) {
      if (current.current === original) {
        setDraft(saved);
        setBaseline(JSON.stringify(saved));
      }
      setNotice("Evrak hesabına kaydedildi.");
    }
  }

  const input = (label: string, key: keyof TeacherDocument, type = "text") => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        type={type}
        maxLength={key === "participants" ? 10000 : 150}
        value={String(draft?.[key] ?? "")}
        onChange={(e) => patch(key, e.target.value)}
        className="mt-1 w-full border px-3 py-2 text-sm"
      />
    </label>
  );

  const filteredArchive = archive.filter((d) => filter === "all" || d.kind === filter);

  return (
    <main className="mx-auto w-full space-y-5 p-6">
      <PageHeader
        title={draft ? `${labels[draft.kind]} Hazırla` : "Evrak Merkezi"}
        icon="documents"
        description={
          draft
            ? "Adım adım belge bilgilerini tamamla, taslak oluştur, önizle ve kaydet."
            : "Zümre ve ŞÖK tutanaklarını, aylık Maarif raporlarını hazırla; kaydet ve çıktı al."
        }
        actions={
          draft ? (
            <button
              type="button"
              className="ui-button ui-button-secondary"
              disabled={account.busy}
              onClick={() => switchDraft(null)}
            >
              ← Arşive dön
            </button>
          ) : (
            <Link href="/evraklar" className="ui-button ui-button-secondary">
              ← Evrak araçları
            </Link>
          )
        }
      />

      <div
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-slate-700"
        role="status"
      >
        {!account.ready
          ? account.message || "Evraklar açılıyor…"
          : invalid
            ? "Evrak kayıtlarının biçimi tanınamadı. Kayıtların üzerine yazılmayacak."
            : notice ||
              account.message ||
              (draft
                ? dirty
                  ? "Kaydedilmemiş değişiklikler var."
                  : "Belgeyi saklamak için son adımda Kaydet düğmesini kullan."
                : "Evraklar yerel olarak saklanır. Yeni belge oluştur veya kayıtlı bir belgeyi aç.")}
      </div>

      {!draft ? (
        <>
          <section className="ui-panel space-y-3" aria-label="Yeni belge oluştur">
            <h2 className="text-lg font-bold">Yeni belge oluştur</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {(Object.keys(labels) as Kind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className="ui-menu-option"
                  disabled={!account.ready || invalid || account.busy}
                  onClick={() => switchDraft(newDocument(kind, profile))}
                >
                  <span className="ui-menu-copy">
                    <span className="ui-menu-title">{labels[kind]}</span>
                    <span className="ui-menu-description">
                      {kind === "maarif"
                        ? "Tema, çalışmalar ve değerlendirme"
                        : "Gündem, görüşmeler, kararlar ve imzalar"}
                    </span>
                  </span>
                  <span className="ui-menu-end" aria-hidden="true">
                    →
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="ui-panel space-y-4" aria-label="Kaydedilmiş evraklar">
            <div className="ui-panel-heading">
              <h2 className="text-lg font-bold">
                Kaydedilmiş evraklar ({filteredArchive.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Evrak türü filtresi"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as Kind | "all")}
                  className="border px-3 py-2 text-sm"
                >
                  <option value="all">Tümü</option>
                  {(Object.keys(labels) as Kind[]).map((k) => (
                    <option key={k} value={k}>
                      {labels[k]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="ui-button ui-button-secondary"
                  disabled={!account.ready || invalid}
                  onClick={() =>
                    download(
                      new Blob([JSON.stringify({ version: 1, documents: archive }, null, 2)], {
                        type: "application/json",
                      }),
                      "evrak-koruma-kopyasi.json"
                    )
                  }
                >
                  Koruma kopyası indir
                </button>
              </div>
            </div>

            {filteredArchive.length === 0 && account.ready && !invalid ? (
              <p className="text-sm text-slate-600">
                Henüz kaydedilmiş evrak yok. Yukarıdan bir evrak türü seç.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredArchive.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <strong className="block text-sm text-slate-900">{d.title}</strong>
                      <p className="text-xs text-slate-600">
                        {d.className} · {d.kind === "maarif" ? d.month : d.period} · {d.date}
                      </p>
                      <small className="text-xs text-slate-400">
                        Son kayıt: {new Date(d.updatedAt).toLocaleString("tr-TR")}
                      </small>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="ui-button ui-button-primary"
                        disabled={account.busy}
                        onClick={() => switchDraft(d)}
                      >
                        Aç / düzenle
                      </button>
                      <button
                        type="button"
                        className="ui-button ui-button-secondary"
                        onClick={() => exportWord(d)}
                      >
                        Word indir
                      </button>
                      <button
                        type="button"
                        className="ui-button ui-button-secondary"
                        onClick={() => {
                          if (!printDocument(d)) setNotice("Çıktı penceresi açılamadı.");
                        }}
                      >
                        PDF / Yazdır
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="space-y-4" aria-label="Evrak düzenleme">
          <StepFlowBar
            steps={EDITOR_STEPS}
            currentIndex={editorStep}
            onSelect={setEditorStep}
            ariaLabel="Evrak hazırlama adımları"
          />

          <fieldset disabled={account.busy} className="ui-panel space-y-4">
            {editorStep === 0 && (
              <>
                <h2 className="text-lg font-bold">1. Üst bilgiler ve katılımcılar</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {input("Belge adı", "title")}
                  {input("Okul", "school")}
                  {input("Öğretmen", "teacher")}
                  {input("Eğitim öğretim yılı", "year")}
                  {input(
                    draft.kind === "sok" ? "Sınıf / şube" : "Sınıf düzeyi / şubeler",
                    "className"
                  )}
                  {input("Tarih", "date", "date")}
                  {draft.kind === "maarif" ? (
                    <label className="block text-sm font-medium text-slate-700">
                      Rapor ayı
                      <select
                        value={draft.month}
                        onChange={(e) => patch("month", e.target.value)}
                        className="mt-1 w-full border px-3 py-2 text-sm"
                      >
                        {months.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <>
                      <label className="block text-sm font-medium text-slate-700">
                        Toplantı dönemi
                        <select
                          value={draft.period}
                          onChange={(e) => patch("period", e.target.value)}
                          className="mt-1 w-full border px-3 py-2 text-sm"
                        >
                          {(draft.kind === "zumre"
                            ? ["Sene başı", "2. dönem başı", "Sene sonu", "Ek toplantı"]
                            : ["1. dönem", "2. dönem", "Yıl sonu", "Ek toplantı"]
                          ).map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </label>
                      {input("Toplantı numarası", "meetingNumber")}
                      {input("Toplantı yeri", "place")}
                      {input("Saat", "time", "time")}
                      {input("Toplantı başkanı", "chair")}
                    </>
                  )}
                  {input("Okul müdürü / onaylayan", "principal")}
                </div>
                {draft.kind !== "maarif" && (
                  <label className="block text-sm font-medium text-slate-700">
                    Katılımcılar ve görevleri
                    <textarea
                      maxLength={10000}
                      placeholder="Her satıra bir ad ve görev yaz."
                      value={draft.participants}
                      onChange={(e) => patch("participants", e.target.value)}
                      className="mt-1 min-h-36 w-full border px-3 py-2 text-sm"
                    />
                  </label>
                )}
              </>
            )}

            {editorStep === 1 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">2. Bölümler ve taslak önerileri</h2>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="ui-button ui-button-secondary"
                      onClick={() => suggest("outline")}
                    >
                      Boş başlıkları doldur
                    </button>
                    {draft.kind === "maarif" ? (
                      <button
                        type="button"
                        className="ui-button ui-button-secondary"
                        onClick={() => suggest("monthly")}
                      >
                        Aylık taslak oluştur
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="ui-button ui-button-secondary"
                          onClick={() => suggest("discussion")}
                        >
                          Görüşme taslağı
                        </button>
                        <button
                          type="button"
                          className="ui-button ui-button-secondary"
                          onClick={() => suggest("decisions")}
                        >
                          Karar taslağı
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  Otomatik metinler öneri taslağıdır; yapılan çalışmalar veya alınmış kararlar
                  olarak kendiliğinden onaylanmaz.
                </p>
                <div className="space-y-4">
                  {draft.sections.map((s, i) => (
                    <label key={s.title} className="block text-sm font-medium text-slate-700">
                      {s.title}
                      {sectionPrompt(draft.kind, s.title) && (
                        <small className="block font-normal text-slate-500">
                          {sectionPrompt(draft.kind, s.title)}
                        </small>
                      )}
                      <textarea
                        maxLength={15000}
                        value={s.text}
                        placeholder={
                          draft.kind === "maarif"
                            ? "Gerçekleşen çalışmalarını ve değerlendirmelerini yaz."
                            : "Toplantıya ait bilgileri yaz."
                        }
                        onChange={(e) => {
                          const text = e.target.value;
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  sections: d.sections.map((section, n) =>
                                    n === i ? { ...section, text } : section
                                  ),
                                }
                              : d
                          );
                          setNotice("");
                        }}
                        className="mt-1 min-h-36 w-full border px-3 py-2 text-sm"
                      />
                    </label>
                  ))}
                </div>
              </>
            )}

            {editorStep === 2 && (
              <>
                <h2 className="text-lg font-bold">3. Önizleme ve çıktı</h2>
                {generated && (
                  <label className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={!needsReview}
                      onChange={(e) => setNeedsReview(!e.target.checked)}
                    />
                    Otomatik taslağı gerçek toplantı ve çalışmalarına göre düzenledim, içeriğini
                    kontrol ettim.
                  </label>
                )}
                <article
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-slate-900"
                  aria-label="Belge önizlemesi"
                >
                  {documentLines(draft).map((s, i) => (
                    <section key={i}>
                      <h3 className="text-base font-bold">{s.title}</h3>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
                        {s.text || "—"}
                      </p>
                    </section>
                  ))}
                </article>
              </>
            )}
          </fieldset>

          <StepNavFooter
            currentIndex={editorStep}
            totalSteps={EDITOR_STEPS.length}
            onPrev={() => setEditorStep((s) => Math.max(0, s - 1))}
            onNext={() => setEditorStep((s) => Math.min(EDITOR_STEPS.length - 1, s + 1))}
            endAction={
              <>
                <button
                  type="button"
                  className="ui-button ui-button-secondary"
                  onClick={() => exportWord(draft)}
                >
                  Word indir
                </button>
                <button
                  type="button"
                  className="ui-button ui-button-secondary"
                  onClick={() => {
                    if (!printDocument(draft))
                      setNotice(
                        "Çıktı penceresi açılamadı. Tarayıcıda bu site için açılır pencereye izin ver."
                      );
                  }}
                >
                  Çıktı al / PDF
                </button>
                <button
                  type="button"
                  className="ui-button ui-button-primary"
                  disabled={!account.ready || invalid || account.busy || needsReview}
                  onClick={() => void save()}
                >
                  {account.busy ? "Kaydediliyor…" : "Evrakı kaydet"}
                </button>
              </>
            }
          />
        </section>
      )}
    </main>
  );
}
