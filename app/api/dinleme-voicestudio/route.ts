import {
  DEFAULT_VOICESTUDIO_MODEL,
  resolveVoiceStudioUrl,
  validateVoiceStudioInput,
} from "../../dinleme-sinavi/voicestudio";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store, private" };
const fail = (error: string, status: number) => Response.json({ error }, { status, headers });

function apiKeyHeader(): Record<string, string> {
  const key = (process.env.VOICESTUDIO_API_KEY || process.env.OMNIVOICE_API_KEY || "").trim();
  return key ? { Authorization: `Bearer ${key}` } : {};
}

export async function GET() {
  let baseUrl: string;
  try {
    baseUrl = resolveVoiceStudioUrl(process.env.VOICESTUDIO_API_URL);
  } catch (error) {
    return Response.json(
      {
        available: false,
        url: "",
        models: [] as string[],
        reason: error instanceof Error ? error.message : "VoiceStudio adresi geçersiz.",
      },
      { headers },
    );
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/v1/models`, {
        headers: { ...apiKeyHeader() },
        cache: "no-store",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.ok) {
      const payload = (await response.json().catch(() => null)) as { data?: Array<{ id?: string }> } | null;
      const models = Array.isArray(payload?.data)
        ? payload.data.map((m) => (typeof m?.id === "string" ? m.id : "")).filter(Boolean).slice(0, 20)
        : [DEFAULT_VOICESTUDIO_MODEL];
      return Response.json(
        {
          available: true,
          url: baseUrl,
          models: models.length ? models : [DEFAULT_VOICESTUDIO_MODEL],
          reason: `Yerel VoiceStudio bağlı (${baseUrl}). Metin yalnızca bilgisayarında işlenir.`,
        },
        { headers },
      );
    }

    return Response.json(
      {
        available: false,
        url: baseUrl,
        models: [] as string[],
        reason: `VoiceStudio yanıt verdi ancak hazır değil (HTTP ${response.status}).`,
      },
      { headers },
    );
  } catch {
    return Response.json(
      {
        available: false,
        url: baseUrl,
        models: [] as string[],
        reason: `VoiceStudio şu an çalışmıyor (${baseUrl}). İsteğe bağlıdır; kuruluysa başlatıp tekrar dene.`,
      },
      { headers },
    );
  }
}

export async function POST(request: Request) {
  let baseUrl: string;
  try {
    baseUrl = resolveVoiceStudioUrl(process.env.VOICESTUDIO_API_URL);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "VoiceStudio adresi geçersiz.", 400);
  }

  let raw: string;
  try {
    raw = await request.text();
    if (raw.length > 20000) return fail("Metin çok uzun.", 413);
  } catch {
    return fail("İstek gövdesi okunamadı.", 400);
  }

  let input: ReturnType<typeof validateVoiceStudioInput>;
  try {
    input = validateVoiceStudioInput(JSON.parse(raw));
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Geçersiz istek.", 400);
  }

  try {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    request.signal.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => controller.abort(), 5 * 60 * 1000);
    let upstream: Response;
    try {
      upstream = await fetch(`${baseUrl}/v1/audio/speech`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiKeyHeader(),
        },
        body: JSON.stringify({
          model: input.model,
          input: input.text,
          voice: input.voice,
          response_format: input.format,
          speed: input.speed,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
      request.signal.removeEventListener("abort", onAbort);
    }

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      return fail(
        `VoiceStudio ses üretemedi (HTTP ${upstream.status})${detail ? `: ${detail.slice(0, 180)}` : "."}`,
        502,
      );
    }

    const bytes = new Uint8Array(await upstream.arrayBuffer());
    if (bytes.byteLength < 100 || bytes.byteLength > 65_000_000) {
      return fail("VoiceStudio geçersiz boyutta ses döndürdü.", 502);
    }

    const contentType = input.format === "wav" ? "audio/wav" : "audio/mpeg";
    return new Response(bytes, {
      headers: {
        ...headers,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="dinleme-voicestudio.${input.format}"`,
      },
    });
  } catch {
    return fail(
      request.signal.aborted
        ? "Ses üretimi iptal edildi."
        : "Yerel VoiceStudio servisine ulaşılamadı. Uygulamanın açık olduğundan emin ol.",
      502,
    );
  }
}
