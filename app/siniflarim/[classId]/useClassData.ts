"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {useAccountProfile} from "../../components/AccountProfile";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import {readRosterState,rosterStateKey,type RosterState} from "../../e-okul/roster-state";
import {studentRosterChanged} from "../../data/student-roster";
import { createClient } from "../../../utils/supabase/client";

type Student = {
  id: string;
  first_name: string;
  last_name: string;
  student_no: string;
  class_id: string;
  bep: boolean | null;
  inclusion: boolean | null;
};

type Book = {
  id: string;
  student_id: string;
  page_count: number | null;
  status: string;
};

export default function useClassData(classId: string) {
  const profile=useAccountProfile(),stateKey=rosterStateKey(classId,profile.academicYear);
  const archive=usePreparationPreference<RosterState>(stateKey);
  let inactiveIds:string[]=[],archiveError=archive.message;
  if(archive.ready)try{inactiveIds=readRosterState(archive.value).inactiveIds;}catch(cause){archiveError=cause instanceof Error?cause.message:"Öğrenci arşivi açılamadı.";}
  const [loadedClass,setLoadedClass]=useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [books, setBooks] = useState<Book[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [bookError, setBookError] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const active = useRef<AbortController | null>(null);

  const reload = useCallback(async () => {
    active.current?.abort();

    const controller = new AbortController();
    active.current = controller;

    setLoading(true);
    setError(null);
    setBookError(null);

    const timeout = setTimeout(
      () => controller.abort(),
      15000
    );

    try {
      const supabase = createClient();

      const [studentResult, bookResult] =
        await Promise.all([
          supabase
            .from("students")
            .select(
              "id, first_name, last_name, student_no, class_id, bep, inclusion"
            )
            .eq("class_id", classId)
            .order("student_no", { ascending: true })
            .abortSignal(controller.signal),

          supabase
            .from("student_books")
            .select(
              "id, student_id, page_count, status"
            )
            .eq("class_id", classId)
            .abortSignal(controller.signal),
        ]);

      if (active.current !== controller) return;

      const timeoutMessage =
        "Bağlantı 15 saniyede tamamlanamadı.";

      if (studentResult.error) {
        setError(
          controller.signal.aborted
            ? timeoutMessage
            : studentResult.error.message
        );
      } else {
        setStudents(
          (studentResult.data ?? [])
            .map((student) => ({
              id: String(student.id),
              first_name: String(
                student.first_name ?? ""
              ),
              last_name: String(
                student.last_name ?? ""
              ),
              student_no: String(
                student.student_no ?? ""
              ),
              class_id: String(student.class_id),
              bep: student.bep ?? null,
              inclusion: student.inclusion ?? null,
            }))
            .sort((a, b) =>
              a.student_no.localeCompare(
                b.student_no,
                "tr",
                { numeric: true }
              )
            )
        );
      }

      if (bookResult.error) {
        setBookError(
          controller.signal.aborted
            ? timeoutMessage
            : bookResult.error.message
        );
      } else {
        setBooks(
          (bookResult.data ?? []).map((book) => ({
            id: String(book.id),
            student_id: String(book.student_id),
            page_count: book.page_count ?? null,
            status: String(book.status ?? ""),
          }))
        );
      }
    } catch (cause) {
      if (active.current !== controller) return;

      const message = controller.signal.aborted
        ? "Bağlantı 15 saniyede tamamlanamadı."
        : cause instanceof Error
          ? cause.message
          : "Bağlantı kurulamadı.";

      setError(message);
      setBookError(message);
    } finally {
      clearTimeout(timeout);

      if (active.current === controller) {
        setLoadedClass(classId);
        setLoading(false);
      }
    }
  }, [classId]);

  useEffect(() => {
    let mounted=true;
    queueMicrotask(()=>{if(mounted){setStudents([]);setBooks([]);void reload();}});

    return () => {
      mounted=false;
      active.current?.abort();
      active.current = null;
    };
  }, [reload]);

  useEffect(() => {
    const refresh = () => { window.dispatchEvent(new CustomEvent("exam-preparation-preference-changed",{detail:stateKey}));void reload(); };
    window.addEventListener(studentRosterChanged, refresh);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener(studentRosterChanged, refresh); window.removeEventListener("focus", refresh); };
  }, [reload,stateKey]);

  return {
    students:loadedClass===classId&&archive.ready&&!archiveError?students.filter(s=>!inactiveIds.includes(s.id)):[],
    archivedStudents:loadedClass===classId&&archive.ready&&!archiveError?students.filter(s=>inactiveIds.includes(s.id)):[],
    books:loadedClass===classId?books:[],
    error:archiveError||(loadedClass===classId?error:null),
    bookError:loadedClass===classId?bookError:null,
    loading:loadedClass!==classId||loading||(!archive.ready&&!archiveError),
    reload,
  };
}
