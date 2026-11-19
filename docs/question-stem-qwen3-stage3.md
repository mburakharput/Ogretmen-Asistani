# Soru kökü, doğru cevap ve kaynak denetimi — 3. aşama (1.0.8 geliştirme adayı)

1.0.7 kaynak paketinin üzerine eklenen üçüncü aşama, Qwen3 tarafından önerilen soru köklerinde açık güvenlik ve tutarlılık hatalarını reddeder: beklenen cevabın soruda aynen bulunması, sayı değişikliği, bilinen olumlu/olumsuz ifade değişikliği, soru amacının açık değişimi, orijinaldeki ayırt edici özel adın kaybolması ve metinde bulunmayan kanıt cümlesi.

Bu denetim **anlamsal eşdeğerlik garantisi değildir**. Yetersiz kanıt veya belirsiz anlam durumunda öneri kullanılmaz; öğretmen soruyu kendisi düzenleyebilir. Yanıt ve dayanak alanları model tarafından değiştirilmez. Tek bir öğretmen onay kutusu, cevabın ve ölçülen bilginin gerçekten korunduğunu incelemeyi gerektirir.

## Yerel test

```powershell
node --experimental-strip-types --test app/dinleme-sinavi/question-stem-rewrite.test.cjs app/dinleme-sinavi/question-stem-rewrite-source.test.cjs
node --test desktop/tests/electron-ollama-contract.test.cjs
npm ci
npx tsc --noEmit
npm run build
```

Tam TypeScript, Windows + Qwen3 gerçek üretim ve 1.0.7 üzerine 1.0.8 Inno Setup yükseltme denemeleri bu kaynak paketinde doğrulanmamıştır. Kaynak paket Release değildir. GitHub deposuna değişiklik gönderilmemiştir; kurulu uygulama ve gerçek kayıtlar değiştirilmemiştir.
