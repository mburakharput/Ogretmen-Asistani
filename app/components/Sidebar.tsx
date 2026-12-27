"use client";
import { useRef, useState } from "react";
import { useAccountProfile } from "./AccountProfile";
import { usePathname } from "next/navigation";
import AppIcon, { iconTone } from "./AppIcon";
import SignOutButton from "./SignOutButton";
import { matches, navGroups, type NavItem } from "./navigation";
import { quickIndex } from "./quick-index";

export default function Sidebar() {
 const pathname = usePathname();
 const profile = useAccountProfile();
 const mobileMenu = useRef<HTMLDetailsElement>(null);
 const [search, setSearch] = useState("");
 const q = search.trim().toLocaleLowerCase("tr-TR");
 const searchHits = q
  ? quickIndex.filter(item => `${item.title} ${item.category} ${item.keywords}`.toLocaleLowerCase("tr-TR").includes(q)).slice(0, 8)
  : [];

 const active = (href: string) => matches(pathname, href);
 const close = () => { if (mobileMenu.current) mobileMenu.current.open = false; };
 const entry = (item: NavItem, child = false) => {
  const on = active(item.href) && !(item.children ?? []).some(c => active(c.href));
  return <a key={item.href} href={item.href} aria-current={on ? "page" : undefined} onClick={close}
   className={`nav-item ${on ? "is-active" : ""} ${child ? "nav-child" : ""}`}>
   <span className="nav-icon" style={iconTone(item.icon)}><AppIcon name={item.icon} className="h-[18px] w-[18px]"/></span>
   <span className="min-w-0 flex-1">{item.label}</span>
   {on && <span className="nav-active-dot"/>}
  </a>;
 };
 const searchBox = <div className="mb-4 px-1">
  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-400 focus-within:bg-white">
   <AppIcon name="search" className="h-4 w-4 shrink-0 text-slate-400"/>
   <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Hızlı ara…" aria-label="Menüde ve taslaklarda ara" className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"/>
  </div>
  {q && <div className="mt-2 space-y-1">
   {searchHits.length > 0 ? searchHits.map(hit => <a key={hit.href + hit.title} href={hit.href} onClick={() => { setSearch(""); close(); }} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
    <span className="h-6 w-6 shrink-0 grid place-items-center rounded-md" style={iconTone(hit.icon)}><AppIcon name={hit.icon} className="h-3.5 w-3.5"/></span>
    <span className="truncate">{hit.title}</span>
   </a>) : <p className="px-2 py-1 text-xs text-slate-400">Sonuç yok.</p>}
  </div>}
 </div>;
 const links = (mobile = false) => navGroups.map(group => <div key={group.title} className="mb-5" role="group" aria-label={group.title}>
  <p className="nav-group-title">{group.title}</p>
  <div className={mobile ? "grid gap-1 sm:grid-cols-2" : "space-y-1"}>
   {group.items.filter(item => !item.hidden).map(item => <div key={item.href} className={mobile ? "contents" : ""}>{entry(item)}{item.children && active(item.href) && item.children.map(c => entry(c, true))}</div>)}
   {group.title === "Hesabım" && pathname !== "/giris" && <SignOutButton/>}
  </div>
 </div>);
 // eslint-disable-next-line @next/next/no-html-link-for-pages -- full navigation reload is intentional; verified by desktop navigation regression.
 const brand = <a href="/" className="app-brand flex items-center gap-3">
  <span className="brand-mark"><AppIcon name="book" className="h-6 w-6"/></span>
  <span><span className="block text-base font-bold tracking-tight">Öğretmen Asistanı</span><span className="block text-xs text-slate-500">{profile.academicYear} · Birlikte daha kolay</span></span>
 </a>;
 return <>
  <header className="mobile-navigation mobile-sidebar lg:hidden">
   <div className="flex items-center justify-between gap-3">{brand}
    <details ref={mobileMenu} className="mobile-menu">
     <summary aria-label="Ana menüyü aç" className="mobile-menu-trigger"><AppIcon name="menu"/><span>Menü</span></summary>
     <nav aria-label="Mobil ana menü" className="mobile-menu-panel">{searchBox}{links(true)}</nav>
    </details>
   </div>
  </header>
  <aside className="app-sidebar desktop-sidebar hidden lg:flex">
   <div className="px-6 pb-5 pt-8">{brand}</div>
   <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-y-auto px-4">{searchBox}{!q && links()}</nav>
   <div className="profile-card">
    <div className="profile-avatar">{profile.teacherName.trim().split(/\s+/).slice(0,2).map(word => word.charAt(0)).join("")}</div>
    <div className="min-w-0"><p className="text-sm font-semibold">{profile.teacherName}</p><p className="mt-1 text-xs text-slate-500">{profile.branch} Öğretmeni</p><p className="mt-1 text-xs text-slate-500">{profile.schoolName}</p></div>
   </div>
  </aside>
 </>;
}
