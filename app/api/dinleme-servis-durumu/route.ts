export const runtime = "nodejs";

/** İsteğe bağlı servislerin yapılandırılma durumunu döndürür (anahtar sızdırmaz). */
export async function GET() {
  const region = process.env.AZURE_SPEECH_REGION || "";
  return Response.json(
    {
      aiQuestions: Boolean(process.env.OPENAI_API_KEY),
      neuralAudio: Boolean(process.env.AZURE_SPEECH_KEY && /^[a-z0-9-]{2,40}$/i.test(region)),
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
