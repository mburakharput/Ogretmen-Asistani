"use client";
import Link from "./OriginLink";
import AppIcon, { iconTone } from "./AppIcon";
export type SectionMenuItem = { id: string; title: string; description?: string; href?: string; icon?: string; unavailable?: boolean };
export type SectionMenuGroup = { title?: string; items: SectionMenuItem[] };
export default function SectionMenu({groups, activeId, onSelect, label = "Bölüm menüsü"}: {
 groups: SectionMenuGroup[]; activeId?: string | null; onSelect?: (id: string) => void; label?: string;
}) {
 return <nav aria-label={label} className="ui-section-menu">
  {groups.map((group, index) => <section key={group.title ?? index} className="ui-menu-group">
   {group.title && <h2 className="ui-menu-group-title">{group.title}</h2>}
   <div className="ui-menu-grid">
    {group.items.map(item => {
     const active = activeId === item.id;
     const content = <><span className="ui-menu-icon" style={iconTone(item.icon ?? "documents")}><AppIcon name={item.icon ?? "documents"}/></span><span className="ui-menu-copy"><span className="ui-menu-title">{item.title}</span>{item.description && <span className="ui-menu-description">{item.description}</span>}</span><span className="ui-menu-end">{item.unavailable ? <span className="status-badge">Hazırlanıyor</span> : active ? <span className="ui-menu-selected">Seçili</span> : <AppIcon name="arrow" className="h-4 w-4"/>}</span></>;
     const className = `ui-menu-option ${active ? "is-active" : ""}`;
     if (item.href && !item.unavailable) return <Link key={item.id} href={item.href} className={className} aria-current={active ? "page" : undefined}>{content}</Link>;
     return <button key={item.id} type="button" disabled={item.unavailable || !onSelect} onClick={() => onSelect?.(item.id)} className={className} aria-pressed={active}>{content}</button>;
    })}
   </div>
  </section>)}
 </nav>;
}

export function MenuOption({title, description, href, icon = "documents", unavailable = false}: {
 title: string; description?: string; href?: string; icon?: string; unavailable?: boolean;
}) {
 const icons: Record<string,string> = { "📚": "book", "👨‍🎓": "classes", "📊": "exam", "📝": "exam", "🧭": "guidance", "🎧": "guidance", "📑": "documents", "🧩": "transfer", "🪑": "classes", "🎲": "events" };
 const content = <><span className="ui-menu-icon" style={iconTone(icons[icon] ?? icon)}><AppIcon name={icons[icon] ?? icon}/></span><span className="ui-menu-copy"><span className="ui-menu-title">{title}</span>{description && <span className="ui-menu-description">{description}</span>}</span><span className="ui-menu-end">{unavailable || !href ? <span className="status-badge">Hazırlanıyor</span> : <AppIcon name="arrow" className="h-4 w-4"/>}</span></>;
 return href && !unavailable ? <Link className="ui-menu-option" href={href}>{content}</Link> : <div className="ui-menu-option is-unavailable">{content}</div>;
}
