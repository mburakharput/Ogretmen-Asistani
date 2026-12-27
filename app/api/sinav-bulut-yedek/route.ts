import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { decodeStore } from "../../sinavlar/model";
import { stableBackupJSON } from "../../sinavlar/cloud-backup-data";
import { isAllowedExamWriteOrigin } from "../sinav-hesap-kayit/origin-guard";
import { getLocalDb } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const LOCAL_USER_ID = "local-teacher";
const uuid = (id: string) => /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store, private" } });

export async function GET(request: Request) {
  try {
    const db = getLocalDb();
    const id = new URL(request.url).searchParams.get("id");
    if (id) {
      if (!uuid(id)) return json({ error: "Yedek kimliği geçersiz." }, 400);
      const data = db.getExamBackup(id);
      if (!data) return json({ error: "Bu bilgisayarda böyle bir yedek bulunamadı." }, 404);
      const store = decodeStore(JSON.stringify(data.payload));
      if (createHash("sha256").update(stableBackupJSON(store)).digest("hex") !== data.sha256) {
        return json({ error: "Yedeğin bütünlük kontrolü geçmedi." }, 422);
      }
      return json({ backup: data, store });
    }
    return json({ userId: LOCAL_USER_ID, backups: db.listExamBackups() });
  } catch {
    return json({ error: "Yerel yedeklere ulaşılamadı." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    if (!isAllowedExamWriteOrigin(request)) return json({ error: "Geçersiz istek." }, 403);
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 10 * 1024 * 1024) {
      return json({ error: "Bir yedek en fazla 10 MB olabilir." }, 413);
    }
    const body = JSON.parse(raw);
    const label = typeof body.label === "string" ? body.label.trim() : "Elle oluşturulan yedek";
    if (!label || label.length > 120) return json({ error: "Yedek adı 1–120 karakter olmalı." }, 400);
    let store;
    try {
      store = decodeStore(JSON.stringify(body.store));
    } catch (e) {
      return json({ error: e instanceof Error ? e.message : "Yedek verisi geçersiz." }, 400);
    }
    const canonical = stableBackupJSON(store);
    if (Buffer.byteLength(canonical) > 10 * 1024 * 1024) {
      return json({ error: "Yedek 10 MB sınırını aşıyor." }, 413);
    }
    const backup = getLocalDb().createExamBackup(label, store);
    return json({ backup, userId: LOCAL_USER_ID });
  } catch {
    return json({ error: "Yerel yedek oluşturulamadı." }, 503);
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isAllowedExamWriteOrigin(request)) return json({ error: "Geçersiz istek." }, 403);
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!uuid(id)) return json({ error: "Yedek kimliği geçersiz." }, 400);
    if (!getLocalDb().deleteExamBackup(id)) {
      return json({ error: "Yedek bulunamadı." }, 404);
    }
    return json({ deleted: true });
  } catch {
    return json({ error: "Yerel yedek silinemedi." }, 503);
  }
}
