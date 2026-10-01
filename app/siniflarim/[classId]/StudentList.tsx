"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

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
}: {
  students: Student[];
  classId: string;
}) {
  const [search, setSearch] = useState("");

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (!query) {
      return students;
    }

    return students.filter((student) => {
      const firstName = student.first_name
        ?.toLocaleLowerCase("tr-TR") ?? "";

      const lastName = student.last_name
        ?.toLocaleLowerCase("tr-TR") ?? "";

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

  return (
    <>
      <div className="border-b border-slate-200 p-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Öğrenci adı, soyadı veya numarası ara..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>

        {search && (
          <p className="mt-2 text-xs text-slate-500">
            {filteredStudents.length} öğrenci bulundu
          </p>
        )}
      </div>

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
          filteredStudents.map((student) => (
            <div
              key={student.id}
              className="flex items-center gap-4 p-4 transition hover:bg-slate-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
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

              <Link
                href={`/siniflarim/${classId}/ogrenciler/${student.id}`}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                Öğrenci Kartı →
              </Link>
            </div>
          ))
        )}
      </div>
    </>
  );
}