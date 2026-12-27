import BelgeMenusu from "../../components/BelgeMenusu";
import { evrakItems } from "../items";

export default function EvraklarTumAraclarPage() {
  return (
    <BelgeMenusu
      title="Tüm Evrak Araçları"
      icon="documents"
      description="Dilekçe, tutanak, toplantı, teslim dosyası ve kayıtlı evrakların tamamı."
      backHref="/evraklar"
      backLabel="← Evrak Merkezi'ne dön"
      items={evrakItems}
    />
  );
}
