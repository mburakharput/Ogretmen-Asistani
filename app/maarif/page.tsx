import BelgeMenusu from "../components/BelgeMenusu";

export default function MaarifPage() {
  return (
    <BelgeMenusu
      title="Maarif Modeli"
      description="Türkçe dersi için aylık Maarif raporları."
      items={[
 {title:"Okul Temelli Planlama",description:"Okula özgü Türkçe dersi çalışmalarını planlayın.",href:"/maarif/okul-temelli-planlama"},
 {title:"Sosyal Etkinlikler",description:"Maarif modeli kapsamında sosyal etkinlik çalışmaları.",href:"/maarif/sosyal-etkinlikler"},
        {
  title: "Aylık Maarif raporu hazırla",
  description:
    "Ayı seçerek hazır raporu düzenleyin, indirin ve yazdırın.",
  href: "/maarif/rapor-hazirla",
},
        {
          title: "Kayıtlı Maarif raporları",
          href: "/maarif/kayitli-raporlar",
          description:
            "Hesabınıza kaydedilmiş raporları görüntüleyin.",
        },
      ]}
    />
  );
}
