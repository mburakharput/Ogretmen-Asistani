export type ParsedRosterStudent = {
  row: number;
  student_no: number;
  first_name: string;
  last_name: string;
  bep: boolean;
  inclusion: boolean;
  issues: string[];
};

function clean(v: unknown): string {
  return String(v ?? "").replace(/\s+/g, " ").trim();
}

function norm(v: unknown): string {
  return clean(v).toLocaleLowerCase("tr-TR");
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = clean(fullName).split(" ").filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] || "", lastName: "" };
  const lastName = parts.pop()!;
  return { firstName: parts.join(" "), lastName };
}

function parseBool(v: unknown): boolean {
  const s = norm(v);
  return ["evet", "true", "1", "var", "x", "e"].includes(s);
}

/**
 * Esnek Excel / CSV / tablo satırlarını öğrenci listesine çevirir.
 * Başlık olarak "Öğrenci No / Okul No / No", "Ad / Adı", "Soyad / Soyadı" veya "Adı Soyadı" kabul eder.
 */
export function parseRosterFromRows(rows: unknown[][]): ParsedRosterStudent[] {
  const nonEmpty = rows.filter((r) => Array.isArray(r) && r.some((c) => clean(c) !== ""));
  if (nonEmpty.length === 0) return [];

  // İlk 10 satır içinde başlık satırını bul
  let headerIdx = -1;
  let noCol = -1;
  let firstCol = -1;
  let lastCol = -1;
  let fullCol = -1;
  let bepCol = -1;
  let incCol = -1;

  for (let i = 0; i < Math.min(10, nonEmpty.length); i++) {
    const h = nonEmpty[i].map(norm);
    const nIdx = h.findIndex((c) => /^(öğrenci\s*no|ogrenci\s*no|okul\s*no|no\.?|numara|öğr\.?\s*no)$/.test(c));
    const fIdx = h.findIndex((c) => /^(ad|adı|adi|isim)$/.test(c));
    const lIdx = h.findIndex((c) => /^(soyad|soyadı|soyadi)$/.test(c));
    const fullIdx = h.findIndex((c) => /^(adı?\s*soyadı?|adi?\s*soyadi?|öğrenci\s*adı?\s*soyadı?|ad\s*-\s*soyad|isim\s*soyisim)$/.test(c));
    if (nIdx >= 0 && ((fIdx >= 0 && lIdx >= 0) || fullIdx >= 0)) {
      headerIdx = i;
      noCol = nIdx;
      firstCol = fIdx;
      lastCol = lIdx;
      fullCol = fullIdx;
      bepCol = h.findIndex((c) => c.includes("bep"));
      incCol = h.findIndex((c) => c.includes("kaynaş") || c.includes("kaynas"));
      break;
    }
  }

  if (headerIdx >= 0) {
    const out: ParsedRosterStudent[] = [];
    for (let i = headerIdx + 1; i < nonEmpty.length; i++) {
      const r = nonEmpty[i];
      const noRaw = clean(r[noCol]).replace(/[^\d]/g, "");
      const studentNo = Number(noRaw);
      let firstName = "";
      let lastName = "";
      if (firstCol >= 0 && lastCol >= 0) {
        firstName = clean(r[firstCol]);
        lastName = clean(r[lastCol]);
      } else if (fullCol >= 0) {
        const split = splitFullName(clean(r[fullCol]));
        firstName = split.firstName;
        lastName = split.lastName;
      }
      if (!noRaw && !firstName && !lastName) continue;
      const issues: string[] = [];
      if (!noRaw || !Number.isSafeInteger(studentNo) || studentNo < 1) issues.push("Öğrenci no geçersiz");
      if (!firstName) issues.push("Ad eksik");
      if (!lastName) issues.push("Soyad eksik");
      out.push({
        row: i + 1,
        student_no: Number.isSafeInteger(studentNo) ? studentNo : 0,
        first_name: firstName,
        last_name: lastName,
        bep: bepCol >= 0 ? parseBool(r[bepCol]) : false,
        inclusion: incCol >= 0 ? parseBool(r[incCol]) : false,
        issues,
      });
    }
    return out;
  }

  // Başlıksız tablo: her satırı metin olarak birleştirip ayrıştır
  return parseRosterFromText(nonEmpty.map((r) => r.map(clean).filter(Boolean).join("\t")).join("\n"));
}

