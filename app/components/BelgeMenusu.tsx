import ReturnLink from "./ReturnLink";
import PageHeader from "./PageHeader";
import SectionMenu from "./SectionMenu";
type Item = { title: string; description: string; href?: string };
export default function BelgeMenusu({title, description, items}: { title: string; description: string; items: Item[] }) {
 return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
  <PageHeader actions={<ReturnLink fallbackHref="/" className="ui-button ui-button-secondary">← Ana Panel</ReturnLink>} title={title} description={description} icon={title === "Planlama" ? "plan" : title.includes("Maarif") ? "book" : title.includes("Rehberlik") ? "guidance" : "documents"}/>
  <SectionMenu label={title + " alt menüsü"} groups={[{items: items.map((item, index) => ({id: String(index), title: item.title, description: item.description, href: item.href, unavailable: !item.href, icon: item.title.includes("plan") ? "plan" : item.title.includes("rapor") ? "book" : "documents"}))}]}/>
 </main>;
}
