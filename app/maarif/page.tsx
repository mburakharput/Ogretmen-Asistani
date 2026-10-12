import BelgeMenusu from "../components/BelgeMenusu";

export default function MaarifPage() {
  return (
    <BelgeMenusu
      title="Maarif Modeli"
      icon="maarif"
      description="Sınıf, yıl ve ay seçerek aylık Maarif raporunu yıllık plan ve kayıtlarından otomatik hazırla."
      items={[
        {group:"Öğretim programı", title:"2026 öğrenme çıktıları ve alt bileşenler", description:"5. sınıf Türkçe programındaki bütün alanları incele; çıktı ve süreç bileşenlerinde ara.", href:"/maarif/ogrenme-ciktilari", icon:"maarif"},
        {group:"Aylık rapor", title:"Aylık Maarif raporu hazırla", description:"Sınıf ve ayı seç; plan, çıktı ve kayıtlardan taslak oluşsun, düzenle, kaydet, indir.", href:"/maarif/rapor-hazirla", icon:"maarif"},
        {group:"Aylık rapor", title:"Kayıtlı Maarif raporları", description:"Hesabına kaydedilmiş raporları aç ve düzenle.", href:"/maarif/kayitli-raporlar", icon:"bookmark"},
        {group:"Yıl sonu ve etkinlik", title:"Maarif yıl sonu değerlendirme raporu", description:"Öğretim çalışmalarını, öğrenme kanıtlarını ve gelecek yıl önerilerini kaydet.", href:"/evraklar/araclar/yil-sonu", icon:"chart"},
        {group:"Yıl sonu ve etkinlik", title:"Sosyal etkinlik ve toplum hizmeti planı", description:"Maarif kapsamındaki sosyal etkinlik çalışmalarını planla.", href:"/evraklar/araclar/sosyal-etkinlik", icon:"users"},
      ]}
    />
  );
}
