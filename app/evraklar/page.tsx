import BelgeMenusu from "../components/BelgeMenusu";

export default function EvraklarPage() {
  return (
    <BelgeMenusu
      title="Evrak Merkezi"
      description="Toplantı evraklarını ve dönem sonu teslim dosyalarını hazırlayın."
      items={[
{title:"Tutanak & Dilekçe",description:"Öğrenci seçerek dilekçe, tutanak, yardım ve takip formu hazırlayın.",href:"/evraklar/tutanak-dilekce"},
        { title: "Kayıtlı evraklar", description: "Daha önce hesabınıza kaydettiğiniz evrakları açın ve düzenleyin.", href: "/evraklar/arsiv" },
        {
          title: "Kulüp Dosyaları",
          description: "Sosyal kulüple ilgili plan, faaliyet ve toplantı evrakları.",
          href: "/evraklar/kulup-dosyalari",
        },
        {
          title: "Zümre ve ŞÖK toplantıları",
          description:
            "Toplantı türünü ve katılımcıları seçerek başlayın.",
          href: "/evraklar/toplantilar",
        },
        {
          title: "Dönem sonu teslim dosyası",
          description:
            "Dönem sonunda istenen belgeleri bir araya getirin.",
          href: "/evraklar/teslim",
        },
        {
          title: "Sene sonu teslim dosyası",
          description:
            "Öğretim yılı sonunda teslim edilecek belgeleri takip edin.",
          href: "/evraklar/teslim",
        },
        {
          title: "Diğer evraklar",
          description:
            "Birlikte belirleyeceğimiz diğer evrak taslakları.",
        },
        {
          title: "Aylık Maarif raporları",
          description: "Maarif Modeli bölümünü açın.",
          href: "/maarif",
        },
        {
          title: "Aylık rehberlik raporları",
          description: "Rehberlik ve Sınıf Yönetimi bölümünü açın.",
          href: "/rehberlik/dosya",
        },
      ]}
    />
  );
}