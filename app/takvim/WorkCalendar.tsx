"use client";
import {useEffect,useState} from "react";
import {officialDays} from "../data/social-activities";
import OriginLink from "../components/OriginLink";
import {calendarEvents,eventsOnDay,formatCalendarDate,kindLabels,type CalendarKind} from "../data/work-calendar";
const months=Array.from({length:12},(_,i)=>{const date=new Date(Date.UTC(2026,8+i,1));return {id:date.toISOString().slice(0,7),year:date.getUTCFullYear(),month:date.getUTCMonth(),label:date.toLocaleDateString("tr-TR",{month:"long",year:"numeric",timeZone:"UTC"})};});
const colors:Record<CalendarKind,string>={school:"bg-indigo-50 text-indigo-800",break:"bg-amber-50 text-amber-900",public:"bg-rose-50 text-rose-800",religious:"bg-emerald-50 text-emerald-800"};
function currentDate(){const parts=new Intl.DateTimeFormat("en",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const value=(type:string)=>parts.find(p=>p.type===type)?.value||"";return `${value("year")}-${value("month")}-${value("day")}`;}
export default function WorkCalendar({initialMonth}:{initialMonth:string}){
 const [monthId,setMonthId]=useState(months.some(m=>m.id===initialMonth)?initialMonth:months[0].id),[kind,setKind]=useState(""),[today,setToday]=useState("");
 useEffect(()=>{const tick=()=>setToday(currentDate());const initial=setTimeout(tick,0),timer=setInterval(tick,30000);return()=>{clearTimeout(initial);clearInterval(timer);};},[]);
 const index=months.findIndex(m=>m.id===monthId),month=months[index];
 const count=new Date(Date.UTC(month.year,month.month+1,0)).getUTCDate(),offset=(new Date(Date.UTC(month.year,month.month,1)).getUTCDay()+6)%7;
 const first=month.id+"-01",last=month.id+"-"+String(count).padStart(2,"0");
 const rows=calendarEvents.filter(e=>e.start<=last&&e.end>=first&&(!kind||e.kind===kind)).sort((a,b)=>a.start.localeCompare(b.start));
 const occasions=officialDays.filter(day=>day.months.includes(month.month+1));
 const todayMonth=today.slice(0,7),canShowToday=months.some(m=>m.id===todayMonth);
 return <section className="ui-panel w-full max-w-4xl space-y-4">
  <div className="flex flex-wrap items-end gap-2"><button type="button" aria-label="Önceki ay" className="ui-button ui-button-secondary" disabled={index===0} onClick={()=>setMonthId(months[index-1].id)}>←</button><label className="text-sm">Ay<select className="mt-1 block" value={monthId} onChange={e=>setMonthId(e.target.value)}>{months.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label><button type="button" aria-label="Sonraki ay" className="ui-button ui-button-secondary" disabled={index===months.length-1} onClick={()=>setMonthId(months[index+1].id)}>→</button><button type="button" className="ui-button ui-button-secondary" disabled={!canShowToday} onClick={()=>setMonthId(todayMonth)}>Bugüne git</button><label className="ml-auto text-sm">Göster<select className="mt-1 block" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Tüm tarihler</option>{Object.entries(kindLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></div>
  <div className="flex flex-wrap gap-2">{Object.entries(kindLabels).map(([value,label])=><span key={value} className={`rounded-lg px-2 py-1 text-xs ${colors[value as CalendarKind]}`}>{label}</span>)}</div>
  <div className="overflow-x-auto"><div className="grid min-w-[560px] grid-cols-7 gap-1" aria-label={month.label+" çalışma takvimi"}>
   {["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"].map(day=><div key={day} className="py-1.5 text-center text-xs font-bold text-slate-600">{day}</div>)}
   {Array.from({length:offset},(_,i)=><div key={`empty-${i}`} aria-hidden="true"/>)}
   {Array.from({length:count},(_,i)=>{
    const day=i+1,date=month.id+"-"+String(day).padStart(2,"0"),items=eventsOnDay(date).filter(e=>!kind||e.kind===kind),weekend=(offset+i)%7>=5,isToday=date===today;
    return <div key={date} className={`min-h-[64px] rounded-lg border p-1.5 ${isToday?"border-indigo-500 bg-indigo-50 ring-2 ring-inset ring-indigo-500":weekend?"border-slate-100 bg-slate-50":"border-slate-200 bg-white"}`}>
     <div className="flex items-center justify-between gap-1"><time dateTime={date} aria-current={isToday?"date":undefined} className={`text-xs font-semibold ${isToday?"text-indigo-800":""}`}>{day}</time>{isToday&&<span className="rounded bg-indigo-600 px-1 py-0.5 text-[10px] font-semibold text-white">Bugün</span>}</div>
     <div className="mt-1 space-y-1">{items.map(item=><p key={item.id} title={item.title+(item.note?" · "+item.note:"")} className={`line-clamp-2 rounded px-1 py-0.5 text-[10px] leading-3.5 ${colors[item.kind]}`}>{item.title}</p>)}</div>
    </div>;
   })}
  </div></div>
  <div><h2 className="text-base font-semibold">{month.label} · Önemli tarihler</h2><ul className="mt-2 space-y-2">{rows.map(event=><li key={event.id} className={`rounded-lg p-2.5 ${colors[event.kind]}`}><p className="text-sm font-semibold">{event.title}</p><p className="mt-1 text-xs">{formatCalendarDate(event.start)}{event.end!==event.start&&` – ${formatCalendarDate(event.end)}`}</p>{event.note&&<p className="mt-1 text-xs">{event.note}</p>}</li>)}</ul>{!rows.length&&<p className="mt-2 text-sm text-slate-500">Bu ay seçilen türde tarih bulunmuyor.</p>}</div>
  <div className="border-t border-slate-200 pt-4"><h2 className="text-base font-semibold">Bu ayın gün ve haftaları · Hazır program ve panolar</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{occasions.map(day=><article key={day.id} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3"><h3 className="text-sm font-semibold">{day.title}</h3><p className="text-xs text-slate-600 mt-1">{day.date}</p><div className="mt-2 flex flex-wrap gap-2"><OriginLink className="ui-button ui-button-secondary text-xs" href={`/torenler/kutlama-ve-torenler/${day.id}`}>Tören programı</OriginLink><OriginLink className="ui-button ui-button-secondary text-xs" href={`/torenler/panolar/${day.id}`}>Görsel pano seti</OriginLink></div></article>)}</div>{!occasions.length&&<p className="text-sm mt-2">Bu ay için kayıtlı gün ve hafta bulunmuyor.</p>}</div>
 </section>;
}
