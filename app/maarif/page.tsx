import BelgeMenusu from "../components/BelgeMenusu";
import { maarifItems } from "./items";

export default function MaarifPage() {
  return (
    <BelgeMenusu
      title="Maarif Modeli"
      icon="maarif"
      description="Öğrenme çıktılarını incele, aylık ve yıl sonu Maarif raporlarını hızla hazırla."
      quickActions={[
        { title: "Tema paketleri (1–3)", description: "Oyun Dünyası, Atatürk'ü Tanımak, Duygularımı Tanıyorum.", href: "/maarif/tema-dosyalari", icon: "folder" },
        { title: "Aylık rapor hazırla", description: "Sınıf ve ayı seç; taslağı oluştur ve kaydet.", href: "/maarif/rapor-hazirla", icon: "maarif" },
        { title: "Kayıtlı raporlar", description: "Bu bilgisayarda kayıtlı Maarif raporlarını aç.", href: "/maarif/kayitli-raporlar", icon: "bookmark" },
        { title: "Öğrenme çıktıları", description: "5. sınıf Türkçe çıktı ve alt bileşenlerinde ara.", href: "/maarif/ogrenme-ciktilari", icon: "outcomes" },
      ]}
      allToolsLabel="Tüm Maarif Modeli araçları"
      allToolsHref="/maarif/tum-araclar"
      items={maarifItems}
    />
  );
}
