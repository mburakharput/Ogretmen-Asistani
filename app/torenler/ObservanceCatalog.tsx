"use client";
import {useState} from "react";
import SectionMenu from "../components/SectionMenu";
import {officialDays} from "../data/social-activities";
const ceremonyIds=[3,6,15,19,25,39,41,53,63,69];
export default function ObservanceCatalog({mode}:{mode:"pano"|"ceremony"}){
 const [query,setQuery]=useState("");
 const rows=officialDays.filter(day=>(mode==="pano"||ceremonyIds.includes(day.id))&&day.title.toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR")));
 return <><section className="ui-panel"><label className="text-sm font-medium">Gün veya hafta ara<input className="mt-2 block w-full" value={query} onChange={e=>setQuery(e.target.value)}/></label></section><SectionMenu label={mode==="pano"?"Pano alanları":"Kutlama ve tören taslakları"} groups={[{items:rows.map(day=>({id:String(day.id),title:mode==="ceremony"&&day.id===19?"10 Kasım Atatürk’ü Anma Töreni":day.title,description:mode==="ceremony"&&day.id===19?"10 Kasım":day.date,href:`/torenler/${mode==="pano"?"panolar":"kutlama-ve-torenler"}/${day.id}`,icon:mode==="pano"?"documents":"events"}))}]}/>{!rows.length&&<p>Aramana uygun gün veya hafta bulunamadı.</p>}</>;
}
