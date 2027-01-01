export const DEFAULT_VOICESTUDIO_URL = "http://127.0.0.1:3900";
export const DEFAULT_VOICESTUDIO_MODEL = "omnivoice";
export const DEFAULT_VOICESTUDIO_VOICE = "default";

export type VoiceStudioFormat = "mp3" | "wav";

export type VoiceStudioInput = {
  text: string;
  voice: string;
  model: string;
  format: VoiceStudioFormat;
  speed: number;
};

/**
 * Güvenlik ve gizlilik gereği yalnızca yerel (loopback) VoiceStudio adreslerine izin verir.
 * Metin hiçbir zaman dış sunuculara yönlendirilemez.
 */
export function resolveVoiceStudioUrl(raw?: string): string {
  const candidate = (raw || DEFAULT_VOICESTUDIO_URL).trim().replace(/\/+$/, "");
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("VoiceStudio yerel adresi geçersiz.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("VoiceStudio adresi yalnızca http/https olabilir.");
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== "127.0.0.1" && host !== "localhost" && host !== "::1" && host !== "[::1]") {
    throw new Error("Gizlilik gereği VoiceStudio yalnızca yerel bilgisayar adresinde (127.0.0.1 / localhost) kullanılabilir.");
  }
  return parsed.origin;
}

const SAFE_TOKEN = /^[a-zA-Z0-9._:/-]{1,80}$/;

export function validateVoiceStudioInput(raw: unknown): VoiceStudioInput {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Geçersiz istek gövdesi.");
  }
  const body = raw as Record<string, unknown>;
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) throw new Error("Seslendirilecek metin boş olamaz.");
  if (text.length > 12000) throw new Error("Metin en fazla 12.000 karakter olabilir.");

  const voice = typeof body.voice === "string" && body.voice.trim() ? body.voice.trim() : DEFAULT_VOICESTUDIO_VOICE;
  if (!SAFE_TOKEN.test(voice)) throw new Error("Geçersiz ses kimliği.");

  const model = typeof body.model === "string" && body.model.trim() ? body.model.trim() : DEFAULT_VOICESTUDIO_MODEL;
  if (!SAFE_TOKEN.test(model)) throw new Error("Geçersiz model adı.");

  const format: VoiceStudioFormat = body.format === "wav" ? "wav" : "mp3";
  const speedRaw = typeof body.speed === "number" ? body.speed : Number(body.speed ?? 1);
  const speed = Number.isFinite(speedRaw) ? Math.min(1.6, Math.max(0.5, Math.round(speedRaw * 100) / 100)) : 1;

  return { text, voice, model, format, speed };
}
