"use client";
import {useState} from 'react';
import catalog from '../data/class-templates.json';
import type {Template} from '../data/class-template-model';
import PageHeader from '../components/PageHeader';
import ReturnLink from '../components/ReturnLink';
import TemplateEditor from './TemplateEditor';
export default function PlanCreator({group,classId,returnHref}:{group:'oturma'|'nobet';classId:string;returnHref:string}){const options=catalog.filter(t=>t.group===group) as Template[];const [id,setId]=useState(options[0].id);const template=options.find(t=>t.id===id)!;return <><main className="mx-auto max-w-7xl space-y-4 px-5 pt-8 md:px-8"><PageHeader title={group==='oturma'?'Oturma Planı Oluştur':'Öğrenci Nöbet Listesi Oluştur'} icon="guidance" description="Düzeni seç, öğrencileri yerleştir ve önizle." actions={<ReturnLink fallbackHref={returnHref} className="ui-button ui-button-secondary">← Geri</ReturnLink>}/><section className="ui-panel"><label className="font-semibold">Plan tarzı<select className="mt-2 w-full" value={id} onChange={e=>{if(confirm('Plan tarzını değiştirirken kaydedilmemiş hazırlık bırakılacak. Devam edilsin mi?'))setId(e.target.value);}}>{options.map(t=><option value={t.id} key={t.id}>{t.title}{t.capacity?` · ${t.capacity} öğrenci`:''}</option>)}</select></label></section></main><TemplateEditor key={id} template={template} initialClass={classId} embedded/></>;}
