# React ESLint düzeltmeleri — aşama 2

Kaynak: `eslint-sonuc.json` (49 hata / 62 uyarı; ilk düzeltmelerden önceki rapor).

## Düzenlenen dosyalar
- `app/dinleme-sinavi/kagit/ListeningPaperStudio.tsx`: sessionStorage verisi `useSyncExternalStore` ile okunuyor; doğrudan effect içinde setState kaldırıldı.
- `app/dinleme-sinavi/kagit/onizleme/ListeningFinalPreview.tsx`: oturum verisinden önizleme `useMemo` ile türetiliyor; effect içinde art arda setState kaldırıldı.
- `app/siniflarim/[classId]/kitaplar/eokul/page.tsx`: URL sorgusu üzerinden sekme `useSyncExternalStore` ile türetiliyor; effect ile setState kaldırıldı.

## Doğrulama / sınırlamalar
- Üç TSX dosyasının TypeScript sözdizimi kontrolü: geçti (sıfır parse hatası).
- Tam `npm ci`, `tsc`, `eslint` ve uygulama testleri burada çalıştırılamadı.
- Raporlanan 22 `react-hooks/set-state-in-effect` hatasından **3 kaynak konumu** doğrudan yeniden yapılandırıldı; kalanları ve yeniden taramayla ortaya çıkabilecek diğer hataları doğrulamak gerekiyor.
- Güvenlik açıkları / npm audit bulguları bu aşamada değiştirilmedi.
- `node_modules`, `.next`, `.env*` ve yerel build önbelleği pakete alınmadı.
