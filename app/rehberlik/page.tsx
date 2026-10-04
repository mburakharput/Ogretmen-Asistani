import BelgeMenusu from "../components/BelgeMenusu";

export default function RehberlikPage() {
  return <BelgeMenusu
    title="Rehberlik & Sınıf Yönetimi"
    description="Rehberlik sınıfının yönetimi ve rehberlik dosyasındaki belgeler."
    items={[
      {title:"Sınıf Yönetimi", description:"Rehberlik sınıfının öğrencileri, sınıf işlemleri ve okuma çalışmaları.", href:"/rehberlik/sinif-yonetimi"},
      {title:"Rehberlik Dosyası", description:"Aylık faaliyet raporları, kayıtlı raporlar ve yıllık rehberlik planı.", href:"/rehberlik/dosya"},
    ]}
  />;
}
