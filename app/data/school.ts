export type Student = {
  id: string;
  number: number;
  firstName: string;
  lastName: string;
  gender?: "Erkek" | "Kız";
  bep: boolean;
  inclusion: boolean;
};

export type SchoolClass = {
  id: string;
  grade: number;
  section: string;
  name: string;
  branch: string;
  guidance: boolean;
  students: Student[];
};

export const school = {
  name: "Karacailyas Ortaokulu",
  type: "Ortaokul",
  academicYear: "2026–2027",
};

export const teacher = {
  branch: "Türkçe",
  guidanceClassId: "5-d",
};

function createDemoStudents(
  classId: string,
  count: number,
  startNumber = 101
): Student[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${classId}-${index + 1}`,
    number: startNumber + index,
    firstName: "Demo",
    lastName: `Öğrenci ${index + 1}`,
    bep: index === 0,
inclusion: index === 0,
  }));
}

export const classes: SchoolClass[] = [
  {
    id: "5-a",
    grade: 5,
    section: "A",
    name: "5/A",
    branch: "Türkçe",
    guidance: false,
    students: createDemoStudents("5-a", 30),
  },
  {
    id: "5-b",
    grade: 5,
    section: "B",
    name: "5/B",
    branch: "Türkçe",
    guidance: false,
    students: createDemoStudents("5-b", 29),
  },
  {
    id: "5-c",
    grade: 5,
    section: "C",
    name: "5/C",
    branch: "Türkçe",
    guidance: false,
    students: createDemoStudents("5-c", 31),
  },
  {
    id: "5-d",
    grade: 5,
    section: "D",
    name: "5/D",
    branch: "Türkçe",
    guidance: true,
    students: createDemoStudents("5-d", 30),
  },
];

export function getClassById(classId: string) {
  return classes.find((item) => item.id === classId);
}

export function getTotalStudentCount() {
  return classes.reduce(
    (total, item) => total + item.students.length,
    0
  );
}export function getStudentById(classId: string, studentId: string) {
  const schoolClass = getClassById(classId);

  if (!schoolClass) {
    return undefined;
  }

  return schoolClass.students.find(
    (student) => student.id === studentId
  );
}