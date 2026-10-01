export type SchoolClass = {
  id: string;
  grade: number;
  section: string;
  name: string;
  branch: string;
  guidance: boolean;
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

export const classes: SchoolClass[] = [
  {
    id: "5-a",
    grade: 5,
    section: "A",
    name: "5/A",
    branch: "Türkçe",
    guidance: false,
  },
  {
    id: "5-b",
    grade: 5,
    section: "B",
    name: "5/B",
    branch: "Türkçe",
    guidance: false,
  },
  {
    id: "5-c",
    grade: 5,
    section: "C",
    name: "5/C",
    branch: "Türkçe",
    guidance: false,
  },
  {
    id: "5-d",
    grade: 5,
    section: "D",
    name: "5/D",
    branch: "Türkçe",
    guidance: true,
  },
];

export function getClassById(classId: string) {
  return classes.find((item) => item.id === classId);
}

