import type { MenuHubItem } from "../components/BelgeMenusu";

export const rehberlikItems: MenuHubItem[] = [
  { group: "Rehberlik sınıfım", title: "Sınıf Yönetimi", description: "Öğrenciler, veli bilgileri, oturma planı, nöbet ve okuma çalışmaları.", href: "/rehberlik/sinif-yonetimi", icon: "classes" },
  { group: "Rehberlik sınıfım", title: "Sınıflarım", description: "Rehberlik sınıfın ve dersine girdiğin sınıflar; öğrenci, kitap ve sınav işlemleri.", href: "/siniflarim", icon: "classes" },
  { group: "Rehberlik belgeleri", title: "Rehberlik Dosyası", description: "Aylık faaliyet raporları, kayıtlı raporlar ve yıllık rehberlik planı.", href: "/rehberlik/dosya", icon: "folder" },
  { group: "Okuma çalışmaları", title: "Okuma dosyalarım", description: "Kitap ve okuma çalışmalarına ait yüklenen dosyalar.", href: "/rehberlik/okuma-dosyalari", icon: "folder" },
];
