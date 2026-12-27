import BelgeMenusu from "../../components/BelgeMenusu";
import { rehberlikItems } from "../items";

export default function RehberlikTumAraclarPage() {
  return (
    <BelgeMenusu
      title="Tüm Rehberlik ve Sınıf Araçları"
      icon="guidance"
      description="Sınıf yönetimi, öğrenci listeleri, rehberlik dosyası ve okuma çalışmaları."
      backHref="/rehberlik"
      backLabel="← Rehberlik'e dön"
      items={rehberlikItems}
    />
  );
}
