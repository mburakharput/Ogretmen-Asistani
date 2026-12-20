# Öğretmen Asistanı — geliştirme kaynak paketi (1.0.19)

Bu ZIP **geliştirme kaynağıdır**, imzalı veya yayınlanmış bir Windows kurulumu değildir. Temel: `mburakharput/Ogretmen-Asistani` açık GitHub deposu; yerel geliştirmeler `master` dalına aktarılmamıştır. Kullanıcıların kurulu uygulama ve verileri bu pakette değiştirilmez.

## Uygulama

Next.js + React/TypeScript arayüzü ve Electron masaüstü kabuğu. Dinleme sınavı, sınıf bazında sınav çıktıları, yerel Ollama/Qwen3 soru önerisi ve isteğe bağlı **VoxCPM2 yerel seslendirme pilotu** içerir. Mevcut seslendirme de korunur. VoxCPM2 model/motoru ayrı kurulur; Windows gerçek ses testi henüz tamamlanmamıştır.

## Geliştirme ve doğrulama

```powershell
npm ci
npx tsc --noEmit
npm run lint
npm run build
node --test desktop/tests/*.test.cjs
```

Node.js 24 ve Next.js derleme için gereken **kamuya açık** `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ayarları gerekebilir; gizli anahtarları kaynak deposuna koymayın.

## Windows uygulama klasörü

```powershell
.\build-windows.ps1 -Version 1.0.19
```

Betik `dist/` klasörüne kurucusuz Electron uygulama dosyalarını hazırlar. **Inno Setup / Setup EXE çalıştırmaz veya üretmez**. Ayrıntı: [WINDOWS-DERLEME.md](WINDOWS-DERLEME.md). Paketleme ve yayın, ayrı onayla yürütülür. Eski kurulumlara yükseltme, veri saklama ve geri alma davranışları gerçek Windows ortamında ayrıca doğrulanmalıdır.

## Güncelleme güvenliği

Güncelleyici yalnızca Ed25519 ile doğrulanmış yayın manifestindeki `name` alanından tek ve güvenli Setup EXE adını kabul eder; sürüm, kimlik, GitHub etiketi, boyut ve SHA-256 kontrolü yapar. **Kaynakta mevcut güvenilir Ed25519 açık anahtarı bulunamadı**: `desktop/electron/update-trust.cjs` içindeki güven kökü doğru anahtarla tamamlanmadan güncelleme güvenli biçimde engellenir. İmza özel anahtarı kaynaklara eklenmemelidir.

## Belgeler

- [Aktif rehberler ve geçmiş kayıt dizini](docs/README.md)
- [Masaüstü / kurulum ve güvenlik](desktop/README.md)
- [Dinleme sınavı](app/dinleme-sinavi/README.md)
- [VoxCPM2 ve Ed25519 geliştirme geçmişi](docs/SURUM-GELISTIRME-ARSIVI.md)

**Not:** Bu ZIP için tam Windows/Next.js derlemesi, kurulum, gerçek Ollama/VoxCPM2 üretimi ve imzalı yayın uçtan uca doğrulaması yapılmış sayılmaz.
