import { NextResponse } from "next/server";
export async function GET(request: Request) {
  const word = new URL(request.url).searchParams.get("word")?.trim() || "";
  if (!/^[a-zA-ZçÇğĞıİöÖşŞüÜ -]{2,60}$/u.test(word)) return NextResponse.json({ error: "Geçerli bir sözcük yaz." }, { status: 400 });
  try {
    const response = await fetch(`https://sozluk.gov.tr/gts?ara=${encodeURIComponent(word)}`, { signal: AbortSignal.timeout(12000), next: { revalidate: 86400 } });
    if (!response.ok) throw new Error();
    const data: unknown = await response.json();
    const meanings: string[] = [];
    if (Array.isArray(data)) for (const item of data) {
      if (!item || typeof item !== "object" || !Array.isArray(item.anlamlarListe)) continue;
      for (const meaning of item.anlamlarListe) if (typeof meaning?.anlam === "string" && meaning.anlam.trim()) meanings.push(meaning.anlam.trim());
    }
    const unique = [...new Set(meanings)];
    if (!unique.length) return NextResponse.json({ error: "TDK’de bu sözcük için anlam bulunamadı. Elle yazabilirsin." }, { status: 404 });
    return NextResponse.json({ word, meanings: unique.slice(0,30), source: "https://sozluk.gov.tr/" });
  } catch { return NextResponse.json({ error: "TDK bağlantısı kurulamadı. Yeniden dene veya anlamı elle yaz." }, { status: 503 }); }
}
