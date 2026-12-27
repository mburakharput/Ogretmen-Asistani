"use client";
import YearInput from "../components/YearInput";
import DateInput from "../components/DateInput";
import ReturnLink from "../components/ReturnLink";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";

import PageHeader from "../components/PageHeader";
import BransSecimi, { isOfficialBranch } from "./BransSecimi";
import { prioritizeAttendanceSpeakers } from "./devamsizlik-konusmacilari";

import TutanakOnizleme from "./TutanakOnizleme";
import { useAccountProfile } from "../components/AccountProfile";
import KisiDuzenle from "./KisiDuzenle";
import { teacher, getClassById } from "../data/school";
import { createMeetingText } from "./gorusme-havuzu";
import { distributeSpeakers } from "./konusmaci-dagit";
import GorusmeKararlar, { type Discussion } from "./GorusmeKararlar";
import { gundemler } from "./gundemler";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "../../utils/local-db/client";
import GundemSecimi from "./GundemSecimi";

type Teacher = {
  id: string;
  full_name: string;
  branch: string;
  document_type: "zumre" | "sok" | null;
  role: "teacher" | "vice_principal" | "school_counselor";
};

const documentTypes = [
  { id: "zumre", title: "Zümre toplantı tutanağı", meeting: true },
  { id: "sok", title: "ŞÖK toplantı tutanağı", meeting: true },
] as const;

export default function EvraklarPage() {
  const [supabase] = useState(() => createClient());
  const profile = useAccountProfile();
  const [allTeachers, setTeachers] = useState<Teacher[]>([]);
  const [documentId, setDocumentId] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [authorId, setAuthorId] = useState("");
  const [principal, setPrincipal] = useState(profile.principalName || "");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [branch, setBranch] = useState("Türkçe");
const [role, setRole] = useState<Teacher["role"]>("teacher");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1);
const [academicYear, setAcademicYear] = useState(profile.academicYear);
const [term, setTerm] = useState("1. dönem");
const [meetingDate, setMeetingDate] = useState(() =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Istanbul",
  }).format(new Date())
);
const [meetingRoom, setMeetingRoom] = useState("");const [meetingPlace, setMeetingPlace] = useState("");
const guidanceClassName =
  getClassById(teacher.guidanceClassId)?.name ?? "";

const className = guidanceClassName;
const [chairId, setChairId] = useState("");
const [agendaText, setAgendaText] = useState("");
const [discussions, setDiscussions] = useState<Discussion[]>([]);
const teachers = allTeachers.filter(
  (person) => person.document_type === documentId
);

