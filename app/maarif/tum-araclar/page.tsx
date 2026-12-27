import BelgeMenusu from "../../components/BelgeMenusu";
import { maarifItems } from "../items";

export default function MaarifTumAraclarPage() {
  return (
    <BelgeMenusu
      title="Tüm Maarif Modeli Araçları"
      icon="maarif"
      description="Öğrenme çıktıları, aylık ve yıl sonu Maarif raporları."
      backHref="/maarif"
      backLabel="← Maarif Modeli'ne dön"
      items={maarifItems}
    />
  );
}
