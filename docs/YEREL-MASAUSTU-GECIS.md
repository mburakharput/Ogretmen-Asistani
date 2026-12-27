# Yerel Masaüstü Geçiş Özeti (Tamamlandı — Sıfır Supabase)

Öğretmen Asistanı'ndaki **Supabase veritabanı, auth duvarı ve bulut dosya bağımlılıkları tamamen kaldırıldı** ve yerine `%APPDATA%\OgretmenAsistani\` altında tek merkezde çalışan yerel SQLite + dosya arşivi mimarisi geçirildi.

## Yerel Veri Konumu

```text
%APPDATA%\OgretmenAsistani\
├── ogretmen-asistani.db   ← SQLite veritabanı (WAL modu, foreign keys açık)
└── dosyalar\              ← Tek kopya yerel belge/ses/görsel arşivi
```

## Tamamlanan Değişiklikler

1. **Yerel Veri Katmanı (`desktop/local-data/`)**
   - `schema.sql`: 8 tablo (`account_preferences`, `exam_account_store`, `students`, `class_books`, `student_books`, `document_teachers`, `meeting_templates`, `account_files`) + `exam_backups`.
   - `database.cjs`: Node.js 24 dahili `node:sqlite` tabanlı, revizyon kilitli ve **atomik transaction** destekli veri katmanı (5–8. sınıfların tamamını destekler).
   - `file-store.cjs`: Orijinal dosya silinse bile bağlı menülerin kullanmaya devam ettiği tek kopya yerel dosya deposu.
   - `backup.cjs`: SHA-256 doğrulamalı tam yedek alma ve geri yükleme.
   - `singleton.cjs`: API rotaları arasında ortak SQLite bağlantısı.
   - `client.ts`: Electron IPC için tipli TypeScript istemcisi (`window.teacherLocal`).

2. **API Rotaları & Auth Duvarı**
   - `proxy.ts`: Oturum yönlendirmesi kaldırıldı; uygulama çevrimdışı ve giriş ekranı olmadan doğrudan açılır.
   - `app/api/hesap-ayar`, `sinav-hesap-kayit`, `hesap-dosya`, `sinav-bulut-yedek`, `eokul-ogrenciler`, `exam-preparation.ts`, `reading-bank-generation.ts` doğrudan yerel SQLite/dosya katmanına bağlandı.
   - `app/api/eokul-ogrenciler`: Eski `grade === 5` kısıtı kaldırıldı, 5–8. sınıflar atomik transaction ile eşitleniyor.
   - `app/api/comfy-servis`, `dinleme-servis-durumu`, `dinleme-ses`, `dinleme-soru`, `kitap-formu`, `sinif-taslak`, `kitap-degerlendirme`: Supabase oturum kontrolleri kaldırıldı.
   - `app/api/yerel-veri/route.ts`: Arayüz bileşenlerinin doğrudan yerel SQLite üzerinde çalışmasını sağlayan yerel REST adaptörü.
   - `utils/supabase/server.ts` ve `utils/supabase/client.ts`: Dış ağ çağrısı yapmayan yerel SQLite adaptörleriyle değiştirildi.
   - `package.json`: `@supabase/ssr` ve `@supabase/supabase-js` bağımlılıkları kaldırıldı, `"test"` scripti eklendi.

3. **Electron Entegrasyonu**
   - `desktop/electron/local-ipc.cjs` ve `desktop/electron/local-preload.cjs` oluşturuldu.
   - `desktop/electron/main.cjs`: `registerLocalIpc` bağlandı, `NEXT_PUBLIC_SUPABASE_*` zorunluluğu kaldırıldı, açılış kontrolü `/` adresine alındı ve `local-preload.cjs` aktif edildi.
   - `desktop/electron-builder.yml`: `local-ipc.cjs`, `local-preload.cjs` ve `desktop/local-data` paketleme listesine eklendi.
