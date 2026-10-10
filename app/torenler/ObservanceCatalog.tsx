"use client";
import {useState} from "react";
import OriginLink from "../components/OriginLink";
import AppIcon from "../components/AppIcon";
import {officialDays} from "../data/social-activities";
import {categoryLabels,categoryOf,categoryOrder,hasProfile} from "../evraklar/araclar/occasion-profiles";

export default function ObservanceCatalog({mode}:{mode:"pano"|"ceremony"}){
 const [query,setQuery]=useState("");
 const q=query.trim().toLocaleLowerCase("tr-TR"),rows=officialDays.filter(day=>day.title.toLocaleLowerCase("tr-TR").includes(q)||day.date.toLocaleLowerCase("tr-TR").includes(q));
 const here=mode==="pano"?"panolar":"kutlama-ve-torenler",other=mode==="pano"?"kutlama-ve-torenler":"panolar";
 return <><section className="ui-panel"><label className="text-sm font-medium">Gün veya hafta ara<input className="mt-2 block w-full" value={query} onChange={e=>setQuery(e.target.value)}/></label></section>
  {categoryOrder.map(category=>{const items=rows.filter(day=>categoryOf(day.id)===category);if(!items.length)return null;return <section key={category} className="ui-menu-group"><h2 className="ui-menu-group-title">{categoryLabels[category]} <span className="text-sm font-normal text-slate-500">({items.length})</span></h2>
   <div className="ui-menu-grid">{items.map(day=><div key={day.id} className="ui-menu-option flex-col items-stretch">
    <OriginLink href={`/torenler/${here}/${day.id}`} className="flex items-start gap-3"><span className="ui-menu-icon"><AppIcon name={mode==="pano"?"documents":"events"}/></span><span className="ui-menu-copy"><span className="ui-menu-title">{day.title}</span><span className="ui-menu-description">{day.date}</span>{!hasProfile(day.id)&&<span className="ui-menu-description">Genel taslak; konuya özgü bölümleri düzenleyin.</span>}</span></OriginLink>
    <OriginLink href={`/torenler/${other}/${day.id}`} className="mt-2 text-sm text-indigo-700 underline">{mode==="pano"?"Aynı günün tören programı":"Aynı günün pano seti"}</OriginLink>
   </div>)}</div></section>;})}
  {!rows.length&&<p>Aramanıza uygun gün veya hafta bulunamadı.</p>}</>;
}
