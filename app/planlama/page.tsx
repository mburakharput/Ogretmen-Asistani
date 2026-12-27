import BelgeMenusu from "../components/BelgeMenusu";
import { planlamaItems } from "./items";

export default function Page() {
  return (
    <BelgeMenusu
      title="Planlama"
      icon="plan"
      description="Türkçe dersinin yıllık, haftalık ve günlük planlarını tek yerden yönet."
      quickActions={[
        { title: "Tüm yıl çıktıları", description: "Hafta, tema ve öğrenme çıktılarını incele.", href: "/planlama/tum-yil", icon: "outcomes" },
        { title: "Yıllık planlar", description: "Öğretim yılına göre yıllık planlarını aç.", href: "/planlama/yillik", icon: "plan" },
        { title: "Haftalık planlar", description: "Bu haftanın ders ve etkinlik planı.", href: "/planlama/haftalik", icon: "calendar" },
        { title: "Günlük planlar", description: "Dersin işlenişi ve değerlendirme çalışmaları.", href: "/planlama/gunluk", icon: "list" },
      ]}
      allToolsLabel="Tüm planlama araçları ve destek planları"
      allToolsHref="/planlama/tum-araclar"
      items={planlamaItems}
    />
  );
}
