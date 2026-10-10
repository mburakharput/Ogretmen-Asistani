"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";
import { classes } from "../../data/school";
import { splitStudentRoster } from "../../data/student-roster";
import useAbsentStudents from "../../data/useAbsentStudents";

type Student = {
  id: string;
  first_name: string;
  last_name: string;
  student_no: string | number;
  class_id: string;
  bep: boolean | null;
  inclusion: boolean | null;
};

export default function StudentList({
  students,
  classId,
  onChanged,
}: {
  students: Student[];
  classId: string;
  onChanged?: () => void | Promise<void>;
}) {
  const router = useRouter();
  const absence = useAbsentStudents(classId);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showMove, setShowMove] = useState(false);
  const [targetClassId, setTargetClassId] = useState("");
  const [moving, setMoving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const busy = moving || deleting || absence.busy;

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (!query) {
      return students;
    }

    return students.filter((student) => {
      const firstName =
        student.first_name?.toLocaleLowerCase("tr-TR") ?? "";

      const lastName =
        student.last_name?.toLocaleLowerCase("tr-TR") ?? "";

      const fullName = `${firstName} ${lastName}`;
      const studentNo = String(student.student_no ?? "");

      return (
        firstName.includes(query) ||
        lastName.includes(query) ||
        fullName.includes(query) ||
        studentNo.includes(query)
      );
    });
  }, [students, search]);

  const targetClasses = classes.filter(
    (schoolClass) => schoolClass.id !== classId
  );

  const sections = splitStudentRoster(filteredStudents, absence.numbers);
  const filteredIds = sections.regular.map((student) => student.id);

  const allFilteredSelected =
    filteredIds.length > 0 &&
    filteredIds.every((id) => selectedIds.includes(id));

  function toggleStudent(studentId: string) {
    if (busy) return;

    setSelectedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId]
    );
  }

  function toggleAllFiltered() {
    if (busy) return;

    if (allFilteredSelected) {
      setSelectedIds((current) =>
        current.filter((id) => !filteredIds.includes(id))
      );
      return;
    }

    setSelectedIds((current) => [
      ...new Set([...current, ...filteredIds]),
    ]);
  }

  function clearSelection() {
    if (busy) return;

    setSelectedIds([]);
    setShowMove(false);
    setTargetClassId("");
    setActionError("");
  }

  async function addSelectedToAbsent() {
    if (busy || !absence.ready || selectedIds.length === 0) return;
    const selectedNumbers = students
      .filter(student => selectedIds.includes(student.id))
      .map(student => String(student.student_no));
    const saved = await absence.save({
      numbers: [...new Set([...absence.numbers, ...selectedNumbers])],
    });
    if (saved) {
      setSelectedIds([]);
      setShowMove(false);
      setActionError("");
    }
  }

  function openMovePanel() {
    if (busy) return;

    setActionError("");

    if (targetClasses.length === 0) {
      setActionError("Öğrencilerin taşınabileceği başka bir sınıf yok.");
      return;
    }

    setTargetClassId((current) => current || targetClasses[0].id);
    setShowMove(true);
  }

  function cancelMove() {
    if (busy) return;

    setShowMove(false);
    setTargetClassId("");
    setActionError("");
  }

  async function moveSelectedStudents() {
    if (busy || selectedIds.length === 0) {
      return;
    }

    if (!targetClassId || targetClassId === classId) {
      setActionError("Geçerli bir hedef sınıf seç.");
      return;
    }

    setMoving(true);
    setActionError("");

    try {
      const supabase = createClient();

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setActionError("Oturumun açık değil. Önce giriş yap.");
        return;
      }

      const { data, error: moveError } = await supabase
        .from("students")
        .update({
          class_id: targetClassId,
        })
        .eq("class_id", classId)
        .in("id", selectedIds)
        .select("id");

      if (moveError) {
        setActionError(
          moveError.code === "23505"
            ? "Hedef sınıfta aynı öğrenci numarasına sahip bir kayıt var."
            : "Öğrenciler taşınamadı. Lütfen tekrar dene."
        );
        return;
      }

      if (!data || data.length !== selectedIds.length) {
        setActionError(
          "Bazı öğrenciler taşınamadı. İşlem yetkilerini kontrol et."
        );
        return;
      }

      setSelectedIds([]);
      setShowMove(false);
      setTargetClassId("");

      await onChanged?.();
router.refresh();
    } catch {
      setActionError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setMoving(false);
    }
  }

  async function deleteSelectedStudents() {
    if (busy || selectedIds.length === 0) {
      return;
    }

    const count = selectedIds.length;

    const confirmed = window.confirm(
      `${count} öğrenciyi kalıcı olarak silmek istediğine emin misin?\n\nBu işlem geri alınamaz.`
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setActionError("");
    setShowMove(false);

    try {
      const supabase = createClient();

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setActionError("Oturumun açık değil. Önce giriş yap.");
        return;
      }

      const { error: deleteError } = await supabase
        .from("students")
        .delete()
        .eq("class_id", classId)
        .in("id", selectedIds);

      if (deleteError) {
        console.error("Toplu öğrenci silme hatası:", deleteError);
        setActionError(
          `Öğrenciler silinemedi: ${deleteError.message}`
        );
        return;
      }

      const { data: remainingStudents, error: checkError } =
        await supabase
          .from("students")
          .select("id")
          .eq("class_id", classId)
          .in("id", selectedIds);

      if (checkError) {
        console.error("Toplu silme kontrolü hatası:", checkError);
        setActionError(
          "Silme işlemi kontrol edilemedi. Lütfen tekrar dene."
        );
        return;
      }

      if (remainingStudents && remainingStudents.length > 0) {
        setActionError(
          `${remainingStudents.length} öğrenci silinemedi. Silme yetkilerini kontrol et.`
        );
        return;
      }

      setSelectedIds([]);
      setTargetClassId("");

      await onChanged?.();
router.refresh();
    } catch {
      setActionError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setDeleting(false);
    }
  }

  const renderStudent = (student: Student) => {
            const selected = selectedIds.includes(student.id);

            return (
              <div
                key={student.id}
                className={`flex items-center gap-4 p-4 transition ${
                  selected ? "bg-blue-50" : "hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={busy}
                  onChange={() => toggleStudent(student.id)}
                  className="h-5 w-5 shrink-0 cursor-pointer accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={`${student.first_name} ${student.last_name} seç`}
                />

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                  {student.student_no}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {student.first_name} {student.last_name}
                  </p>

                  <p className="text-sm text-slate-500">
                    Öğrenci No: {student.student_no}
                  </p>
                </div>

                <button type="button" disabled={busy || !absence.ready} className="ui-button ui-button-secondary text-xs" onClick={()=>void absence.save({numbers:absence.numbers.includes(String(student.student_no))?absence.numbers.filter(n=>n!==String(student.student_no)):[...absence.numbers,String(student.student_no)]})}>{absence.numbers.includes(String(student.student_no))?"Devamsızlardan çıkar":"Devamsızlara ekle"}</button>
                <Link
                  href={`/siniflarim/${classId}/ogrenciler/${student.id}`}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Öğrenci Kartı →
                </Link>
              </div>
            );
          };

  return (
    <>
      {absence.message&&<p role="status" className="p-3 text-sm">{absence.message}</p>}
      <div className="border-b border-slate-200 p-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Öğrenci adı, soyadı veya numarası ara..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              aria-label="Aramayı temizle"
            >
              ✕
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
            <input
              type="checkbox"
              checked={allFilteredSelected}
              onChange={toggleAllFiltered}
              disabled={busy}
              className="h-4 w-4 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            />
            Tümünü seç
          </label>

          {search && (
            <p className="text-xs text-slate-500">
              {filteredStudents.length} öğrenci bulundu
            </p>
          )}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="border-b border-blue-200 bg-blue-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-blue-900">
                {selectedIds.length} öğrenci seçildi
              </p>

              <button
                type="button"
                onClick={clearSelection}
                disabled={busy}
                className="mt-1 text-xs font-semibold text-blue-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                Seçimi temizle
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void addSelectedToAbsent()}
                disabled={busy || !absence.ready}
                className="ui-button ui-button-secondary"
              >
                Seçilenleri devamsızlara ekle
              </button>
              <button
                type="button"
                onClick={openMovePanel}
                disabled={busy}
                className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                📚 Sınıfa Taşı
              </button>

              <button
                type="button"
                onClick={deleteSelectedStudents}
                disabled={busy}
                className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting
                  ? "🗑️ Siliniyor…"
                  : "🗑️ Seçilenleri Sil"}
              </button>
            </div>
          </div>

          {showMove && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-800">
                Seçilen öğrencileri hangi sınıfa taşıyalım?
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <select
                  value={targetClassId}
                  onChange={(event) =>
                    setTargetClassId(event.target.value)
                  }
                  disabled={busy}
                  className="min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
                >
                  {targetClasses.map((schoolClass) => (
                    <option
                      key={schoolClass.id}
                      value={schoolClass.id}
                    >
                      {schoolClass.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={moveSelectedStudents}
                  disabled={busy || !targetClassId}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {moving ? "Taşınıyor…" : "Taşımayı Onayla"}
                </button>

                <button
                  type="button"
                  onClick={cancelMove}
                  disabled={busy}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
            >
              {actionError}
            </div>
          )}
        </div>
      )}

      <div className="divide-y divide-slate-100">
        {filteredStudents.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-3xl">🔎</div>

            <p className="mt-3 font-semibold text-slate-700">
              Öğrenci bulunamadı
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Arama kelimesini değiştirerek tekrar deneyin.
            </p>
          </div>
        ) : (
          <>{sections.regular.map(renderStudent)}
            <details className="border-t border-slate-200 bg-slate-50"><summary className="cursor-pointer p-4 font-semibold">Sürekli devamsızlar · {sections.permanentlyAbsent.length} öğrenci</summary><p className="px-4 text-sm">Öğrencinin yanındaki “Devamsızlara ekle” düğmesiyle bu listeyi düzenleyebilirsin.</p><div className="divide-y divide-slate-100">
              <label className="flex items-center gap-2 p-4 text-sm"><input type="checkbox" disabled={busy} checked={sections.permanentlyAbsent.every(student => selectedIds.includes(student.id))} onChange={event => { const ids = sections.permanentlyAbsent.map(student => student.id); setSelectedIds(current => event.target.checked ? [...new Set([...current, ...ids])] : current.filter(id => !ids.includes(id))); }}/> Bu gruptaki öğrencilerin tümünü seç</label>
              {sections.permanentlyAbsent.map(renderStudent)}</div></details>
          </>
        )}
      </div>
    </>
  );
}
