import BelgeMenusu from "../components/BelgeMenusu";
import { evrakItems } from "./items";

export default function EvraklarPage() {
  return (
    <BelgeMenusu
      title="Evrak Merkezi"
      icon="documents"
      description="Önce ne yapmak istediğini seç; tüm evraklar tek tıkla önünde."
      quickActions={[
        { title: "Dilekçe yazacağım", description: "Hazır tür seçerek öğretmen dilekçesi oluştur.", href: "/evraklar/araclar/dilekce", icon: "mail" },
        { title: "Tutanak hazırlayacağım", description: "Tespit, teslim ve olay tutanaklarını doldur.", href: "/evraklar/araclar/tutanak", icon: "pen" },
        { title: "Toplantı evrakı lazım", description: "Zümre veya ŞÖK toplantısını başlat.", href: "/evraklar/toplantilar", icon: "list" },
        { title: "Kayıtlı evraklarımı aç", description: "Bu bilgisayara kaydettiğin taslaklar ve dosyalar.", href: "/evraklar/arsiv", icon: "bookmark" },
      ]}
      allToolsLabel="Tüm evrak araçları, dönem dosyaları ve arşiv"
      allToolsHref="/evraklar/tum-araclar"
      items={evrakItems}
    />
  );
}
