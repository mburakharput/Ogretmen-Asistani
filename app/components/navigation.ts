export type NavItem = { icon: string; label: string; href: string; children?: NavItem[] };
export type NavGroup = { title: string; items: NavItem[] };
export const navGroups: NavGroup[] = [
 { title: "Bugün", items: [
  { icon: "home", label: "Ana Panel", href: "/" },
  { icon: "calendar", label: "Takvim", href: "/takvim" },
 ]},
 { title: "Derslerim", items: [
  { icon: "classes", label: "Sınıflarım", href: "/siniflarim" },
  { icon: "plan", label: "Planlama", href: "/planlama", children: [{ icon: "outcomes", label: "Tüm yıl öğrenme çıktıları", href: "/planlama/tum-yil" }] },
  { icon: "exam", label: "Sınav Merkezi", href: "/sinavlar" },
  { icon: "transfer", label: "e-Okul Merkezi", href: "/e-okul" },
 ]},
 { title: "Rehberlik ve raporlar", items: [
  { icon: "guidance", label: "Rehberlik & Sınıf Yönetimi", href: "/rehberlik" },
  { icon: "maarif", label: "Maarif Modeli", href: "/maarif" },
 ]},
 { title: "Belgeler ve etkinlikler", items: [
  { icon: "documents", label: "Evrak Merkezi", href: "/evraklar" },
  { icon: "events", label: "Tören & Etkinlikler", href: "/torenler" },
 ]},
 { title: "Hesabım", items: [{ icon: "settings", label: "Ayarlar", href: "/ayarlar" }]},
];
export const matches = (pathname: string, href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
// Longest matching link names the group and section shown in page headers.
export function locate(pathname: string): { group: string; label: string } | null {
 let best: { group: string; label: string; length: number } | null = null;
 for (const group of navGroups) for (const item of group.items.flatMap(i => [i, ...(i.children ?? [])])) if (matches(pathname, item.href) && (!best || item.href.length > best.length)) best = { group: group.title, label: item.label, length: item.href.length };
 return best;
}
