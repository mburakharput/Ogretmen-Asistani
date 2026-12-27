import { isSameLocalOrigin } from "../local-origin";
import { MAX_FILE_BYTES, fileError, fileType, matchesFileType } from "../../sinavlar/account-files";
import { getLocalFileStore } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store, private" } });
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  try {
    const fileStore = getLocalFileStore();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id) {
      if (!uuid.test(id)) return json({ error: "Dosya bulunamadı." }, 404);
      const found = fileStore.readFile(id);
      if (!found) return json({ error: "Dosya bulunamadı." }, 404);
      return new Response(new Uint8Array(found.bytes), {
        headers: {
          "Content-Type": found.record.mime,
          "Content-Disposition": `attachment; filename="dosya"; filename*=UTF-8''${encodeURIComponent(found.record.name)}`,
          "Cache-Control": "no-store, private",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const scope = url.searchParams.get("scope") || undefined;
    const files = fileStore.list(scope).map((f: { id: string; name: string; size: number; created_at: string; category: string }) => ({
      id: f.id,
      name: f.name,
      size: f.size,
      created_at: f.created_at,
      category: f.category,
    }));
    return json({ files });
  } catch {
    return json({ error: "Yerel dosya arşivi açılamadı." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return json({ error: "Geçersiz istek." }, 403);
    }
    if (Number(request.headers.get("content-length")) > MAX_FILE_BYTES + 65536) {
      return json({ error: "Dosya boyut sınırını aşıyor." }, 413);
    }
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "Bir dosya seç." }, 400);
    const name = file.name.replace(/[\u0000-\u001f\u007f/\\]/g, "_").slice(0, 180);
    const invalid = fileError(name, file.size);
    if (invalid) return json({ error: invalid }, 400);
    const mime = fileType(name)!;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesFileType(bytes, mime)) {
      return json({ error: "Dosyanın içeriği uzantısıyla uyuşmuyor veya metin UTF-8 biçiminde değil." }, 400);
    }
    const scope = form.get("category");
    const category = typeof scope === "string" && ["exam", "plan", "reading", "document"].includes(scope) ? scope : "document";
    const saved = getLocalFileStore().saveBytes(name, Buffer.from(bytes), category);
    return json({ file: { id: saved.id, name: saved.name, size: saved.size, created_at: saved.created_at, category: saved.category } }, 201);
  } catch {
    return json({ error: "Dosya yerel arşive kaydedilemedi." }, 503);
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return json({ error: "Geçersiz istek." }, 403);
    }
    const id = new URL(request.url).searchParams.get("id");
    if (!id || !uuid.test(id)) return json({ error: "Dosya bulunamadı." }, 404);
    const deleted = getLocalFileStore().remove(id);
    if (!deleted) return json({ error: "Dosya bulunamadı." }, 404);
    return json({ ok: true });
  } catch {
    return json({ error: "Dosya silinemedi." }, 503);
  }
}
