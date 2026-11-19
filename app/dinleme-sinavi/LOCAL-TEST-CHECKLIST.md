# Dinleme Sınavı – yerel doğrulama

Bu belge kaynak kod değişiklikleri için kontrol listesidir. Gerçek öğrenci verisi kullanmayın.

## Windows masaüstü oturumu

1. Yeni kurulmuş EXE ile öğretmen hesabına yalnızca bir kez giriş yapın.
2. Ana ekrandan **Sınav Merkezi** bölümünü açın; ikinci giriş ekranı görünmemeli.
3. Sınav Merkezi’nden **Dinleme sınavı hazırla** bölümüne geçin.
4. Sınav Merkezi’ne dönün, ardından arşivlenmiş dinleme metnini yeniden açın.
5. Hiçbir aşamada oturum yenilenmesi için tekrar parola istenmemeli.
6. Yeniden giriş görülürse uygulama sürümünü, hangi menüden geçildiğini ve yönlendirme adresini kaydedin; parola, token ve oturum çerezini kaydetmeyin.

## Dinleme sınavı

- Üç kısa cevaplı soru ve **tek** 4–5 sözcüklü anlam sorusu hazırlanır.
- Anlamları vererek sözcük yazdırma ile kesişen bulmaca biçimi ayrı ayrı denenir.
- Sınav arşivine kaydetme ve tekrar düzenleme sırasında anlamlar, sözcükler, hız ve ses tercihi korunur.
- Yazdırma önizlemesinde tek yüz A4 seçeneği kontrol edilir; taşma varsa çıktı hazır olarak işaretlenmez.

## Otomatik test

Bağımlılıklar kurulduğunda proje kökünden:

```powershell
npx tsc --noEmit
npx --yes tsx --test app/dinleme-sinavi/listening-questions.test.ts app/dinleme-sinavi/listening-draft.test.ts app/dinleme-sinavi/listening-transfer.test.ts app/dinleme-sinavi/listening-archive.test.ts app/dinleme-sinavi/listening-reopen.test.ts
```

Tarayıcıda başarılı oturum testi, EXE içindeki oturumun da doğrulandığı anlamına gelmez.
