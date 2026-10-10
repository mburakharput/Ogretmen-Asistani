import ReturnLink from "./ReturnLink";
import PageHeader from "./PageHeader";
import SectionMenu from "./SectionMenu";
type Item = { title: string; description: string; href?: string; icon?: string; group?: string };
export default function BelgeMenusu({title, description, items, icon = "documents"}: { title: string; description: string; items: Item[]; icon?: string }) {
 const names = [...new Set(items.map(item => item.group ?? ""))];
 return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
  <PageHeader actions={<ReturnLink fallbackHref="/" className="ui-button ui-button-secondary">← Ana Panel</ReturnLink>} title={title} description={description} icon={icon}/>
  <SectionMenu label={title + " alt menüsü"} groups={names.map(name => ({title: name || undefined, items: items.filter(item => (item.group ?? "") === name).map((item, index) => ({id: name + index, title: item.title, description: item.description, href: item.href, unavailable: !item.href, icon: item.icon ?? "documents"}))}))}/>
 </main>;
}
