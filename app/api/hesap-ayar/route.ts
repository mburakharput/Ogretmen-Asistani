import { NextResponse } from "next/server";
import { isSameLocalOrigin } from "../local-origin";
import { preferenceKeyAllowed, preparationPayloadAllowed } from "./key-policy";
import { getLocalDb } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const LOCAL_USER_ID = "local-teacher";
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store, private" } });
const keyValid = (key: unknown): key is string =>
  typeof key === "string" && key.length <= 160 && /^[a-zA-Z0-9:._-]+$/.test(key) && preferenceKeyAllowed(key);

export async function GET(request: Request) {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!keyValid(key)) return json({ error: "Ayar anahtarı geçersiz." }, 400);
    const result = getLocalDb().getPreference(key);
    return json({ userId: LOCAL_USER_ID, payload: result.payload, revision: result.revision });
  } catch (error) {
    console.error("[hesap-ayar GET]", error);
    return json({ error: "Yerel ayarlar açılamadı." }, 503);
  }
}

export async function PUT(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return json({ error: "Geçersiz istek." }, 403);
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 200000) return json({ error: "Ayarlar çok büyük." }, 413);
    const body = JSON.parse(raw);
    if (!keyValid(body.key) || !Number.isSafeInteger(body.revision) || body.revision < 0 || body.payload === undefined) {
      return json({ error: "Ayar biçimi geçersiz." }, 400);
    }
    if (!preparationPayloadAllowed(body.key, body.payload)) {
      return json({ error: "Sınav hazırlık kayıt biçimi geçersiz; mevcut kayıtlar korunuyor." }, 400);
    }
    const saved = getLocalDb().savePreference(body.key, body.payload, body.revision);
    if (saved.conflict) {
      return json({ error: "Ayarlar başka bir sekmede değişmiş. Sayfayı yenilemeden önce değişikliklerini not al." }, 409);
    }
    return json({ revision: saved.revision });
  } catch {
    return json({ error: "Ayarlar kaydedilemedi." }, 503);
  }
}
