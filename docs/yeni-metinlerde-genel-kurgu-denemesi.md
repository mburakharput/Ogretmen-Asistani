# Metne özel kayıt kullanmadan davranış–etki denemesi

## Asistanın sonuç incelemesi

- Nasreddin Hoca ve Kürkü: Model yemeklerin sunulmasıyla kürkün yemeğe uzatılmasını yanlış sırayla bağladı. Kaynakta aynen olmayan alıntı nedeniyle kod soru üretmedi. Uygun bir bağlantıyı doğru çıkaramadı.
- Nasreddin Hoca ve Düdükler: Bir aday koddan geçti; fakat parayı cebe koyma davranışıyla düdük verme eylemi eşleştirildi, diğer kişinin değişen durumu doğru açıklanmadı. Çoğul çocuklar ile tek çocuğun düdük alması da karıştırıldı. Aday kabul edilmemeli.
- Doğuran Kazan: İki aday koddan geçti. Kazanı ödünç alma, küçük tencereyi geri verme davranışının yerine seçildi. İkinci adayda sıradan soru–cevap bölümü hedeflenen etki olarak sunuldu; cevap içeriği bile alınmadı. Hazır güvenilir soru sayılamazlar.
- Yaprakların Saklı Renkleri: Kahraman davranışı olmadığı için soru üretilmemesi uygun.

Üç öyküde incelenip doğrudan kabul edilebilecek hazır soru elde edilmedi; uygun olmayan bir metin doğru biçimde ayrıldı. Bu küçük deney genel başarı oranı değildir. Soru kalıpları yeni metinlere uygulanıyor, ancak metinden doğru davranış–etkiyi seçme aşaması henüz güvenilir değil. Deneme modülü ana üretime bağlanmadı. Ham yanıtlar korunmuştur, havuza soru eklenmedi ve GitHub'a gönderilmedi.

Üç öykü ve bir bilgilendirici metin Qwen3:4b ile denendi. Karınca–Güvercin kayıtları veya değerlendirme cevapları modele gönderilmedi. Soru kalıpları aynı kodla oluşturuldu; kişi, davranış, etki ve adların eklerini model çıkardı. Davranış ve etki alıntılarının kaynak cümlede aynen bulunması şartı eklendi.

**Alıntının kaynakta olması nedensel bağlantının doğru olduğunu kanıtlamaz.** Koddan geçmiş adaylar da öğretmen onayı değildir. Bu deneme modülü ana uygulama yoluna bağlanmadı; metne özel doğru kayıtları kullanan mevcut akış korunuyor.

## Nasreddin Hoca ve Kürkü

Nasreddin Hoca’yı bir gün şölene çağırmışlar. Hoca günlük giysileriyle gidince kimse onunla ilgilenmemiş. Ne yer gösteren olmuş ne de sofraya buyur eden.

Hoca buna içerlemiş. Eve dönüp bayramlıklarını giymiş, kürkünü de üzerine almış. Şölen evine yeniden gittiğinde onu kapıda karşılamışlar. Baş köşeye oturtup önüne en güzel yemekleri koymuşlar.

Hoca, tabağına yemek geldikçe kürkünün eteğini yemeğe uzatmış:
— Ye kürküm ye!
Sofradakiler şaşırıp sormuşlar:
— Hoca, ne yapıyorsun?
Hoca kürkünü göstererek cevap vermiş:
— Bu ilgi bana değil, kürküme. Yemek de onun hakkı olsun!

**Ham model çıktısı:**
```json
{
  "reason": "Metinde Nasreddin Hoca ile diğer kahramanlar arasında açık nedensel bağlantı var. Nasreddin Hoca kürkünü yemekle karşı karşıya getirerek diğerlerinin ilgisini çekmek ve kürkünü kendisiyle ilişkilendirmek amacıyla bu davranışa yönelmiştir. Diğer kahramanlar, Hoca'nın kürkünü yemekle ilgili davranışını karşılamak için ona yemeklerini koymuşlardır. Bu durumda, Nasreddin Hoca'nın kürkünü yemek davranışının diğer kahramanların yemekleriyle ilgili davranışlarına etkisi vardır.",
  "records": [
    {
      "actor": "Nasreddin Hoca",
      "affected": "Sofradakiler",
      "actorPossessive": "Nasreddin Hoca'nın",
      "affectedAccusative": "Sofradakileri",
      "actionQuote": "Hoca, tabağına yemek geldikçe kürkünün eteğini yemeğe uzatmış: — Ye kürküm ye!",
      "effectQuote": "Sofradakiler şaşırıp sormuşlar: — Hoca, ne yapıyorsun?",
      "reason": "Nasreddin Hoca kürkünü yemekle karşı karşıya getirerek diğerlerinin ilgisini çekmek ve kürkünü kendisiyle ilişkilendirmek amacıyla bu davranışa yönelmiştir."
    }
  ]
}
```

