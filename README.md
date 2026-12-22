<p align="center">
  <img src="public/ogretmen-asistani-icon.png" alt="Öğretmen Asistanı Logo" width="96" height="96" />
</p>

<h1 align="center">Öğretmen Asistanı</h1>

<p align="center">
  <strong>Sınav hazırlama, dinleme sınavı oluşturma, sınıf bazında çıktılar ve öğretmen iş akışları için modern Windows masaüstü uygulaması.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-indigo" alt="MIT License" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Dil-Türkçe-E30A17?style=for-the-badge" alt="Türkçe" /></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/Language-English-2563EB?style=for-the-badge" alt="English" /></a>
</p>

---

## Öne Çıkan Özellikler

- **Sınav & Materyal Hazırlama:** Sınıf bazında sınav kâğıtları, PDF/Word (`.docx`) ve Excel (`.xlsx`) içe/dışa aktarma, QR kodlu çıktılar.
- **Dinleme Sınavı & Yerel Seslendirme:** Dinleme sınavı oluşturma ve isteğe bağlı **VoxCPM2** yerel seslendirme desteği.
- **Yerel Yapay Zekâ Soru Önerisi:** Yerel **Ollama / Qwen3** entegrasyonu ile internet bağımlılığı olmadan soru önerisi üretme.
- **e-Okul Eklenti Köprüsü:** Ayrı depoda geliştirilen [e-Okul Yardımcısı Eklentisi](https://github.com/mburakharput/e-Okul-Yardimcisi-Eklentisi) ile güvenli öğrenci listesi ve sınıf eşitleme.
- **İmzalı Güncelleme Güvenliği:** Ed25519 imza doğrulaması ve SHA-256 bütünlük kontrolü ile güvenli uygulama içi güncelleme mimarisi.

---

## Kurulum & Geliştirme

> **Gereksinimler:** Node.js 24+, Windows 10/11 (Electron masaüstü derlemesi için)

```powershell
git clone https://github.com/mburakharput/Ogretmen-Asistani.git
cd Ogretmen-Asistani
npm ci
```

### Geliştirme & Doğrulama Komutları
```powershell
npx tsc --noEmit
npm run lint
npm run build
node --test desktop/tests/*.test.cjs
```

### Windows Uygulama Derlemesi
```powershell
.\build-windows.ps1 -Version 1.0.19
```
*(Ayrıntılı derleme ve paketleme yönergeleri için [WINDOWS-DERLEME.md](WINDOWS-DERLEME.md) dosyasına bakın.)*

---

## Proje Yapısı

```text
Ogretmen-Asistani/
├── app/                # Next.js App Router sayfaları ve API rotaları
├── desktop/            # Electron masaüstü kabuğu, güncelleme doğrulaması ve testler
├── lib/                # İş mantığı ve yardımcı servisler
├── utils/              # Belge işleme, dışa aktarma ve ortak araçlar
├── supabase/           # Veritabanı şemaları ve migrasyonlar
├── docs/               # Teknik dokümantasyon
├── baslat.bat          # Hızlı başlatıcı
└── build-windows.ps1   # Windows derleme betiği
```

---

## İndirme & Dağıtım

Yayınlanmış son kullanıcı Windows kurulum paketleri merkezî [Software Releases](https://github.com/mburakharput/Software-Releases) deposunda sunulmaktadır.

---

## Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.
