import BelgeMenusu from "../../components/BelgeMenusu";
import { torenItems } from "../items";

export default function TorenlerTumAraclarPage() {
  return (
    <BelgeMenusu
      title="Tüm Tören, Kulüp ve Gezi Araçları"
      icon="events"
      description="Belirli günler, hazır programlar, panolar, kulüp ve gezi dosyalarının tamamı."
      backHref="/torenler"
      backLabel="← Tören & Etkinlikler'e dön"
      items={torenItems}
    />
  );
}
