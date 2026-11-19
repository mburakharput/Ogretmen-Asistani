# Öğretmen Asistanı — Güvenlik güncellemesi sonrası kaynak düzeltmesi

## Yapılanlar
- `app/dinleme-sinavi/page.tsx`: React `onClick` olayının `newManualQuestions` fonksiyonuna MouseEvent nesnesi iletilmesine yol açan doğrudan ataması `onClick={() => newManualQuestions()}` olarak düzeltildi. Başka soru üretme davranışları değiştirilmedi.
- `eslint.config.mjs`: `.next`, `out`, `build` gibi mevcut hariç tutmalara ek olarak `public` altındaki üretilmiş JS/MJS, Electron ve uzantı yardımcı betikleri ve `scripts/*.cjs` ESLint'in Next.js uygulama kaynakları taramasının dışında bırakıldı. Uygulamanın `app/**/*.ts(x)` dosyalarındaki ESLint kuralları gevşetilmedi.
- Yüklenen güncel `package.json` ve `package-lock.json` sürümleri korunmuştur (`next 16.4.5`, `jspdf 4.2.1`, `fflate 0.8.3`).

## Doğrulama ve sınırlar
- `app/dinleme-sinavi/page.tsx` için TypeScript transpile sözdizimi denetimi: 0 hata.
- Tam `tsc --noEmit`, `eslint`, `npm audit`, `next build` ve PDF/Excel işlevsel testleri: **BU ORTAMDA DOĞRULANAMADI**; npm bağımlılıkları ağ/önbellek kısıtları nedeniyle kurulamadı.
- Eski Windows PowerShell kaydındaki `npm audit`: güncellemeden sonra 10 bulgu (8 orta, 2 yüksek). Yeni tarama yapılmadı, 10 bulgunun giderildiği iddia edilmez.
- `node --test` için test altyapısı ve TS modül çözümleme kurulamadığından başarısız oldu; bu, uygulama testlerinin gerçek koşulda başarısız olduğu anlamına gelmez.
- Girdi arşivindeki `node_modules`, `.next` ve `.env.local` gibi geçici/özel dosyalar çıkış arşivine dahil edilmedi.
- RAR kaynağında `.git` bulunmadığından bu bir Git dalı/commit değildir. Kaynak klasörünü kopyalamadan önce mevcut çalışma sürümünüzü yedekleyin.

## Windows'ta doğrulama
Proje klasöründe PowerShell:

```powershell
npm ci
npx tsc --noEmit
npm run lint
npm audit
```

`npm run lint` uygulama kaynaklarındaki önceki hataları göstermeye devam edebilir. `npm audit fix --force` kullanmayın. Next.js + Inno Setup paket üretimi ve kullanıcı verisi koruması ayrıca Windows üzerinde doğrulanmalıdır.
