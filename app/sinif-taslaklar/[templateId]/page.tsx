import {notFound} from 'next/navigation';
import catalog from '../../data/class-templates.json';
import {classes,teacher} from '../../data/school';
import type {Template} from '../../data/class-template-model';
import TemplateEditor from '../TemplateEditor';
export default async function Page({params,searchParams}:{params:Promise<{templateId:string}>;searchParams:Promise<{sinif?:string}>}){const {templateId}=await params,{sinif}=await searchParams;const t=catalog.find(t=>t.id===templateId) as Template|undefined;if(!t)notFound();const classId=t.group==='veli'||t.group==='nobet'?teacher.guidanceClassId:classes.some(c=>c.id===sinif)?sinif!:teacher.guidanceClassId;return <TemplateEditor key={t.id+classId} template={t} initialClass={classId}/>;}
