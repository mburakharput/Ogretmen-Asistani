# Öğretmen Asistanı – ESLint düzeltmeleri (Aşama 3)

Girdi: 5 Kasım 2026 tarihli `eslint-sonuc(1).json` — 19 hata, 61 uyarı.

## Bu aşamanın değişiklikleri

- `ExamBuilder.tsx`: seçilen soru kimlikleri güncellendiğinde onay aynı olayda sıfırlanıyor; `useEffect` ile ardışık render tetiklemesi kaldırıldı. `setIds` çağrıları merkezi `updateIds` fonksiyonuna alındı.
- `ExamCenter.tsx`: dinleme aktarımının mevcut olup olmadığı React state yerine oturum depolaması için istemci snapshot'ı üzerinden okunuyor.
- `ExamCloudBackup.tsx`: ilk yedek sorgusu ağ isteğinin tamamlanmasıyla React state'ine aktarılıyor; iptal sonrası state güncellemesi engellendi.
- `scenario-exam-groups.test.ts`: test callback'inin tipi `ScenarioGroupEntry` ile uyumlu olacak şekilde genelleştirildi. Kullanıcının TypeScript'te sonradan yaptığı yerel düzeltmeyle ilgili ayrım böylece pakete işlendi.

## Doğrulama

- Dört değişen `.tsx` / `.ts` dosyası TypeScript `transpileModule` sözdizimi kontrolünden geçti.
- Kaynak ZIP bütünlüğü doğrulandı.
- Tam proje `npx tsc --noEmit`, `npm run lint` ve entegrasyon testleri bu ortamda **çalıştırılmadı**. Lint sayısındaki düşüş kesinleşmiş değildir.
- Bu paket **yayına hazır değildir**. Daha önceki raporda işaretlenen 19 React hatasının yalnızca üçü bu aşamada ele alınmıştır. Kalan 16 hata (değişikliklerden yeni bir sorun doğmadığı varsayımıyla) ve 61 uyarı tekrar kontrol edilmelidir.
- Npm güvenlik raporundaki 10 açık bu çalışmanın kapsamında değildir.

## Windows doğrulaması

```powershell
npm ci
npx --no-install tsc --noEmit
npm run lint
```

Mevcut çalışan klasörün yedeğini koruyun; yeni paketi ayrı klasöre açın.