const unassignedTeachers = allTeachers.filter(
  (person) => person.document_type === null
);
  const document = documentTypes.find((item) => item.id === documentId);

  useEffect(() => {
    if (profile.principalName) setPrincipal((prev) => prev || profile.principalName || "");
    if (profile.academicYear) setAcademicYear(profile.academicYear);
  }, [profile.principalName, profile.academicYear]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("document_teachers")
          .select("id, full_name, branch, document_type, role")
          .order("full_name");

        if (error) throw error;
        if (active) setTeachers(data ?? []);
      } catch {
        if (active) setMessage("Kişi listesi yüklenemedi. Sayfayı yenileyin.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [supabase]);

  function selectDocument(id: string) {
  setDocumentId(id);
setRole("teacher");
  setStep(1);
  setChairId("");
  setDiscussions([]);
  setMeetingDate(
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Istanbul",
  }).format(new Date())
);
setMeetingRoom("");
  setMeetingPlace("");
  setAgendaText((gundemler[id] ?? []).join("\n"));
  setSelectedIds([]);
  setAuthorId("");
  setPrincipal(profile.principalName || "");
  setShowAdd(false);
  setMessage("");
  setName("");
  setBranch("Türkçe");
}
async function assignPerson(
  personId: string,
  target: "zumre" | "sok"
) {
  if (busy) return;

  setBusy(true);
  setMessage("");

  try {
    const { data, error } = await supabase
      .from("document_teachers")
      .update({ document_type: target })
      .eq("id", personId)
      .is("document_type", null)
      .select("id, full_name, branch, document_type, role")
      .single();

    if (error) throw error;

    setTeachers((current) =>
      current.map((person) =>
        person.id === personId ? data : person
      )
    );

    setMessage(
      target === "zumre"
        ? "Kişi Zümre listesine taşındı."
        : "Kişi ŞÖK listesine taşındı."
    );
  } catch {
    setMessage("Kişi taşınamadı. Sayfayı yenileyip tekrar deneyin.");
  } finally {
    setBusy(false);
  }
}

  function togglePerson(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
    );
  }

  async function addPerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !document) return;

    const fullName = name.trim();
    const personBranch = branch.trim();

    if (fullName.length < 2 || personBranch.length < 2) {
      setMessage("Ad soyad ve branş en az iki karakter olmalı.");
      return;
    }

    if (!isOfficialBranch(personBranch)) {
      setMessage("Listeden resmî bir öğretmenlik alanı seçin.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setMessage("Kişi eklemek için hesabınıza giriş yapın.");
        return;
      }

      const { data, error } = await supabase
        .from("document_teachers")
        .insert({
  user_id: auth.user.id,
  full_name: fullName,
  branch: personBranch,
  document_type: document.id,
role,
})
        .select("id, full_name, branch, document_type, role")
        .single();

      if (error) throw error;

      setTeachers((current) =>
        [...current, data].sort((a, b) =>
          a.full_name.localeCompare(b.full_name, "tr")
        )
      );

      if (document.meeting) {
        setSelectedIds((current) => [...current, data.id]);
      } else {
        setAuthorId(data.id);
      }

      setName("");
      setShowAdd(false);
      setMessage("Kişi kaydedildi ve bu evrak için seçildi.");
    } catch {
      setMessage("Kişi kaydedilemedi. Tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  const selectedPeople = teachers.filter((person) =>
    selectedIds.includes(person.id)
  );
  const author = teachers.find((person) => person.id === authorId);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <PageHeader actions={<ReturnLink fallbackHref="/evraklar" className="ui-button ui-button-secondary">← Geri</ReturnLink>} title="Toplantı Hazırla" description="Toplantı türünü, katılımcıları ve gündemi belirleyerek tutanağını hazırla." icon="documents"/>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {documentTypes.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={busy}
            onClick={() => selectDocument(item.id)}
            aria-pressed={documentId === item.id}
            className={`rounded-xl border p-5 text-left font-medium disabled:opacity-50 ${
              documentId === item.id
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "bg-white"
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      {document && step === 1 && (
        <section className="mt-6 rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-semibold">{document.title}</h2>

          <p className="mt-2 text-sm text-slate-600">
            {document.meeting
              ? "Yalnızca bu toplantıya katılacak kişileri seçin. İmza listesinde seçtiğiniz kişiler yer alacak."
              : "Bu raporu hazırlayan öğretmeni ve imzalayacak okul müdürünü belirleyin."}
          </p>

{!loading && unassignedTeachers.length > 0 && (
  <div className="mt-4 rounded-xl border bg-amber-50 p-4">
    <h3 className="font-semibold">Önceki kayıtları ayır</h3>
    <p className="mt-1 text-sm text-slate-600">
      Bu kişilerin hangi toplantı listesinde bulunacağını seçin.
      İki listede de bulunacak kişiyi diğer listeye ayrıca ekleyebilirsiniz.
    </p>

    <ul className="mt-3 space-y-3">
      {unassignedTeachers.map((person) => (
        <li
          key={person.id}
          className="flex flex-wrap items-center gap-2 rounded-lg bg-white p-3"
        >
          <span className="flex-1">
            {person.full_name} — {person.branch}
          </span>

          <button
            type="button"
            disabled={busy}
            onClick={() => void assignPerson(person.id, "zumre")}
            className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
          >
            Zümre listesine taşı
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void assignPerson(person.id, "sok")}
            className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
          >
            ŞÖK listesine taşı
          </button>
        </li>
      ))}
    </ul>
  </div>
)}
          {loading ? (
            <p className="mt-4">Kişiler yükleniyor…</p>
          ) : document.meeting ? (
            <div className="mt-4 space-y-2">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <button type="button" disabled={busy || teachers.length === 0}
                  onClick={() => setSelectedIds(teachers.map(person => person.id))}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40">
                  Hepsini seç
                </button>
                <button type="button" disabled={busy || selectedIds.length === 0}
                  onClick={() => { setSelectedIds([]); setChairId(""); }}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40">
                  Seçimleri temizle
                </button>
                <span className="text-sm text-slate-500">{selectedIds.length} kişi seçildi</span>
              </div>
              {teachers.length === 0 && (
                <p className="text-sm text-slate-500">
                  Kayıtlı kişi yok. Yeni kişi ekleyebilirsiniz.
                </p>
              )}
              {teachers.map((person) => (
                <label
                  key={person.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(person.id)}
                    onChange={() => togglePerson(person.id)}
                    disabled={busy}
                  />
                  <span>
                    {person.full_name}
                    <span className="ml-2 text-sm text-slate-500">
                      {person.branch}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              <label>
                Raporu hazırlayan öğretmen
                <select
                  value={authorId}
                  onChange={(event) => setAuthorId(event.target.value)}
                  disabled={busy}
                  className="mt-1 block w-full rounded-lg border p-3"
                >
                  <option value="">Öğretmen seçin</option>
                  {teachers.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.full_name} — {person.branch}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Okul müdürü
                <input
                  value={principal}
                  onChange={(event) => setPrincipal(event.target.value)}
                  maxLength={120}
                  className="mt-1 block w-full rounded-lg border p-3"
                  placeholder="Ad soyad"
                />
              </label>
            </div>
          )}

          <button
            type="button"
            disabled={loading || busy}
            onClick={() => setShowAdd((current) => !current)}
            className="mt-4 rounded-lg border border-blue-600 px-4 py-2 text-blue-700 disabled:opacity-50"
          >
            {showAdd ? "Yeni kişi eklemeyi kapat" : "+ Yeni kişi ekle"}
          </button>

{!loading && teachers.length > 0 && (
  <AppDisclosure className="mt-4 rounded-xl border p-4">
    <DisclosureTitle className="cursor-pointer font-medium">
      Kayıtlı kişilerin bilgilerini düzenle
    </DisclosureTitle>

    <div className="mt-3 space-y-3">
      {teachers.map((person) => (
        <KisiDuzenle
          key={person.id}
          person={person}
          onSaved={(updated) => {
            setTeachers((current) =>
              current
                .map((item) =>
                  item.id === updated.id ? updated : item
                )
                .sort((a, b) =>
                  a.full_name.localeCompare(b.full_name, "tr")
                )
            );
          }}
        />
      ))}
    </div>
  </AppDisclosure>
)}
          {showAdd && (
            <form
              onSubmit={addPerson}
              className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4"
            >
              <label>
                Ad soyad
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={busy}
                  className="mt-1 block w-full rounded-lg border p-3"
                />
              </label>

              <label>Görevi<select value={role} disabled={busy} onChange={e => setRole(e.target.value as typeof role)} className="mt-1 block w-full rounded-lg border p-3"><option value="teacher">Öğretmen</option><option value="vice_principal">Müdür Yardımcısı</option><option value="school_counselor">Okul Rehber Öğretmeni</option></select></label><label>
                Branş
                <BransSecimi value={branch} onChange={setBranch} disabled={busy} />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50"
              >
                {busy ? "Kaydediliyor…" : "Kaydet ve bu evrakta kullan"}
              </button>
              <p className="text-xs text-slate-500">
                Eklediğiniz kişi sonraki evraklarda da seçilebilir.
              </p>
            </form>
          )}

          <p role="status" className="mt-3 text-sm">
            {message}
          </p>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold">Bu evrakta yer alacak kişiler</h3>

            {document.meeting ? (
              selectedPeople.length ? (
                <ul className="mt-2 space-y-1">
                  {selectedPeople.map((person) => (
                    <li key={person.id}>
                      {person.full_name} — {person.branch}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm">Henüz katılımcı seçilmedi.</p>
              )
            ) : (
              <div className="mt-2 space-y-1 text-sm">
                <p>Öğretmen: {author?.full_name || "Seçilmedi"}</p>
                <p>Okul müdürü: {principal.trim() || "Girilmedi"}</p>
              </div>
            )}
          </div>
                  <button
            type="button"
            disabled={loading || busy || selectedIds.length === 0}
            onClick={() => setStep(2)}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
          >
            Toplantı bilgilerine devam et
          </button>
        </section>
      )}

      {document && step === 2 && (
        <section className="mt-6 rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-semibold">
            {document.title} — Toplantı bilgileri
          </h2>

          <form
            className="mt-4 grid gap-4"
            onSubmit={(event) => {
  event.preventDefault();

  const agendas = agendaText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  try {
    const randomGroups = distributeSpeakers(
      agendas,
      selectedIds,
      chairId
    );

    const groups = document.id === "sok" ? prioritizeAttendanceSpeakers(agendas, randomGroups, selectedPeople) : randomGroups;
if (document.id === "sok" && agendas.some(a => a.toLocaleLowerCase("tr-TR").includes("devamsız"))) {
 const missing = [!selectedPeople.some(p => p.role === "vice_principal") ? "Müdür Yardımcısı" : "", !selectedPeople.some(p => p.role === "school_counselor") ? "Okul Rehber Öğretmeni" : ""].filter(Boolean);
 if (missing.length) window.alert(`Devamsızlık gündemi için seçilmeyen görevler: ${missing.join(", ")}. Bu kişiler otomatik eklenmez.`);
}
setDiscussions((current) =>
  agendas.map((agenda, index) => {
    const existing = current.find(
      (item) => item.agenda === agenda
    );

    const isAttendance = document.id === "sok" && agenda.toLocaleLowerCase("tr-TR").includes("devamsız");
const speakerIds = isAttendance ? groups[index] : existing
      ? existing.speakerIds.filter((id) => selectedIds.includes(id))
      : groups[index];

    const speakers = speakerIds
      .map((id) => teachers.find((person) => person.id === id))
      .filter((person): person is Teacher => Boolean(person));

    const generated = createMeetingText(
  document.id,
  agenda,
  speakers,
  chairId
);

    return {
      agenda,
      speakerIds,
      discussion: existing?.discussion || generated.discussion,
      decision: existing?.decision || generated.decision,
    };
  })
);

    setStep(3);
  } catch (error) {
    window.alert(
      error instanceof Error ? error.message : "Dağılım yapılamadı."
    );
  }
}}
          >
            <label>
              Öğretim yılı
              <YearInput
                required
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                maxLength={20}
                className="mt-1 block w-full rounded-lg border p-3"
              />
            </label>

            <label>
              Dönem
              <select
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                className="mt-1 block w-full rounded-lg border p-3"
              >
                <option>1. dönem</option>
                <option>2. dönem</option>
              </select>
            </label>

            {document.id === "sok" && (
  <div className="rounded-lg border bg-blue-50 p-3">
    <p className="text-sm text-slate-600">Rehberlik sınıfım</p>
    <p className="font-semibold">
      {guidanceClassName || "Rehberlik sınıfı tanımlanmamış"}
    </p>
  </div>
)}

            <label>
              Toplantı tarihi
              <DateInput
                required
                type="date"
                value={meetingDate}
                onChange={(event) => setMeetingDate(event.target.value)}
                className="mt-1 block w-full rounded-lg border p-3"
              />
            </label>

            <label>
  Toplantı yeri
  <select
    required
    value={meetingPlace}
    onChange={(event) => {
      setMeetingPlace(event.target.value);
      setMeetingRoom("");
    }}
    className="mt-1 block w-full rounded-lg border p-3"
  >
    <option value="">Toplantı yerini seçin</option>
    <option value="Öğretmenler odası">Öğretmenler odası</option>
    <option value="Kütüphane">Kütüphane</option>
    <option value="Sınıf">Sınıf</option>
  </select>
</label>

{meetingPlace === "Sınıf" && (
  <label>
    Toplantının yapılacağı sınıf / şube
    <input
      required
      value={meetingRoom}
      onChange={(event) => setMeetingRoom(event.target.value)}
      maxLength={30}
      className="mt-1 block w-full rounded-lg border p-3"
    />
  </label>
)}

            <label>
              {document.id === "sok"
  ? "Sınıf rehber öğretmeni"
  : "Zümre başkanı"}
              <select
                required
                value={chairId}
                onChange={(event) => setChairId(event.target.value)}
                className="mt-1 block w-full rounded-lg border p-3"
              >
                <option value="">Katılımcılardan seçin</option>
                {selectedPeople.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.full_name} — {person.branch}
                  </option>
                ))}
              </select>
            </label>

<GundemSecimi
  type={document.id}
  value={agendaText}
  onChange={setAgendaText}
/>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-lg border px-5 py-3"
              >
                Kişi seçimine dön
              </button>
              <button
                type="submit"
                disabled={!agendaText.trim()}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
              >
                Bilgileri kontrol et
              </button>
            </div>
          </form>
        </section>
      )}

      {document && step === 3 && (
        <section className="mt-6 rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-semibold">Toplantı bilgileri</h2>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["Evrak", document.title],
              ["Öğretim yılı", academicYear],
              ["Dönem", term],
              ...(document.id === "sok"
                ? [["Sınıf / şube", className]]
                : []),
              [
                "Tarih",
                meetingDate
                  ? meetingDate.split("-").reverse().join(".")
                  : "",
              ],
              [
  "Yer",
  meetingPlace === "Sınıf"
    ? `${meetingRoom.trim()} Sınıfı`
    : meetingPlace,
],
              [
                "Başkan",
                selectedPeople.find((person) => person.id === chairId)
                  ?.full_name ?? "",
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-6 font-semibold">Gündem</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {agendaText
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, index) => (
                <li key={index}>{line}</li>
              ))}
          </ol>

          <h3 className="mt-6 font-semibold">Katılımcılar</h3>
          <ul className="mt-2 space-y-1">
            {selectedPeople.map((person) => (
              <li key={person.id}>
                {person.full_name} — {person.branch}
              </li>
            ))}
          </ul>

          <GorusmeKararlar
  documentType={document.id}
  chairId={chairId}
  people={selectedPeople}
  items={discussions}
  onChange={setDiscussions}
/>
<TutanakOnizleme
  documentType={document.id}
  schoolName={profile.schoolName}
  academicYear={academicYear}
  term={term}
  className={className}
  meetingDate={meetingDate}
  meetingPlace={
    meetingPlace === "Sınıf"
      ? `${meetingRoom.trim()} Sınıfı`
      : meetingPlace
  }
  chairId={chairId}
  people={selectedPeople}
  discussions={discussions}
/>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="mt-4 rounded-lg border px-5 py-3"
          >
            Bilgileri düzenle
          </button>
        </section>
      )}
    </main>
  );
}