"use client";

// MEB TTKB Öğretmenlik Alanları, Atama ve Ders Okutma Esasları.
// Ortaokulda kullanılan temel alanlar ve yabancı dil/özel eğitim alanları.
export const middleSchoolBranches = [
  "Türkçe", "İlköğretim Matematik", "Fen Bilimleri", "Sosyal Bilgiler",
  "İngilizce", "Din Kültürü ve Ahlâk Bilgisi", "Beden Eğitimi",
  "Görsel Sanatlar", "Müzik", "Bilişim Teknolojileri", "Teknoloji ve Tasarım",
  "Rehberlik", "Özel Eğitim", "Almanca", "Fransızca", "Arapça",
] as const;

export function isOfficialBranch(value: string) {
  return middleSchoolBranches.some(branch => branch === value);
}

export default function BransSecimi({ value, onChange, disabled }: {
  value: string; onChange: (value: string) => void; disabled?: boolean;
}) {
  return <select required value={value} disabled={disabled}
    onChange={event => onChange(event.target.value)}
    className="mt-1 block w-full rounded-lg border p-3">
    <option value="">Branş seçin</option>
    {value && !isOfficialBranch(value) &&
      <option value={value} disabled>{value} — resmî alan seçin</option>}
    {middleSchoolBranches.map(branch =>
      <option key={branch} value={branch}>{branch}</option>)}
  </select>;
}
