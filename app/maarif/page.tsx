import BelgeMenusu from "../components/BelgeMenusu";

export default function MaarifPage() {
  return (
    <BelgeMenusu
      title="Maarif Modeli"
      description="Türkçe dersi için Maarif raporları ve planları."
      items={[
        {
          title: "Aylık Maarif raporu hazırla",
          description:
            "Ayı seçerek hazır raporu düzenleyin, indirin ve yazdırın.",
        },
        {
          title: "Kayıtlı Maarif raporları",
          description: "Hesabınıza kaydedilmiş raporları görüntüleyin.",
        },

      ]}
    />
  );
}