**Model açıklaması / kod kontrol gerekçeleri:**
- Metinde Nasreddin Hoca ile diğer kahramanlar arasında açık nedensel bağlantı var. Nasreddin Hoca kürkünü yemekle karşı karşıya getirerek diğerlerinin ilgisini çekmek ve kürkünü kendisiyle ilişkilendirmek amacıyla bu davranışa yönelmiştir. Diğer kahramanlar, Hoca'nın kürkünü yemekle ilgili davranışını karşılamak için ona yemeklerini koymuşlardır. Bu durumda, Nasreddin Hoca'nın kürkünü yemek davranışının diğer kahramanların yemekleriyle ilgili davranışlarına etkisi vardır.
- Davranış veya sonuç alıntısı kaynakta aynen yok.

## Nasreddin Hoca ve Düdükler

Nasreddin Hoca bir gün Akşehir pazarına gitmek üzere yola çıkmış. Mahallenin çocukları çevresini sarmış:
— Hoca, bize de düdük alır mısın?
Hoca onların isteğini kabul etmiş. Çocuklardan yalnız biri elindeki parayı uzatmış. Hoca parayı cebine koyup yoluna devam etmiş.

Akşamüstü çocuklar Hoca’nın yolunu gözlemeye başlamış. Eşeğini uzaktan görünce yanına koşup hep bir ağızdan sormuşlar:
— Bizim düdüklerimiz nerede?

Hoca cebinden bir düdük çıkarıp parasını aldığı çocuğa vermiş. Ötekiler de düdük bekleyince onlara dönmüş:
— Parayı veren düdüğü çalar!

**Ham model çıktısı:**
```json
{
  "reason": "Metinde Nasreddin Hoca ve çocukların arasında düdük almak ve parasını almak arasındaki bağlantı var. Çocuklardan biri parayı uzatmış, Hoca ona düdük vermiş. Diğer çocuklar düdük bekliyor ve Hoca parayı alırken düdük çalar. Bu durumda Hoca'nın düdük verme davranışının çocukların düdük beklemesine etkisi var. Ancak metindeki bağlantılar arasında yalnızca bu bir bağlantı var. Diğer bağlantılar mevcut değil.",
  "records": [
    {
      "actor": "Nasreddin Hoca",
      "affected": "çocuklar",
      "actorPossessive": "Nasreddin Hocanın",
      "affectedAccusative": "çocukları",
      "actionQuote": "Hoca parayı cebine koyup yoluna devam etmiş.",
      "effectQuote": "Hoca cebinden bir düdük çıkarıp parasını aldığı çocuğa vermiş.",
      "reason": "Hoca parayı alıp düdük vermesi çocukların düdük beklemesine etki eder."
    }
  ]
}
```

**Kodun oluşturduğu soru:** Metne göre Nasreddin Hoca ne yapmış ve bu davranışı çocukları nasıl etkilemiştir?

**Cevap:** Davranış: Hoca parayı cebine koyup yoluna devam etmiş.. Etki: Hoca cebinden bir düdük çıkarıp parasını aldığı çocuğa vermiş..

**Puanlama:** Hoca parayı cebine koyup yoluna devam etmiş.: 5 puan
Hoca cebinden bir düdük çıkarıp parasını aldığı çocuğa vermiş.: 5 puan

**Model açıklaması / kod kontrol gerekçeleri:**
- Metinde Nasreddin Hoca ve çocukların arasında düdük almak ve parasını almak arasındaki bağlantı var. Çocuklardan biri parayı uzatmış, Hoca ona düdük vermiş. Diğer çocuklar düdük bekliyor ve Hoca parayı alırken düdük çalar. Bu durumda Hoca'nın düdük verme davranışının çocukların düdük beklemesine etkisi var. Ancak metindeki bağlantılar arasında yalnızca bu bir bağlantı var. Diğer bağlantılar mevcut değil.

