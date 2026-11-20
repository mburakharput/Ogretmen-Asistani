# Ed25519 açık anahtar sabitlemesi

Öğretmen Asistanı güncelleyicisinin `desktop/electron/update-trust.cjs` dosyasında yalnızca **açık** Ed25519 anahtarı bulunur. Bu açık anahtar uygulama sahibinin sağladığı imzalama anahtarından türetilmiş, sunulan açık anahtar PEM'i ile karşılaştırılmıştır.

- Özel imza anahtarı, parola, kişisel anahtar dosyası veya imzalama tohumu bu depoya eklenmez.
- Kullanıcı eski yayınları yeni güven zincirinin parçası olarak görmemeyi seçmiştir. Önceki yayınlarla imza uyumluluğu iddia edilmez.
- Yeni yayın manifestlerinin, bu açık anahtara karşılık gelen özel anahtarla imzalanması gerekir. Doğrulama başarısızsa güncelleyici hiçbir EXE indirmemelidir.
- Özel anahtar sohbet ortamında paylaşılmış olduğundan, gerçek kamuya açık dağıtımdan önce kontrollü anahtar rotasyonu yapılması güvenlik açısından önerilir.
- GitHub üzerinde PR testleri ve yerel sözleşme testleri, gerçek Windows/PackPilot üzerinden uçtan uca yayın denetiminin yerini tutmaz.
