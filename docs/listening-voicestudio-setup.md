# VoiceStudio Yerel Seslendirme Kurulumu

Öğretmen Asistanı, **Dinleme Sınavı** ekranında isteğe bağlı olarak bilgisayarınızda çalışan açık kaynaklı [VoiceStudio](https://github.com/debpalash/VoiceStudio) yerel ses motorunu kullanabilir.

## Gizlilik ve Lisans Notu

- Öğretmen Asistanı **MIT** lisanslıdır; VoiceStudio (**AGPL-3.0**) kaynak kodu projeye kopyalanmamıştır.
- İletişim yalnızca yerel döngü adresi (`127.0.0.1`, `localhost` veya `::1`) üzerinden HTTP API ile kurulur.
- Dış alan adlarına veya bulut sunucularına metin gönderilmez; yerel olmayan adresler `resolveVoiceStudioUrl()` tarafından engellenir.
- Kullandığınız ses modellerinin lisans koşulları model sağlayıcısına göre değişebilir (bazı modeller ticari olmayan lisanslı olabilir).

## Kurulum ve Kullanım

1. VoiceStudio uygulamasını bilgisayarınıza ayrı olarak kurun ve başlatın.
2. Varsayılan olarak OpenAI uyumlu yerel API **`http://127.0.0.1:3900`** adresinde çalışır.
3. Öğretmen Asistanı'nda **Dinleme Sınavı** sayfasını açın.
4. **Yerel VoiceStudio** panelinde bağlantı durumunu kontrol edin:
   - Yeşil durum görünürse model/ses ve hız seçip **MP3 üret ve indir** veya **WAV üret ve dinle** düğmelerini kullanabilirsiniz.
   - VoiceStudio çalışmıyorsa mevcut tarayıcı veya nöral seslendirme seçenekleri normal şekilde çalışmaya devam eder.

## İsteğe Bağlı Ortam Değişkenleri

Varsayılan ayarlar çoğu kurulum için yeterlidir. Farklı bir yerel port veya API anahtarı kullanıyorsanız şu değişkenleri tanımlayabilirsiniz:

| Değişken | Varsayılan | Açıklama |
| --- | --- | --- |
| `VOICESTUDIO_API_URL` | `http://127.0.0.1:3900` | Yalnızca `127.0.0.1`, `localhost` veya `::1` kabul edilir. |
| `VOICESTUDIO_API_KEY` | *(boş)* | İsteğe bağlı Bearer anahtarı (`OMNIVOICE_API_KEY` de desteklenir). |

Değişiklik yaptıktan sonra uygulamayı `baslat.bat` ile yeniden başlatın.