/**
 * Serbest metin, PDF çıktısı, Word paragrafları veya e-Okul Ctrl+V yapıştırmasından
 * öğrenci numarası + ad + soyad satırlarını otomatik çıkarır.
 * Örn: "124  AHMET YILMAZ", "1  124  Ahmet  Yılmaz  E", "124;Ahmet;Yılmaz"
 */
export function parseRosterFromText(rawText: string): ParsedRosterStudent[] {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out: ParsedRosterStudent[] = [];
  const seen = new Set<number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Tab / ; / | ile ayrılmış satırlar
    if (/[\t;|]/.test(line)) {
      const cols = line.split(/[\t;|]+/).map(clean).filter(Boolean);
      // Başlık satırını atla
      if (cols.some((c) => /^(öğrenci\s*no|okul\s*no|sıra\s*no|ad|soyad|cinsiyet)$/i.test(c))) continue;
      // Sıra no + Okul no + Ad + Soyad (veya Okul no + Ad Soyad)
      let numIdx = cols.findIndex((c) => /^\d{1,6}$/.test(c));
      if (numIdx < 0) continue;
      // İlk sütun 1..60 arası sıra no ve ikinci sütun okul no ise ikinciyi kullan
      if (numIdx === 0 && cols.length >= 3 && /^\d{1,6}$/.test(cols[1]) && !/^\p{L}/u.test(cols[1])) {
        numIdx = 1;
      }
      const studentNo = Number(cols[numIdx]);
      const nameParts = cols.slice(numIdx + 1).filter((c) => /^[A-Za-zÇĞİÖŞÜçğıöşü\s'-]{2,}$/.test(c) && !/^(erkek|kız|kiz|e|k|evet|hayır|hayir)$/i.test(c));
      if (nameParts.length === 0) continue;
      let firstName = "";
      let lastName = "";
      if (nameParts.length >= 2 && !nameParts[0].includes(" ") && !nameParts[1].includes(" ")) {
        firstName = nameParts[0];
        lastName = nameParts[1];
      } else {
        const split = splitFullName(nameParts[0]);
        firstName = split.firstName;
        lastName = split.lastName;
      }
      if (!studentNo || !firstName || !lastName || seen.has(studentNo)) continue;
      seen.add(studentNo);
      out.push({ row: i + 1, student_no: studentNo, first_name: firstName, last_name: lastName, bep: false, inclusion: false, issues: [] });
      continue;
    }

    // Düz boşluklu satır (PDF / e-Okul): "[SıraNo]  OkulNo  Ad [İkinciAd] Soyad [E/K]"
    const m = line.match(/^(?:\d{1,3}\s+)?(\d{1,6})\s+([A-Za-zÇĞİÖŞÜçğıöşü][A-Za-zÇĞİÖŞÜçğıöşü\s'-]{2,}?)(?:\s+(?:Erkek|Kız|Kiz|E|K))?$/i);
    if (!m) continue;
    const studentNo = Number(m[1]);
    const nameText = clean(m[2]).replace(/\s+(?:Erkek|Kız|Kiz)$/i, "");
    const { firstName, lastName } = splitFullName(nameText);
    if (!studentNo || !firstName || !lastName || seen.has(studentNo)) continue;
    seen.add(studentNo);
    out.push({ row: i + 1, student_no: studentNo, first_name: firstName, last_name: lastName, bep: false, inclusion: false, issues: [] });
  }

  return out;
}
