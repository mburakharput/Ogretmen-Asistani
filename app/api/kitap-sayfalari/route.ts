import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Volume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    language?: string;
    pageCount?: number;
    publisher?: string;
    publishedDate?: string;
    industryIdentifiers?: { type: string; identifier: string }[];
  };
};

function normalizeName(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("tr-TR")
    .replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim();
}

function searchName(value: string) {
  return normalizeName(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 }); }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  const { title, author } = body as { title?: unknown; author?: unknown };
  if (typeof title !== "string" || !title.trim() || title.length > 300 ||
      (author !== null && author !== undefined && (typeof author !== "string" || author.length > 200))) {
    return NextResponse.json({ error: "Kitap adı veya yazar geçersiz." }, { status: 400 });
  }
  if (typeof author !== "string" || !author.trim()) {
    return NextResponse.json({ candidates: [], note: "Yazar bilgisi olmadığı için güvenilir eşleştirme yapılamadı." });
  }
  const clean = (value: string) => value.replace(/["\\]/g, " ").trim();
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", `intitle:"${clean(title)}" inauthor:"${clean(author)}"`);
  url.searchParams.set("maxResults", "40");
  url.searchParams.set("printType", "books");

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Google Books API anahtarı tanımlanmamış. Projenin .env.local dosyasına GOOGLE_BOOKS_API_KEY ekleyip sunucuyu yeniden başlat." }, { status: 503 });
  }
  url.searchParams.set("key", apiKey);

  try {
    const queries = [
      `intitle:"${clean(title)}" inauthor:"${clean(author)}"`,
      `intitle:"${clean(title)}"`,
    ];
    for (const query of queries) {
    url.searchParams.set("q", query);
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), cache: "no-store" });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({})) as {
        error?: { errors?: { reason?: string }[]; status?: string };
      };
      const reasons = failure.error?.errors?.map((item) => item.reason ?? "") ?? [];
      const quota = response.status === 429 || failure.error?.status === "RESOURCE_EXHAUSTED" ||
        reasons.some((reason) => ["quotaExceeded", "dailyLimitExceeded", "rateLimitExceeded", "userRateLimitExceeded"].includes(reason));
      const denied = response.status === 400 || response.status === 401 || response.status === 403;
      return NextResponse.json({ error: quota
        ? "Google Books kota sınırına ulaşıldı. Google Cloud projesindeki Books API kotasını kontrol et."
        : denied
          ? "Google Books erişimi reddedildi. API anahtarını, projesinde Books API'nin etkin olduğunu ve anahtarın API kısıtlamalarını kontrol et."
          : "Kitap kaynağına şu anda erişilemiyor."
      }, { status: quota ? 429 : denied ? 503 : 502 });
    }
    const data = await response.json() as { items?: Volume[] };
    const candidates = (Array.isArray(data.items) ? data.items : []).flatMap((volume) => {
      const info = volume.volumeInfo;
      if (!volume.id || !info || !info.title || !Number.isInteger(info.pageCount) ||
          (info.pageCount ?? 0) < 1 || (info.pageCount ?? 0) > 20000 ||
          (info.language && info.language !== "tr")) return [];
      const requestedTitle = searchName(title);
      const foundTitle = searchName(info.title);
      const sameTitle = requestedTitle === foundTitle;
      // Only permit an added subtitle when the source author also matches.
      const sameAuthor = Array.isArray(info.authors) && info.authors.some((name) => searchName(name) === searchName(author));
      const subtitleMatch = requestedTitle.length >= 8 && foundTitle.startsWith(requestedTitle + " ");
      if (!sameTitle && !(subtitleMatch && sameAuthor)) return [];
      const autoSelect = normalizeName(info.title) === normalizeName(title) &&
        Array.isArray(info.authors) && info.authors.some((name) => normalizeName(name) === normalizeName(author)) &&
        info.language === "tr";
      return [{
        id: volume.id, title: info.title, authors: info.authors ?? [], autoSelect,
        pageCount: info.pageCount as number,
        publisher: info.publisher ?? "Yayınevi belirtilmemiş",
        publishedDate: info.publishedDate ?? "",
        isbn: info.industryIdentifiers?.find((item) => item.type === "ISBN_13")?.identifier ??
          info.industryIdentifiers?.find((item) => item.type === "ISBN_10")?.identifier ?? "",
        source: `https://books.google.com/books?id=${encodeURIComponent(volume.id)}`,
      }];
    });
    const unique = candidates.filter((candidate, index, all) => all.findIndex((item) => item.id === candidate.id) === index);
    if (unique.length) return NextResponse.json({ candidates: unique, note: "Yazım farkı veya eksik yazar bilgisi olan sonuçları kaydetmeden önce kontrol et." });
    }
    return NextResponse.json({ candidates: [], note: "Başlıkla ikinci arama da yapıldı; Google Books'ta uygun sayfa sayısı bulunamadı." });
  } catch {
    return NextResponse.json({ error: "İnternet kaynağı yanıt vermedi. Tekrar deneyebilirsin." }, { status: 502 });
  }
}
