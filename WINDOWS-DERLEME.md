# Öğretmen Asistanı — Windows uygulama derlemesi (1.0.19 kaynak tabanı)

`build-windows.ps1`, proje kökünden bağımsız çalışır. Windows PowerShell 5.1 veya üzeri, Node.js/npm, internet bağlantısı (ilk paketleme için), Electron Builder ve gerekli public Next.js yapılandırması gerekir. Uygulamanın kurulu sürümüne, veritabanlarına veya kurulum kayıtlarına dokunmaz.

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL = 'https://PROJE.supabase.co'
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...'
.\build-windows.ps1 -Version 1.0.19
```

Yalnızca **yayınlanabilir/public** anahtar kullanın; secret/service-role anahtarları girilmez. Sürüm `MAJOR.MINOR.PATCH` biçiminde olmalıdır; her bileşen Windows sürüm alanıyla uyumlu şekilde 0–65535 aralığında olmalıdır. Sürüm Next.js arayüzüne `NEXT_PUBLIC_APP_VERSION` ile derleme zamanında aktarılır. Electron uygulamasının `desktop/electron/package.json` sürümü derleme sırasında geçici olarak güncellenir, sonra eski kaynak hâline geri alınır; Windows EXE `ProductVersion` doğrulanır.

Betik: `npm ci` → `tsc --noEmit` → ESLint → desktop sözleşme testleri → Next.js standalone derlemesi → standalone production dependencies → Electron Builder **`--dir`**. Bütün adımlar başarılıysa eski `dist` temizlenir ve yeni `dist/OgretmenAsistani.exe`, DLL'ler, `resources/node.exe`, `resources/server`, ikon ve Electron çalışma dosyaları yerleştirilir. Birden fazla EXE varsa proje köküne `windows-build.json` içine `executable` yazılır. Çıktı kurulum değildir, imzalanmış/yayımlanmış sürüm değildir.

**Inno Setup ve NSIS çağrılmaz.** Mevcut `desktop/setup.iss`, yükseltme engeli ve koruma mantığı korunmuştur; paketleme aracı uygulama derlemesinden sonra ayrı aşamada kurucu üretir. Tarihsel Electron NSIS adayı iş akışı da korunmuştur, bu betiğin bir parçası değildir.

VoxCPM2 pilotu ayrı yerel kurulum gerektirir; ses modeli dağıtıma dahil edilmez. Gerçek Windows/EXE testi ve gerçek GPU ses denemesi Windows ortamında yapılmalıdır.
