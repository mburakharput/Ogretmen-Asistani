import BelgeMenusu from "../components/BelgeMenusu";
import { torenItems } from "./items";

export default function Page() {
  return (
    <BelgeMenusu
      title="Tören & Etkinlikler"
      icon="events"
      description="Belirli günleri bul; hazır tören programı ve pano setini tek tıkla aç."
      quickActions={[
        { title: "Belirli günler çizelgesi", description: "MEB EK-8'deki 70 gün ve haftada ara.", href: "/torenler/belirli-gun-ve-haftalar", icon: "calendar" },
        { title: "Tören programları", description: "Sunucu metni, konuşma ve şiir önerileri.", href: "/torenler/kutlama-ve-torenler", icon: "flag" },
        { title: "Hazır panolar", description: "Pano kartları, slogan ve öğrenci etkinliği.", href: "/torenler/panolar", icon: "board" },
        { title: "Kulüp dosyaları", description: "MEB EK-4'teki 52 kulüp için çalışma dosyaları.", href: "/evraklar/kulup-dosyalari", icon: "star" },
      ]}
      allToolsLabel="Tüm tören, kulüp ve gezi araçları"
      allToolsHref="/torenler/tum-araclar"
      items={torenItems}
    />
  );
}
