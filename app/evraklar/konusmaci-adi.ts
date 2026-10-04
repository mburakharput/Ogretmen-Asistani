export function teacherTitle(branch: string): string {
  return `${branch} Öğretmeni`
    .trim()
    .split(/\s+/)
    .map(
      (word) =>
        word.charAt(0).toLocaleUpperCase("tr-TR") + word.slice(1)
    )
    .join(" ");
}

export function speakerName(
  person: { id: string; full_name: string; branch: string; role?: string },
  documentType: string,
  chairId: string
): string {
  if (person.role === "vice_principal") return `Müdür Yardımcısı ${person.full_name}`;
  if (person.role === "school_counselor") return `Okul Rehber Öğretmeni ${person.full_name}`;
  if (person.id === chairId) {
    const title =
      documentType === "zumre"
        ? "Zümre Başkanı"
        : "Sınıf Rehber Öğretmeni";

    return `${title} ${person.full_name}`;
  }

  return `${teacherTitle(person.branch)} ${person.full_name}`;
}
export function personRole(person: { id: string; full_name: string; branch: string; role?: string }, type: string, chairId: string) { return speakerName(person, type, chairId).slice(0, -(person.full_name.length + 1)); }
