import {notFound} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import TeacherToolEditor from "../../evraklar/araclar/TeacherToolEditor";
import {teacherTools} from "../../evraklar/araclar/tool-catalog";
export default async function Page({params}:{params:Promise<{tur:string}>}){const {tur}=await params;if(!["gunluk","haftalik"].includes(tur))notFound();const tool=teacherTools[tur];return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title={tool.title} icon="plan" description={tool.description} actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/planlama">← Planlama</ReturnLink>}/><TeacherToolEditor key={tur} kind={tur}/></main>;}