## Doğuran Kazan

Nasreddin Hoca bir gün komşusundan bir kazan ödünç almış. Geri götürürken içine küçük bir tencere koymuş. Komşusu tencereyi görünce sormuş:
— Hoca, bu da nereden çıktı?
— Senin kazan doğurdu, demiş Hoca.
Komşusu bir şey demeden kazanı da tencereyi de almış.

Bir süre sonra Hoca kazanı yine ödünç istemiş. Komşusu da vermiş. Bir gün geçmiş, beş gün geçmiş; kazan bir türlü geri gelmemiş. Sonunda komşu Hoca’nın kapısını çalmış:
— Hoca, bizim kazan nerede kaldı?
— Başın sağ olsun komşu, kazan öldü.

Komşusu öfkelenip itiraz etmiş:
— Hiç kazan ölür mü?
Hoca da cevap vermiş:
— Kazanın doğurduğuna inandın da öldüğüne niye inanmıyorsun?

**Ham model çıktısı:**
```json
{
  "reason": "Metinde Nasreddin Hoca ve komşusu arasındaki kazan ödünç ilişkisi ve kazanın ölümüne dair konuşmalar, bu durumun etkileşimini gösterir. Kazanın ölümüne dair konuşmalar, komşunun öfkelenmesini ve Hoca'nın cevaplarını etkilemiştir. Ancak metindeki neden ve sonuç ilişkisi, kazanın ölümüne dair doğrudan etkiyi gösterir. Bu durumda, kazanın ölümüne dair konuşmalar, komşunun öfkelenmesini ve Hoca'nın cevaplarını etkilemiştir.",
  "records": [
    {
      "actor": "Nasreddin Hoca",
      "affected": "Komşu",
      "actorPossessive": "Nasreddin Hoca'nın",
      "affectedAccusative": "Komşuyu",
      "actionQuote": "Nasreddin Hoca bir gün komşusundan bir kazan ödünç almış.",
      "effectQuote": "Komşusu bir şey demeden kazanı da tencereyi de almış.",
      "reason": "Kazan ödünç alındıktan sonra komşu kazanı alarak tencereyi de alır."
    },
    {
      "actor": "Nasreddin Hoca",
      "affected": "Komşu",
      "actorPossessive": "Nasreddin Hoca'nın",
      "affectedAccusative": "Komşuyu",
      "actionQuote": "Bir süre sonra Hoca kazanı yine ödünç istemiş.",
      "effectQuote": "Komşusu da vermiş.",
      "reason": "Hoca kazanı ödünç isteyerek komşuya kazanı geri verir."
    },
    {
      "actor": "Nasreddin Hoca",
      "affected": "Komşu",
      "actorPossessive": "Nasreddin Hoca'nın",
      "affectedAccusative": "Komşuyu",
      "actionQuote": "Sonunda komşu Hoca’nın kapısını çalmış:",
      "effectQuote": "— Hoca, bizim kazan nerede kaldı?",
      "reason": "Komşu kazanın kaybolmasından dolayı Hoca'ya soru sormuştur."
    },
    {
      "actor": "Nasreddin Hoca",
      "affected": "Komşu",
      "actorPossessive": "Nasreddin Hoca'nın",
      "affectedAccusative": "Komşuyu",
      "actionQuote": "— Başın sağ olsun komşu, kazan öldü.",
      "effectQuote": "Komşusu öfkelenip itiraz etmiş:",
      "reason": "Hoca kazanın ölü olduğunu söyleyerek komşunun öfkelenmesini tetiklemiştir."
    },
    {
      "actor": "Komşu",
      "affected": "Nasreddin Hoca",
      "actorPossessive": "Komşunun",
      "affectedAccusative": "Nasreddin Hocayı",
      "actionQuote": "— Hiç kazan ölür mü?",
      "effectQuote": "Hoca da cevap vermiş:",
      "reason": "Komşu kazanın ölmesini sorgulamış ve Hoca'nın cevaplarını istemiştir."
    }
  ]
}
```

**Kodun oluşturduğu soru:** Metne göre Nasreddin Hoca ne yapmış ve bu davranışı Komşuyu nasıl etkilemiştir?

