import {notFound} from "next/navigation";
import PageHeader from "../../../components/PageHeader";
import ReturnLink from "../../../components/ReturnLink";
import TeacherToolEditor from "../TeacherToolEditor";
import {teacherTools} from "../tool-catalog";
export default async function Page({params}:{params:Promise<{tur:string}>}){const {tur}=await params;if(!Object.hasOwn(teacherTools,tur))notFound();const tool=teacherTools[tur];return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title={tool.title} description={tool.description} meta={tool.group} icon={tool.icon||({Maarif:"maarif",Rehberlik:"guidance",Planlama:"plan",Etkinlikler:"events","Ölçme ve değerlendirme":"chart",Evraklar:"documents"} as Record<string,string>)[tool.group]||"documents"} actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/evraklar/araclar">← Evrak ve plan araçları</ReturnLink>}/><TeacherToolEditor key={tur} kind={tur}/></main>;}
