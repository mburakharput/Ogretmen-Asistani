# Öğretmen Asistanı — Windows

Özel kaynak koddan üretilen Windows x64 sürümü. Next.js uygulaması ve sunucusu kurulumun içindedir; Vercel veya ayrı Node.js kurulumu gerekmez. Yerel sunucu yalnız `127.0.0.1:32184` üzerinde dinler. Mevcut Supabase hesabına giriş, bulut kayıtları ve dış kaynak sorguları internet gerektirir; bu sürüm tam çevrimdışı veritabanı sürümü değildir.

## Derleme

1. Kökte `npm ci` ve `npm run build`.
2. `desktop` içinde `npm ci`.
3. `node desktop/make-icons.cjs` ve `node desktop/prepare-server.cjs`.
4. `desktop` içinde `npm run dist`.

Paket hazırlanırken `.env` dosyaları, özel API anahtarları, yerel ekran görüntüleri ve kullanıcı verileri taşınmaz. Yalnız istemcide zaten yayımlanabilen iki Supabase bağlantı ayarı sunucu çalışma ayarına aktarılır. Öğrenci kayıtları kuruluma gömülmez.

## Güncellemeler

Herkese açık dağıtım: `mburakharput/uygulama-guncellemeleri`.
Etiket: `OgretmenAsistani-v1.0.0`. Kurulum: `OgretmenAsistani-1.0.0-Setup-x64.exe`.

Program Files kurulumu yönetici onayı ister; uygulama normal kullanıcı olarak çalışır. Güncellemeler menüsündeki kontrol yalnız sürüm bilgisi gösterir. Güncelleştir işlemi Ed25519 imzasını, uygulama/sürüm/etiket/dosya adı/boyut/SHA-256 bağını doğrular. Kurulum uygulama kapanmadan başlatılmaz; kaydedilmemiş form varsa normal çıkış onayı korunur. Kullanıcı profili kaldırma sırasında silinmez.

Windows Authenticode yayıncı sertifikası yoktur; geliştirici imzası Windows yayıncı sertifikasının yerine geçmez. Windows ilk kurulumda bilinmeyen yayıncı uyarısı gösterebilir.

İmzalama özel anahtarı proje dışındadır ve asla paketlenmez. Yeni anahtar oluşturmak mevcut kurulumların güven zincirini değiştirir; mevcut anahtarın yedeği korunmalıdır. `create-signing-key.cjs` var olan anahtarı değiştirmez. `sign-release.cjs <güvenli-anahtar-yolu>` kurulumdan sonra imzalı sürüm kaydını üretir.

Dinleme sınavı: Dosya → Dinleme sınavı. Aynı A4 düzeninde 5 × 20 puan; metin öğretmen nüshasında, öğrencide yalnız sorular. Sözcük grupları en az dört sözcüklü anlam/sözcük ve bulmaca biçimlerini paylaşır. Kullanıcı incelemeden yazdırma açılmaz.