**Cevap:** Davranış: Nasreddin Hoca bir gün komşusundan bir kazan ödünç almış.. Etki: Komşusu bir şey demeden kazanı da tencereyi de almış..

**Puanlama:** Nasreddin Hoca bir gün komşusundan bir kazan ödünç almış.: 5 puan
Komşusu bir şey demeden kazanı da tencereyi de almış.: 5 puan

**Kodun oluşturduğu soru:** Metne göre Komşu ne yapmış ve bu davranışı Nasreddin Hocayı nasıl etkilemiştir?

**Cevap:** Davranış: — Hiç kazan ölür mü?. Etki: Hoca da cevap vermiş:.

**Puanlama:** — Hiç kazan ölür mü?: 5 puan
Hoca da cevap vermiş:: 5 puan

**Model açıklaması / kod kontrol gerekçeleri:**
- Metinde Nasreddin Hoca ve komşusu arasındaki kazan ödünç ilişkisi ve kazanın ölümüne dair konuşmalar, bu durumun etkileşimini gösterir. Kazanın ölümüne dair konuşmalar, komşunun öfkelenmesini ve Hoca'nın cevaplarını etkilemiştir. Ancak metindeki neden ve sonuç ilişkisi, kazanın ölümüne dair doğrudan etkiyi gösterir. Bu durumda, kazanın ölümüne dair konuşmalar, komşunun öfkelenmesini ve Hoca'nın cevaplarını etkilemiştir.

## Yaprakların Saklı Renkleri

Sonbaharda bir ağacın altında durduğumuzda yerde sarı, turuncu ve kırmızı yapraklar görebiliriz. Birkaç hafta önce yeşil olan bu yaprakların değişmesinde, içlerinde bulunan renk verici maddeler rol oynar. Yaprağın yeşil görünmesini sağlayan maddeye klorofil denir. Klorofil, bitkinin güneş ışığından yararlanarak besin üretmesinde de görev alır.

Yapraklarda yeşilin yanında başka renkleri oluşturan maddeler de bulunabilir. Ancak ilkbahar ve yaz aylarında klorofilin etkisi daha belirgin olduğundan sarı ve turuncu tonları kolayca seçemeyiz. Sonbaharda ışık koşulları değişip klorofil azaldığında bu tonlar daha görünür olur. Kırmızı renklerin ortaya çıkmasında ise farklı renk maddeleri etkilidir.

Bu nedenle sonbahardaki renk değişimi, yaprakların dışarıdan boyanmasıyla açıklanamaz. Değişen şey, yaprak içindeki maddelerin etkisidir. Mevsim ilerledikçe renklerini değiştiren birçok yaprak dalından ayrılır. Böylece aynı ağaç, yılın farklı dönemlerinde birbirinden oldukça farklı görünebilir.

**Ham model çıktısı:**
```json
{
  "reason": "Metinde sonbaharda yaprakların renk değişimi konusu ele alınmaktadır. Klorofilin etkisi sonbaharda azalırken, diğer renk maddelerinin etkisi artmaktadır. Bu nedenle, yaprakların renklerinin değişmesi klorofilin azalmasıyla ve diğer ren. maddelerin artmasıyla ilişkilendirilmiştir. Ancak metinde açıkça belirtilen neden ve sonuç arasında doğrudan etki ilişkisi bulunmamaktadır. Bu nedenle, uygun bağlantı bulunmamıştır.",
  "records": []
}
```

**Model açıklaması / kod kontrol gerekçeleri:**
- Metinde sonbaharda yaprakların renk değişimi konusu ele alınmaktadır. Klorofilin etkisi sonbaharda azalırken, diğer renk maddelerinin etkisi artmaktadır. Bu nedenle, yaprakların renklerinin değişmesi klorofilin azalmasıyla ve diğer ren. maddelerin artmasıyla ilişkilendirilmiştir. Ancak metinde açıkça belirtilen neden ve sonuç arasında doğrudan etki ilişkisi bulunmamaktadır. Bu nedenle, uygun bağlantı bulunmamıştır.

## Kod doğrulaması

`check-grounded-character-effect.cjs` ve TypeScript başarılı. Testler kaynakta olmayan alıntıyı ve kişinin kendi üzerindeki etkisini reddeder; anlam doğruluğu için bu kontroller tek başına yeterli değildir.
