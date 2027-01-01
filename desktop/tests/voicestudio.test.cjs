const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const moduleUrl = pathToFileURL(
  path.join(__dirname, "../../app/dinleme-sinavi/voicestudio.ts")
).href;

async function loadVoiceStudio() {
  return import(moduleUrl);
}

test("resolveVoiceStudioUrl: varsayilan ve gecerli yerel adresleri kabul eder", async () => {
  const { resolveVoiceStudioUrl, DEFAULT_VOICESTUDIO_URL } = await loadVoiceStudio();
  assert.equal(resolveVoiceStudioUrl(), DEFAULT_VOICESTUDIO_URL);
  assert.equal(resolveVoiceStudioUrl("http://127.0.0.1:3900/"), "http://127.0.0.1:3900");
  assert.equal(resolveVoiceStudioUrl("http://localhost:3900/v1"), "http://localhost:3900");
  assert.equal(resolveVoiceStudioUrl("http://[::1]:3900"), "http://[::1]:3900");
});

test("resolveVoiceStudioUrl: dis alan adlarini ve gecersiz protokolleri reddeder", async () => {
  const { resolveVoiceStudioUrl } = await loadVoiceStudio();
  assert.throws(() => resolveVoiceStudioUrl("https://example.com"), /yerel bilgisayar/);
  assert.throws(() => resolveVoiceStudioUrl("http://192.168.1.10:3900"), /yerel bilgisayar/);
  assert.throws(() => resolveVoiceStudioUrl("ftp://127.0.0.1:3900"), /http\/https/);
  assert.throws(() => resolveVoiceStudioUrl("not-a-url"), /geçersiz/);
});

test("validateVoiceStudioInput: gecerli veriyi normalize eder ve varsayilanlari doldurur", async () => {
  const {
    validateVoiceStudioInput,
    DEFAULT_VOICESTUDIO_MODEL,
    DEFAULT_VOICESTUDIO_VOICE,
  } = await loadVoiceStudio();

  const result = validateVoiceStudioInput({ text: "  Merhaba dünya.  " });
  assert.deepEqual(result, {
    text: "Merhaba dünya.",
    voice: DEFAULT_VOICESTUDIO_VOICE,
    model: DEFAULT_VOICESTUDIO_MODEL,
    format: "mp3",
    speed: 1,
  });

  const custom = validateVoiceStudioInput({
    text: "Dinleme metni",
    voice: "tr-female_01",
    model: "omnivoice:v1",
    format: "wav",
    speed: 2.5,
  });
  assert.equal(custom.format, "wav");
  assert.equal(custom.speed, 1.6);
  assert.equal(custom.voice, "tr-female_01");
  assert.equal(custom.model, "omnivoice:v1");

  const slow = validateVoiceStudioInput({ text: "Yavaş okuma", speed: 0.2 });
  assert.equal(slow.speed, 0.5);
});

test("validateVoiceStudioInput: bos metni, asiri uzunlugu ve guvensiz karakterleri reddeder", async () => {
  const { validateVoiceStudioInput } = await loadVoiceStudio();
  assert.throws(() => validateVoiceStudioInput(null), /Geçersiz istek/);
  assert.throws(() => validateVoiceStudioInput({ text: "   " }), /boş olamaz/);
  assert.throws(() => validateVoiceStudioInput({ text: "a".repeat(12001) }), /12.000/);
  assert.throws(() => validateVoiceStudioInput({ text: "Test", voice: "bad voice!" }), /ses kimliği/);
  assert.throws(() => validateVoiceStudioInput({ text: "Test", model: "../secret model" }), /model adı/);
});
