import BelgeMenusu from "../components/BelgeMenusu";

export default function RehberlikPage() {
  return <BelgeMenusu
    title="Rehberlik & Sınıf Yönetimi"
    icon="guidance"
    description="Rehberlik sınıfının yönetimi ve rehberlik dosyasındaki belgeler."
    items={[
      {group:"Rehberlik sınıfım", title:"Sınıf Yönetimi", description:"Öğrenciler, veli bilgileri, oturma planı, nöbet ve okuma çalışmaları.", href:"/rehberlik/sinif-yonetimi", icon:"classes"},
      {group:"Rehberlik sınıfım", title:"Sınıflarım", description:"Rehberlik sınıfın ve dersine girdiğin sınıflar; öğrenci, kitap ve sınav işlemleri.", href:"/siniflarim", icon:"classes"},
      {group:"Rehberlik belgeleri", title:"Rehberlik Dosyası", description:"Aylık faaliyet raporları, kayıtlı raporlar ve yıllık rehberlik planı.", href:"/rehberlik/dosya", icon:"folder"},
      {group:"Okuma çalışmaları", title:"Okuma dosyalarım", description:"Kitap ve okuma çalışmalarına ait yüklenen dosyalar.", href:"/rehberlik/okuma-dosyalari", icon:"folder"},
    ]}
  />;
}
