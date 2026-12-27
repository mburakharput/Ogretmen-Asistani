<p align="center">
  <img src="public/ogretmen-asistani-icon.png" alt="Öğretmen Asistanı Logo" width="96" height="96" />
</p>

<h1 align="center">Öğretmen Asistanı</h1>

<p align="center">
  <strong>Sınav hazırlama, dinleme sınavı, Maarif Modeli taslakları, resmî evrak ve sınıf yönetimi için %100 yerel Windows masaüstü uygulaması.</strong>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme-assets/tr.svg" width="24" height="16" alt="" />&nbsp; Türkçe</a> · <a href="README.en.md"><img src="docs/readme-assets/gb.svg" width="24" height="16" alt="" />&nbsp; English</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-Local-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-indigo" alt="MIT License" />
</p>

---

## Öne Çıkan Özellikler

- **%100 Yerel Veri (Supabase ve Bulut Yok):** Tüm sınıflar, öğrenciler, sınavlar, tercihler ve eklenen dosyalar `%APPDATA%\OgretmenAsistani\` altında yerel SQLite (`ogretmen-asistani.db`) ve dosya arşivinde (`dosyalar\`) saklanır. Hesap, bulut sunucusu veya giriş ekranı gerekmez.
- **Dış Eklenti Veri Aktarımı Kapalı:** Tarayıcı eklentisi üzerinden uygulamadan dışarıya veya dışarıdan içeriye veri aktarımı güvenlik gereği tamamen kaldırılmış ve devre dışı bırakılmıştır. e-Okul işlemleri yalnızca yerel dosya indirme/içe aktarma ile elle yürütülür.
- **Evrensel Dosya Desteği (25 MB'a kadar):** Öğrenci listeleri, yıllık/günlük planlar, sınavlar, MEB senaryoları, kitap/veli çizelgeleri ve Zümre/ŞÖK/Maarif arşivleri `PDF`, `DOCX`, `XLSX`, `XLS`, `ODS`, `CSV`, `TSV`, `TXT`, `MD` ve `RTF` formatlarını (uygun ekranlarda `JPG`, `PNG`, `WEBP` dahil) destekler.
- **Sınav & Materyal Hazırlama:** Sıralı sınav hazırlama akışı (işlenen çıktılar → MEB senaryoları → kapsam kontrolü → sınav sihirbazı), QR kodlu kâğıtlar, Word/PDF/Excel çıktıları.
- **Maarif Modeli Taslak Stüdyosu:** 5–8. sınıf Türkçe tema ve öğrenme çıktılarına göre düzenlenebilir taslaklar, okul/öğretmen/öğrenci bilgilerini otomatik çekme ve yıllık plan entegrasyonu.
- **Hazır Dilekçe, Tutanak ve Tören Evrakları:** İki kademeli Türkçe kurallarına uygun hazır konu seçimi, standart resmî önizleme ve Ayarlar'dan otomatik doldurulan okul/imza bilgileri.
- **Dinleme Sınavı & Yerel Yapay Zekâ:** İsteğe bağlı **VoxCPM2** yerel seslendirme ve **Ollama / Qwen3** ile internet bağımlılığı olmadan yerel soru önerisi üretme.
- **Bütünlük ve Yedekleme Güvenliği:** SHA-256 doğrulamalı yerel yedekleme/geri yükleme ve Ed25519 imzalı güncelleme doğrulaması.

---

## Kurulum & Geliştirme

> **Gereksinimler:** Node.js 24+, Windows 10/11

```powershell
git clone https://github.com/mburakharput/Ogretmen-Asistani.git
cd Ogretmen-Asistani
npm install
```

### Hızlı Başlatma (Windows)
```powershell
.\baslat.bat
```
*(İlk çalıştırmada gerekirse üretim sürümü derlenir; sonrasında `npm run start` ile hızla açılır ve tarayıcıda `http://localhost:3000` adresine yönlendirir.)*

### Geliştirme & Doğrulama Komutları
```powershell
npx tsc --noEmit
npm run lint
npm test
npm run build
```

### Windows Uygulama Derlemesi
```powershell
.\build-windows.ps1 -Version 1.0.19
```

---

## Proje Yapısı

```text
Ogretmen-Asistani/
├── app/                # Next.js App Router sayfaları, modüller ve yerel API rotaları
├── desktop/            # Electron kabuğu, yerel SQLite/dosya katmanı, yedekleme ve testler
├── lib/                # İş mantığı, şablon varlıkları ve yardımcı servisler
├── utils/              # Yerel veritabanı adaptörleri (utils/local-db) ve ortak araçlar
├── public/             # Statik görseller, PDF worker ve Maarif tema taslak paketleri
├── docs/               # Teknik dokümantasyon (YEREL-MASAUSTU-GECIS.md dahil)
├── baslat.bat          # Hızlı (production) yerel başlatıcı
└── build-windows.ps1   # Windows derleme betiği
```

---

## İndirme & Dağıtım

Yayınlanmış son kullanıcı Windows kurulum paketleri merkezî [Software Releases](https://github.com/mburakharput/Software-Releases) deposunda sunulmaktadır.

---

## Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.
