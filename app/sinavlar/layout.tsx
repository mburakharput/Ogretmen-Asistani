import type { ReactNode } from "react";
import { classes, school, teacher } from "../data/school";
import { createClient } from "../../utils/supabase/server";
import ExamCenter from "./ExamCenter";
import type { Student } from "./model";

export default async function ExamsLayout({children}:{children:ReactNode}) {
  let students: Student[] = [];
  let studentError = "";

  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    const loadStudents = async (): Promise<Student[]> => {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from("students")
        .select(
          "id, first_name, last_name, student_no, class_id"
        )
        .in(
          "class_id",
          classes.map((item) => item.id)
        )
        .abortSignal(controller.signal);

      if (error) {
        throw new Error(
          `${error.message}${
            error.code ? ` (${error.code})` : ""
          }`
        );
      }

      return (data ?? [])
        .map((student) => ({
          id: String(student.id),
          first_name: String(student.first_name ?? ""),
          last_name: String(student.last_name ?? ""),
          student_no: String(student.student_no ?? ""),
          class_id: String(student.class_id ?? ""),
        }))
        .sort((a, b) =>
          a.student_no.localeCompare(
            b.student_no,
            "tr",
            { numeric: true }
          )
        );
    };

    const timeout = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        controller.abort();

        reject(
          new Error(
            "Öğrenci bağlantısı 15 saniyede tamamlanamadı."
          )
        );
      }, 15000);
    });

    students = await Promise.race([
      loadStudents(),
      timeout,
    ]);

    if (!students.length) {
      studentError =
        "Bağlantı kuruldu ancak sınıfların için öğrenci kaydı dönmedi. " +
        "Oturumunu ve Sınıflarım bölümündeki öğrenci listesini kontrol et.";
    }
  } catch (error) {
    studentError =
      "Öğrenci listesi yüklenemedi: " +
      (error instanceof Error
        ? error.message
        : "Bilinmeyen bağlantı hatası.");
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  return (
    <> <ExamCenter
      classes={classes}
      school={school.name}
      year={school.academicYear}
      defaultClass={teacher.guidanceClassId}
      students={students}
      studentError={studentError}
    />{children}</>
  );
}