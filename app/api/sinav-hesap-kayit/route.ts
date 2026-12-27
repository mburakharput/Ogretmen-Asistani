import { NextResponse } from "next/server";
import { decodeStore } from "../../sinavlar/model";
import { isAllowedExamWriteOrigin } from "./origin-guard";
import { getLocalDb } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const LOCAL_USER_ID = "local-teacher";
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });

export async function GET() {
  try {
    const data = getLocalDb().getExamStore();
    let store = null;
    if (data.store) {
      try {
        store = decodeStore(JSON.stringify(data.store));
      } catch (error) {
        return json(
          {
            error: `Yerel sınav kayıtları açılamadı. ${error instanceof Error ? error.message : "Kayıt uyumluluğunu kontrol edin."} Kayıtlarınız değiştirilmedi.`,
            code: "STORE_DECODE_FAILED",
          },
          422
        );
      }
    }
    return json({ userId: LOCAL_USER_ID, revision: data.revision, updatedAt: data.updatedAt, store });
  } catch (error) {
    console.error("[sinav-hesap-kayit GET]", error);
    return json({ error: "Yerel sınav kayıtlarına bağlanılamadı." }, 503);
  }
}

export async function PUT(request: Request) {
  try {
    if (!isAllowedExamWriteOrigin(request)) return json({ error: "Geçersiz istek." }, 403);
    if ((Number(request.headers.get("content-length")) || 0) > 12 * 1024 * 1024) {
      return json({ error: "Kayıt 10 MB sınırını aşıyor." }, 413);
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 12 * 1024 * 1024) {
      return json({ error: "Kayıt 10 MB sınırını aşıyor." }, 413);
    }
    const body = JSON.parse(raw);
    if (!Number.isSafeInteger(body.revision) || body.revision < 0) {
      return json({ error: "Kayıt sürümü geçersiz." }, 400);
    }
    let store;
    try {
      store = decodeStore(JSON.stringify(body.store));
    } catch {
      return json({ error: "Kayıt biçimi geçersiz." }, 400);
    }
    if (Buffer.byteLength(JSON.stringify(store)) > 10 * 1024 * 1024) {
      return json({ error: "Kayıt 10 MB sınırını aşıyor. Büyük görselleri küçült." }, 413);
    }
    const saved = getLocalDb().saveExamStore(store, body.revision);
    if (saved.conflict) {
      return json({ error: "Başka bir sekmede daha yeni kayıt var. Üzerine yazılmadı." }, 409);
    }
    return json({ userId: LOCAL_USER_ID, revision: saved.revision, updatedAt: saved.updatedAt });
  } catch {
    return json({ error: "Yerel veritabanına kaydetme tamamlanamadı." }, 503);
  }
}
