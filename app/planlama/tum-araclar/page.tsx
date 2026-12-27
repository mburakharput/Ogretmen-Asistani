import BelgeMenusu from "../../components/BelgeMenusu";
import { planlamaItems } from "../items";

export default function PlanlamaTumAraclarPage() {
  return (
    <BelgeMenusu
      title="Tüm Planlama Araçları"
      icon="plan"
      description="Yıllık, haftalık, günlük ve destek planlarının tamamı."
      backHref="/planlama"
      backLabel="← Planlama'ya dön"
      items={planlamaItems}
    />
  );
}
