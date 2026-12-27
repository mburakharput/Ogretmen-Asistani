import BelgeMenusu from "../components/BelgeMenusu";
import { rehberlikItems } from "./items";

export default function RehberlikPage() {
  return (
    <BelgeMenusu
      title="Rehberlik & Sınıf Yönetimi"
      icon="guidance"
      description="Sınıf düzenini, öğrenci takiplerini ve rehberlik belgelerini tek ekrandan yönet."
      quickActions={[
        { title: "Sınıf Yönetimi", description: "Oturma planı, nöbet, devamsızlık ve veli bilgileri.", href: "/rehberlik/sinif-yonetimi", icon: "classes" },
        { title: "Sınıflarım", description: "Öğrenci listesi, kitaplık ve sınıf sonuçları.", href: "/siniflarim", icon: "users" },
        { title: "Rehberlik Dosyası", description: "Aylık raporlar ve yıllık rehberlik planı.", href: "/rehberlik/dosya", icon: "folder" },
        { title: "Okuma dosyalarım", description: "Kitap ve okuma çalışmalarına ait dosyalar.", href: "/rehberlik/okuma-dosyalari", icon: "book" },
      ]}
      allToolsLabel="Tüm rehberlik ve sınıf araçları"
      allToolsHref="/rehberlik/tum-araclar"
      items={rehberlikItems}
    />
  );
}
