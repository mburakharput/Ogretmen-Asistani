> 1.0.11: Inno Setup ana kurulum hattının sözleşme kontrolleri ve opt-in gerçek Qwen3 soru üretimi + soru kökü sadeleştirmesi kabul testi. NSIS göç adayı yalnızca elle çalıştırılabilir; resmî yükseltme garantisi yoktur.

> 1.0.10: 5–8. sınıf soru kökü kalite regresyon senaryoları ve kabul çizelgesi eklendi. Bkz. `docs/question-quality-grade5to8-stage5.md`.

> 1.0.9: Qwen3 öneri karşılaştırma ve öğretmen onayı arayüzü eklendi. Bkz. `docs/question-stem-qwen3-stage4.md`.

# Öğretmen Asistanı — Windows 1.0.10 geliştirme adayı

Bu proje **Next.js + React + Electron** uygulamasıdır. Kullanıcının PackagePilotage dağıtımında **Electron Builder ile masaüstü kaynak hazırlığı → ortak Inno Setup kurulum EXE'si** yöntemi kullanılır. Kaynakta bulunan Electron Builder NSIS ayarları tarihsel/alternatif paketleme yoludur; kurulu Inno sürümünün yerine geçmez.

## 1.0.8'de yeni

- Qwen3 soru kökü sadeleştirme önerileri, kaynak metin ve beklenen cevapla basit tutarlılık kontrollerinden geçirilir.
- Öneri cevabı açıkça içeriyor, sayıları değiştiriyor, bilinen olumsuzluğu tersine çeviriyor veya soru türünü değiştiriyorsa otomatik reddedilir.
- Doğru cevap ve kaynak dayanak alanları yeniden yazılmaz. Öğretmen, öneriyi uygulamadan önce ayrı onay vermelidir.
- Ayrıntı: `docs/question-stem-qwen3-stage3.md`.

## Kaynağı doğrulama

```powershell
npm ci
npx tsc --noEmit
npm run lint
node --experimental-strip-types --test app/dinleme-sinavi/question-stem-rewrite.test.cjs app/dinleme-sinavi/question-stem-rewrite-source.test.cjs
node --test desktop/tests/electron-ollama-contract.test.cjs
npm run build
```

## Paketleme ve yayın uyarısı

PackagePilotage üzerinden üretilecek Inno Setup için **mevcut kurulu sürümün gerçek AppId, kurulum kapsamı, veri dizini, imza/güncelleme anahtarı** korunmalı ve ayrı Windows testinde doğrulanmalıdır. Kaynak ZIP, imzalı bir EXE değildir. 1.0.8 için tam derleme, gerçek Ollama üretimi, kurulum/üzerine yükseltme ve imzalı Release henüz doğrulanmamıştır. `desktop/RELEASE-1.0.1.md` önceki sürüme ait tarihsel nottur.
