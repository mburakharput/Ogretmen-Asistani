# Öğretmen Asistanı 1.0.1 Windows adayı

Bu dal **henüz yayımlanmamış** Windows paketleme altyapısını içerir. Uygulama Next.js standalone sunucu olarak paketlenir; herhangi bir özel Supabase service-role anahtarı, kullanıcı dosyası veya veritabanı pakete alınmamalıdır.

## GitHub Actions yapılandırması

Repository → Settings → Secrets and variables → Actions → **Variables** bölümünde projeye ait şu iki **kamuya açık istemci ayarını** tanımlayın:

- `NEXT_PUBLIC_SUPABASE_URL` — mevcut uygulamanın kullandığı gerçek Supabase HTTPS proje adresi.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — aynı projenin publishable/anon istemci anahtarı. **Service-role, secret veya özel anahtar kullanmayın.**

Bu değerler Next.js istemci JavaScript'ine derleme sırasında yerleştirilir; dolayısıyla zaten **kamuya açık** olmalı ve üretimde kullanılan proje ile eşleşmelidir. Eksikse CI bilinçli olarak başarısız olur; sahte değerlerle çalışan gibi görünen EXE dağıtılmaz.

## Kontroller

Windows CI'da TypeScript, Next.js üretim derlemesi, standalone klasörü, kurulum dosyasının varlığı ve SHA-256 kontrol edilir. Bundan sonra ayrıca eski 1.0.0 üzerinden yükseltme, gerçek kullanıcı verilerinin korunması, oturum açma ve Sınav Merkezi'nin EXE içindeki "Geçersiz istek" davranışı **izole ortamda** test edilmeden yayın yapılmamalıdır.

Windows başlatıcısı `127.0.0.1:38117` üzerinde yerel sunucu açar; ikinci kopya için port çatışması kontrolleri uygulanır. Klasör sistem genelinde gizli kimlik bilgisi veya kullanıcı verisi içermez.

Mevcut 1.0.0 installer'ın AppId / kurulum kapsamı ve yerel veri diziniyle uyumluluk doğrulanana kadar 1.0.1 yükseltmesi destekleniyor varsayılmamalıdır.
